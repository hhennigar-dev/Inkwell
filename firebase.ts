
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAvYQKtLikwSxY_F2ZHpeMBXPcuSX6jzPw",
  authDomain: "inkwise-1db98.firebaseapp.com",
  projectId: "inkwise-1db98",
  storageBucket: "inkwise-1db98.firebasestorage.app",
  messagingSenderId: "10328005986",
  appId: "1:10328005986:web:3b5da5c50cb6a3d1e5a03b",
  measurementId: "G-EEZ99GS2TD"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
