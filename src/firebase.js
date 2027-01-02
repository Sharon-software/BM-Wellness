import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCfZvGOnXfK4ISYgyEO15R2EKyea0itwYY",
  authDomain: "bm-wellness.firebaseapp.com",
  projectId: "bm-wellness",
  storageBucket: "bm-wellness.firebasestorage.app",
  messagingSenderId: "539982122266",
  appId: "1:539982122266:web:699447a3563216cd3a70a3",
};

const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(firebaseApp);
