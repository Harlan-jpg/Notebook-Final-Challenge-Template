import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

// Firebase web config (Firebase console > Project settings > Your apps > Web).
// Kept in .env.local so each student points the app at their own project.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/**
 * Returns Firebase Auth, creating the app on first use.
 *
 * Only call this from the browser (effects and event handlers). Creating it at
 * import time would run during `next build`, which fails in CI where there is
 * no .env.local. Auth keeps the session in IndexedDB, so a signed-in user stays
 * signed in after closing and reopening the tab.
 */
export function firebaseAuth(): Auth {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return getAuth(app);
}
