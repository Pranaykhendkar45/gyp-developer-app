import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from '../firebaseConfig';

const app = initializeApp(firebaseConfig);

// getReactNativePersistence React Native build mein hota hai, par TypeScript types mein nahi.
const { getReactNativePersistence } = firebaseAuth as unknown as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => firebaseAuth.Persistence;
};

// AsyncStorage ki wajah se app restart ke baad bhi user logged in rehta hai.
export const auth = firebaseAuth.initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);
