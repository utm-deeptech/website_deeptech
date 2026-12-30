import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCefvRUU-HqVClFrKp8lDt1KJOj5nCltrc",
  authDomain: "utm-deeptech.firebaseapp.com",
  projectId: "utm-deeptech",
  storageBucket: "utm-deeptech.firebasestorage.app",
  messagingSenderId: "415981426592",
  appId: "1:415981426592:web:41b06389f18dc2ab4776c5",
};

const isNewApp = getApps().length === 0;
const app = isNewApp ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = isNewApp
  ? initializeFirestore(app, { localCache: memoryLocalCache() })
  : getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
