import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

export type AgeGroup = "kids" | "teens" | "adults";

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

export async function signUp(email: string, password: string, ageGroup: AgeGroup) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, "users", cred.user.uid), {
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
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export function cleanFirebaseError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.replace("Firebase: ", "");
}
