// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB-...", // Replace with your apiKey
  authDomain: "your-project-id.firebaseapp.com", // Replace with your authDomain
  projectId: "your-project-id", // Replace with your projectId
  storageBucket: "your-project-id.appspot.com", // Replace with your storageBucket
  messagingSenderId: "your-sender-id", // Replace with your messagingSenderId
  appId: "1:your-sender-id:web:your-app-id", // Replace with your appId
  measurementId: "G-XXXXXXXXXX" // Replace with your measurementId
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
