import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, onValue, off, set } from 'firebase/database';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ""
};

// Check if Firebase configuration is provided
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.databaseURL &&
  firebaseConfig.databaseURL.startsWith("https://")
);

let app = null;
let db = null;
let auth = null;
let authInitPromise = null;
let authError = null;

if (isFirebaseConfigured) {
  try {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    // Explicitly pass databaseURL to ensure regional instances (e.g. asia-southeast1) connect properly
    db = getDatabase(app, firebaseConfig.databaseURL);
    auth = getAuth(app);
  } catch (error) {
    console.error("[RailGuard Firebase] Initialization failed:", error);
  }
}

/**
 * Initialize Firebase Authentication
 * Signs in anonymously to ensure auth != null for secure database rules
 */
export async function ensureAuthenticated() {
  if (!auth) return { user: null, error: 'Firebase Auth not initialized' };

  if (auth.currentUser) {
    return { user: auth.currentUser, error: null };
  }

  if (authInitPromise) {
    return authInitPromise;
  }

  authInitPromise = (async () => {
    try {
      const userCredential = await signInAnonymously(auth);
      authError = null;
      console.log("[RailGuard Firebase] Signed in anonymously with UID:", userCredential.user.uid);
      return { user: userCredential.user, error: null };
    } catch (err) {
      authError = err;
      console.warn("[RailGuard Firebase] Anonymous sign-in note:", err.message);
      return { user: null, error: err };
    } finally {
      authInitPromise = null;
    }
  })();

  return authInitPromise;
}

export function getAuthError() {
  return authError;
}

export { app, db, auth, ref, onValue, off, set, signInAnonymously, onAuthStateChanged, firebaseConfig };
