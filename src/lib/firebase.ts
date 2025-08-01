// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  projectId: "f07-assistant",
  appId: "1:536857429641:web:b4bee8c635ef910d302858",
  storageBucket: "f07-assistant.firebasestorage.app",
  apiKey: "AIzaSyDUp98LdBr8tmB1JBfJhzYBVnaeR0WP3Aw",
  authDomain: "f07-assistant.firebaseapp.com",
  messagingSenderId: "536857429641",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
