// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCz7HA7OZOzKRi2GO7TnjT7tMSdBSjG_qM",
  authDomain: "caoe-app.firebaseapp.com",
  projectId: "caoe-app",
  storageBucket: "caoe-app.firebasestorage.app",
  messagingSenderId: "133858858537",
  appId: "1:133858858537:web:3d59abfa0d94196dca6e38"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// Initialize Firestore Database
const db = getFirestore(app);

// Export them so App.jsx can use them
export { auth, provider, db };