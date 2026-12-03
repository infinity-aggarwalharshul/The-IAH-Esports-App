const firebaseConfig = window.IAH_FIREBASE_CONFIG || {};
const requiredConfigKeys = ["apiKey", "authDomain", "databaseURL", "projectId", "appId"];
const isConfigured = requiredConfigKeys.every((key) =>
  typeof firebaseConfig[key] === "string" && firebaseConfig[key].trim().length > 0
);
const firebaseVersion = "11.10.0";
let auth;
let database;
let firebaseSdk;
let connected = false;
let profileListener;

function setCloudStatus(message) {
  window.iahApp.setCloudStatus(message);
}

function describeFirebaseError(error) {
  const code = error && error.code ? `${error.code}: ` : "";
  return `${code}${error && error.message ? error.message : "Unexpected Firebase error."}`;
}

function showFormError(error) {
  console.error("Firebase operation failed:", error);
  window.iahApp.showToast(`Firebase error — ${describeFirebaseError(error)}`);
}

async function saveProfile(user, displayName, department) {
  const { ref, set, serverTimestamp } = firebaseSdk.database;
  await set(ref(database, `users/${user.uid}/profile`), {
    displayName,
    department,
    createdAt: serverTimestamp()
  });
}

function updatePresence() {
  const user = auth.currentUser;
  if (!connected || !user) return;

  const { ref, set, onDisconnect, serverTimestamp } = firebaseSdk.database;
  const presenceRef = ref(database, `presence/${user.uid}`);
  onDisconnect(presenceRef)
    .set({ state: "offline", lastChanged: serverTimestamp() })
    .then(() => set(presenceRef, { state: "online", lastChanged: serverTimestamp() }))
    .catch(showFormError);
}

async function handleRegister(event) {
  if (event.target.id !== "registerForm") return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (window.iahApp.isOfflineMode()) {
    window.iahApp.showToast("Firebase sign-up is unavailable while offline mode is simulated.");
    return;
  }

  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPass").value;
  const displayName = document.getElementById("regUser").value.trim();
  const department = document.getElementById("regDept").value;

  try {
    const credential = await firebaseSdk.auth.createUserWithEmailAndPassword(auth, email, password);
    await firebaseSdk.auth.updateProfile(credential.user, { displayName });
    try {
      await saveProfile(credential.user, displayName, department);
    } catch (error) {
      showFormError(error);
    }

    try {
      await firebaseSdk.auth.sendEmailVerification(credential.user);
      window.iahApp.showToast("Firebase account created. Check your email to verify it.");
    } catch (error) {
      showFormError(error);
    }
  } catch (error) {
    showFormError(error);
  }
}

async function handleLogin(event) {
  if (event.target.id !== "loginForm") return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (window.iahApp.isOfflineMode()) {
    window.iahApp.showToast("Firebase sign-in is unavailable while offline mode is simulated.");
    return;
  }

  const email = document.getElementById("loginUser").value.trim();
  const password = document.getElementById("loginPass").value;
  try {
    await firebaseSdk.auth.signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    showFormError(error);
  }
}

async function startFirebase() {
  if (!isConfigured) {
    setCloudStatus("Local demo • Firebase not configured");
    return;
  }

  try {
    const [appSdk, authSdk, databaseSdk] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${firebaseVersion}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${firebaseVersion}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${firebaseVersion}/firebase-database.js`)
    ]);

    firebaseSdk = { auth: authSdk, database: databaseSdk };
    const app = appSdk.initializeApp(firebaseConfig);
    auth = authSdk.getAuth(app);
    database = databaseSdk.getDatabase(app);

    document.addEventListener("submit", handleRegister, true);
    document.addEventListener("submit", handleLogin, true);
    document.getElementById("verifyEmailBtn").addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (window.iahApp.isOfflineMode()) {
        window.iahApp.showToast("Email verification is unavailable while offline mode is simulated.");
        return;
      }
      const user = auth.currentUser;
      if (!user) {
        window.iahApp.showToast("Create an account first. Firebase sends verification after registration.");
        return;
      }
      try {
        await authSdk.sendEmailVerification(user);
        window.iahApp.showToast("Verification email sent by Firebase.");
      } catch (error) {
        showFormError(error);
      }
    }, true);

    document.getElementById("signOutBtn").addEventListener("click", async () => {
      const user = auth.currentUser;
      if (connected && user) {
        try {
          await databaseSdk.set(databaseSdk.ref(database, `presence/${user.uid}`), {
            state: "offline",
            lastChanged: databaseSdk.serverTimestamp()
          });
        } catch (error) {
          showFormError(error);
        }
      }
      try {
        await authSdk.signOut(auth);
      } catch (error) {
        showFormError(error);
      }
    });

    const connectedRef = databaseSdk.ref(database, ".info/connected");
    databaseSdk.onValue(connectedRef, (snapshot) => {
      connected = snapshot.val() === true;
      const user = auth.currentUser;
      setCloudStatus(connected
        ? (user ? "Firebase connected • realtime sync active" : "Firebase connected • sign in to sync")
        : "Firebase offline • local data only");
      updatePresence();
    }, showFormError);

    authSdk.onAuthStateChanged(auth, (user) => {
      if (profileListener) {
        profileListener();
        profileListener = null;
      }

      if (!user) {
        window.iahApp.setFirebaseUser(null);
        setCloudStatus(connected
          ? "Firebase connected • sign in to sync"
          : "Firebase offline • local data only");
        return;
      }

      window.iahApp.setFirebaseUser({
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        department: "Verified Member"
      });
      setCloudStatus(connected
        ? "Firebase connected • realtime sync active"
        : "Firebase offline • reconnecting");

      const profileRef = databaseSdk.ref(database, `users/${user.uid}/profile`);
      profileListener = databaseSdk.onValue(profileRef, (snapshot) => {
        const profile = snapshot.val();
        if (profile) {
          window.iahApp.setFirebaseUser({
            uid: user.uid,
            displayName: profile.displayName || user.displayName,
            email: user.email,
            department: profile.department || "Verified Member"
          });
        }
      }, showFormError);
      updatePresence();
    }, showFormError);
  } catch (error) {
    setCloudStatus("Firebase unavailable • local demo active");
    showFormError(error);
  }
}

startFirebase();
