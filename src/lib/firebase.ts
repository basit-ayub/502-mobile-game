// Shared Firebase app, persistent anonymous auth, and Firestore score access.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  getApp,
  getApps,
  initializeApp,
  type FirebaseOptions,
} from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  signInAnonymously,
  type Auth,
  type Persistence,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';

function requireEnv(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env and fill in Firebase settings.`,
    );
  }
  return value;
}

const firebaseConfig: FirebaseOptions = {
  apiKey: requireEnv(
    'EXPO_PUBLIC_FIREBASE_API_KEY',
    process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  ),
  authDomain: requireEnv(
    'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  ),
  projectId: requireEnv(
    'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
    process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  ),
  storageBucket: requireEnv(
    'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  ),
  messagingSenderId: requireEnv(
    'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  ),
  appId: requireEnv(
    'EXPO_PUBLIC_FIREBASE_APP_ID',
    process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  ),
};

const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createAuth(): Auth {
  if (Platform.OS === 'web') return getAuth(firebaseApp);

  try {
    // Firebase publishes this helper only from its React Native-specific entry.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getReactNativePersistence } = require('@firebase/auth') as {
      getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
    };
    return initializeAuth(firebaseApp, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'auth/already-initialized'
    ) {
      return getAuth(firebaseApp);
    }
    throw error;
  }
}

export const firebaseAuth = createAuth();
export const firestore = getFirestore(firebaseApp);

let signInTask: Promise<User> | undefined;

async function ensureAnonymousUser() {
  if (firebaseAuth.currentUser) return firebaseAuth.currentUser;

  signInTask ??= signInAnonymously(firebaseAuth)
    .then(({ user }) => user)
    .catch((error: unknown) => {
      signInTask = undefined;
      throw error;
    });

  return signInTask;
}

export type LeaderboardScore = {
  id: string;
  uid: string;
  username: string;
  score: number;
  endTime: Date | null;
};

export async function submitLeaderboardScore(username: string, score: number) {
  const user = await ensureAnonymousUser();
  const cleanUsername = username.trim();

  await addDoc(collection(firestore, 'scores'), {
    uid: user.uid,
    username: cleanUsername,
    score: Math.round(score),
    endTime: serverTimestamp(),
  });
}

export async function fetchLeaderboardScores(): Promise<LeaderboardScore[]> {
  const scoresQuery = query(
    collection(firestore, 'scores'),
    orderBy('score', 'asc'),
    limit(100),
  );
  const snapshot = await getDocs(scoresQuery);

  return snapshot.docs.map((scoreDoc) => {
    const data = scoreDoc.data();
    return {
      id: scoreDoc.id,
      uid: data.uid as string,
      username: data.username as string,
      score: data.score as number,
      endTime: data.endTime?.toDate?.() ?? null,
    };
  });
}
