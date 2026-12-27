import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_HW1_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_HW1_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_HW1_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_HW1_FIREBASE_APP_ID
};

export const firebaseConfigured = Object.values(config).every(Boolean);
const auth = firebaseConfigured ? getAuth(getApps().length ? getApp() : initializeApp(config)) : null;

export async function getAccessToken(): Promise<string | null> {
  if (!auth) return null;
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  return user.getIdToken();
}
