// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  "projectId": "studio-6690566299-8b1fc",
  "appId": "1:767308925182:web:325f3215f16499a188fdaf",
  "apiKey": "AIzaSyDMpWpsqI-_hlrJmSzuGWQfFDZ_uVvCZjs",
  "authDomain": "studio-6690566299-8b1fc.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "767308925182"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
