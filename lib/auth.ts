import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export type AgeGroup = 'kids' | 'teens' | 'adults';

export interface CompletedCourse {
  topic: string;
  score: number;
  total: number;
  date: number;
}

export interface UserProfile {
  email: string;
  ageGroup: AgeGroup;
  createdAt: number;
  completedCourses: CompletedCourse[];
}

export async function signUp(
  email: string,
  password: string,
  ageGroup: AgeGroup,
) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, 'users', cred.user.uid), {
    email,
    ageGroup,
    createdAt: Date.now(),
    completedCourses: [],
  });
  return cred.user;
}

export async function logIn(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export function logOut() {
  return signOut(auth);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

const AUTH_ERRORS: Record<string, string> = {
  'auth/email-already-in-use':
    'An account with this email already exists. Try logging in instead.',
  'auth/invalid-email': "That email address doesn't look right.",
  'auth/weak-password': 'Your password must be at least 6 characters.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
  'auth/network-request-failed':
    'Network error. Check your connection and try again.',
};

export function cleanFirebaseError(err: unknown): string {
  const code = (err as { code?: string })?.code;
  return (
    (code && AUTH_ERRORS[code]) || 'Something went wrong. Please try again.'
  );
}
