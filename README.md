# The IAH Esports

The IAH Esports / CHAVPK repository is a static, single-page esports and
technology showcase. The interface includes PC, PlayStation 5, and mobile
gaming content, interactive browser demos, sample articles, and an optional
Firebase integration for account authentication and realtime user presence.

The local website works without a Firebase project. Features described as
sample, simulated, or demo-only are not connected to production AI, payment,
market-data, messaging, enterprise, or file-storage services.

## Get the source

```sh
git clone https://github.com/infinity-aggarwalharshul/The-IAH-Esports-App.git
cd The-IAH-Esports-App
```

## Repository contents

| File | Purpose |
| --- | --- |
| `index.html` | Complete single-page interface, styles, sample data, and client-side demo logic. Images are embedded in the page. |
| `firebase-config.js` | Blank Firebase web-app configuration template. Fill it with the values from your own Firebase project. |
| `firebase-app.js` | Optional Firebase JavaScript SDK initialization, Email/Password Auth, verification email, profile sync, connection status, presence, and sign-out. |
| `database.rules.json` | Realtime Database access rules for user profiles and presence. |
| `firebase.json` | Firebase Hosting root and Realtime Database rules deployment configuration. |
| `README.md` | Project behavior, configuration, local run, deployment, privacy, and verification instructions. |

There is no application server, package manifest, bundler, or automated test
suite in this repository. The Firebase JavaScript SDK is loaded dynamically
from Google's CDN only when the Firebase configuration is complete. Tailwind
CSS, Chart.js, Three.js, and web fonts are also loaded from external CDNs.

## Features and actual behavior

| Area | What works in this repository | What is not connected |
| --- | --- | --- |
| Esports and gear | Client-side PC, PS5, and mobile cards with platform filters. | No tournament registration, bracket management, anti-cheat telemetry, or live event feed. |
| Command drawer | Enterprise/sample-data panels, a scripted solver, a Three.js model demo, illustrative plans, and browser-control demos. | No SQL/BigQuery service, enterprise portal, payroll, subscription entitlements, or device security service. |
| Chat | Scripted responses based on simple keyword matching; the UI animates a five-step flow. | No LangGraph runtime, external AI model, RAG, database query, or NLP training. The language options are presentation labels, not a translation service. |
| Voice | Uses browser speech recognition when the browser supports it; otherwise displays a simulated voice-input message. | No hosted speech service. Browser speech-recognition availability and privacy behavior depend on the browser. |
| File vault | Shows selected file names and metadata in browser `localStorage`. | File contents are not uploaded, compressed, hashed, or encrypted. Displayed size reductions and hash-like values are illustrative. |
| Camera and GPS | Requests browser camera or location access where supported and permitted. | No scan, anti-theft geofence, or edge-server service is performed. A location fallback shown by the demo is sample data. |
| Currency and chart | Converts values using rates embedded in `index.html`; the CHC chart value can fluctuate locally. | No live foreign-exchange or cryptocurrency price feed. Values are examples, not financial data. |
| Articles and modals | Opens the included sample articles, FAQs, privacy/terms copy, and other client-side panels. | Article SEO scores and product/business claims are not independently validated facts or service guarantees. |
| Contact and payments | Forms/buttons display explicit demo notices. | No email/message is sent; no UPI, crypto, subscription, or payroll payment is processed. |
| Registration without Firebase | Creates a local demo identity/virtual ID and stores the demo display name, department, and related demo state in this browser. | No password or OTP is verified in local-demo mode; no account is created on a server. |
| Registration with Firebase | Firebase Email/Password account creation/sign-in, email verification, profile data, and realtime presence (after configuration). | Firebase does not enable the other demo services or turn the site into a backend application. |

The website's local browser state uses the `iah_chavpk_state_v1` localStorage
key. Clearing site data removes that browser-local state.

## Firebase data and access rules

When configured, the browser Firebase SDK uses Firebase Authentication and
Realtime Database:

