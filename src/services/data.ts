import {
  collection, doc, getDocFromServer, getDocsFromServer,
  query, serverTimestamp, setDoc, where,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Profile, Project } from '../types';

// Internet band ho to Firestore wait karta rehta hai, isliye timeout lagaya hai.
function withTimeout<T>(promise: Promise<T>, ms = 12000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject({ code: 'timeout' }), ms);
    promise.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

export async function getProjects(): Promise<Project[]> {
  const snap = await withTimeout(getDocsFromServer(collection(db, 'projects')));
  return snap.docs
    .map((d) => ({ ...(d.data() as Omit<Project, 'id'>), id: d.id }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function getAppliedIds(userId: string): Promise<string[]> {
  const q = query(collection(db, 'applications'), where('userId', '==', userId));
  const snap = await withTimeout(getDocsFromServer(q));
  return snap.docs.map((d) => d.data().projectId as string);
}

// Document ID = userId_projectId, isliye ek project par do application nahi ban sakti.
export function applyToProject(userId: string, projectId: string) {
  return withTimeout(
    setDoc(doc(db, 'applications', `${userId}_${projectId}`), {
      userId,
      projectId,
      createdAt: serverTimestamp(),
    }),
  );
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const snap = await withTimeout(getDocFromServer(doc(db, 'profiles', userId)));
  return snap.exists() ? (snap.data() as Profile) : null;
}

export function saveProfile(userId: string, profile: Profile) {
  return withTimeout(setDoc(doc(db, 'profiles', userId), profile));
}
