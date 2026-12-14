import {initializeApp, getApps, getApp} from 'firebase/app';
import {getAuth, signInAnonymously, onAuthStateChanged, User} from 'firebase/auth';
import {getFirestore, doc, getDocFromServer} from 'firebase/firestore';
import {getDatabase} from 'firebase/database';
import {getAnalytics, isSupported, Analytics} from 'firebase/analytics';

export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCAGXh0Oj6gq_9Ww8MrUo7w4VHUpaT_8o0',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'nahian-bday.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL || 'https://nahian-bday-default-rtdb.firebaseio.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'nahian-bday',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'nahian-bday.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '459938776401',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:459938776401:web:3e84eb3bb4c575479fff70',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-YXNKBH9MM7',
};

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(FIREBASE_CONFIG);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const rtdb = getDatabase(firebaseApp);

let analyticsInstance: Analytics | null = null;

export async function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === 'undefined') return null;
  if (analyticsInstance) return analyticsInstance;
  try {
    const supported = await isSupported();
    if (supported) {
      analyticsInstance = getAnalytics(firebaseApp);
      return analyticsInstance;
    }
  } catch {
    // Analytics is optional and may be blocked in headless or privacy browsers
  }
  return null;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testFirestoreConnection(): Promise<boolean> {
  if (connectionTested) return true;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: Firestore client is offline.');
      return false;
    }
    return true;
  }
}

export function subscribeAuthAndEnsureAnonymous(
  onReady: (state: {
    user: User | null;
    authReady: boolean;
    authError: string | null;
  }) => void,
): () => void {
  let signInInFlight = false;
  let unsubscribed = false;

  const unsubscribe = onAuthStateChanged(
    auth,
    async (user) => {
      if (unsubscribed) return;
      if (user) {
        onReady({user, authReady: true, authError: null});
        return;
      }

      if (signInInFlight) return;
      signInInFlight = true;
      try {
        const cred = await signInAnonymously(auth);
        if (!unsubscribed) {
          onReady({user: cred.user, authReady: true, authError: null});
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Anonymous authentication failed.';
        console.error('Firebase Anonymous Auth Error:', message);
        if (!unsubscribed) {
          onReady({user: null, authReady: true, authError: message});
        }
      } finally {
        signInInFlight = false;
      }
    },
    (err) => {
      if (!unsubscribed) {
        onReady({user: null, authReady: true, authError: err.message});
      }
    },
  );

  return () => {
    unsubscribed = true;
    unsubscribe();
  };
}