- Account credentials are handled by Firebase Authentication.
- `users/{uid}/profile` stores the authenticated user's display name,
  department, and profile creation timestamp. A user can read or write only
  their own `users/{uid}` data.
- `presence/{uid}` stores the user's online/offline state and last-change
  timestamp. Any authenticated user can read presence records; each user can
  write only their own record.
- Firebase Realtime Database connection state updates the status indicator.
  `onDisconnect` marks the active user's presence offline if the connection
  ends unexpectedly; sign-out also attempts to write an offline state.

These are browser-client rules and a small profile/presence feature, not a
general-purpose application API or cloud file store. Review the rules,
authorized domains, data retention, and privacy requirements before production
use. Configure separate Firebase projects for testing and production.

### Privacy and configuration safety

The Firebase web configuration in `firebase-config.js` is public client
configuration and is necessarily visible to website visitors. Do not put
Firebase service-account JSON, private keys, passwords, or other server
credentials in this file or any browser code.

The registration form requests display name, email, password, and department
for Firebase registration. Address, city, phone, ID-proof, bank, and passkey
fields are optional demo fields and are not sent to Firebase. Do not enter
sensitive personal, identity, or financial information into this demo.

Camera and location permissions are requested by the browser only after the
corresponding user action. The app does not upload selected file contents or
send contact-form messages. External CDN resources are requested when the page
loads. When Firebase is configured, its SDK initializes and connects to the
configured project on page load; authentication and profile/presence operations
then use that project.

## Configure Firebase

1. Create a Firebase project and register a **Web app**.
2. Copy the web app configuration into `firebase-config.js`, filling all five
   values: `apiKey`, `authDomain`, `databaseURL`, `projectId`, and `appId`.
3. In Firebase Console, enable **Authentication → Sign-in method →
   Email/Password**.
4. Create a **Realtime Database** and set its URL as `databaseURL`.
5. Review `database.rules.json` and the Firebase Authentication authorized
   domains for your intended environment.
6. Serve the app locally and verify Firebase connection, account creation,
   verification email, profile writes, presence updates, and sign-out before
   deployment.

The default template contains empty values, so the app should show
`Local demo • Firebase not configured` and retain its local demo flows until
you provide a Firebase project configuration. Do not commit project-specific
configuration if your deployment process requires it to remain outside the
repository.

## Run locally

Serve the repository root over HTTP; opening `index.html` directly with
`file://` does not reliably support the Firebase ES modules.

For example, with Python installed:

```powershell
py -m http.server 8080
```

Then open `http://localhost:8080`. Any static HTTP server can be used. The
Tailwind CDN currently emits a warning that it is intended for development,
not production; the project does not include a Tailwind build pipeline.

## Deploy to Firebase Hosting

Firebase CLI is required for deployment. Install it and authenticate:

```powershell
npm install --global firebase-tools
firebase login
```

After completing the Firebase setup above, run this from the repository root,
replacing the placeholder with your Firebase project ID:

```powershell
firebase deploy --project YOUR_FIREBASE_PROJECT_ID --only database,hosting
```

`firebase.json` publishes the repository root as the static Hosting directory
and points the Realtime Database deployment at `database.rules.json`. Review
the Hosting `ignore` list and test the deployed site before directing users to
it. No deployment has been performed from this repository unless you run the
command with your own authenticated Firebase project.

## Verification checklist

- Load the local site over HTTP and verify the configured/unconfigured Firebase
  status is accurate.
- Check the esports filters, scripted chat, sample solver, currency
  conversion/ticker, article reader, contact demo notice, and local vault.
- With a test Firebase project configured, create an account, verify the
  email, inspect `users/{uid}/profile` and `presence/{uid}`, then test sign-out
  and presence from a second browser session.
- Confirm unauthenticated access to database data is denied and that a signed-in
  user cannot modify another user's profile or presence record.
- After deployment, verify the Hosting URL, browser console, Authentication
  authorized domains, and deployed database rules.

The repository does not include Firebase project credentials, so live Firebase
connectivity and Hosting deployment remain unverified until configured and
deployed in the owner's project.
