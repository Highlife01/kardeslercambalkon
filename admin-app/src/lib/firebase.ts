import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { KCB_ADMIN_EMAIL, KCB_TENANT_ID } from "@/lib/tenant";

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC0BoMF2BMGwNU_BeqmqUrNfVLwJKgQwo8",
  authDomain: "osgb-c8120.firebaseapp.com",
  projectId: "osgb-c8120",
  storageBucket: "osgb-c8120.firebasestorage.app",
  messagingSenderId: "867977601248",
  appId: "1:867977601248:web:5f13467052e8c401fdf085",
  measurementId: "G-N3GL8MY2SV",
};

// Named Firebase App instance strictly isolated to Kardeşler Cam Balkon
const APP_NAME = `${KCB_TENANT_ID}_isolated_app`;
export const firebaseApp = getApps().some((a) => a.name === APP_NAME)
  ? getApp(APP_NAME)
  : initializeApp(FIREBASE_CONFIG, APP_NAME);

export const firebaseAuth = getAuth(firebaseApp);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
  login_hint: KCB_ADMIN_EMAIL,
});
