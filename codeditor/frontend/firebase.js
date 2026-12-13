import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth"
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ,
  authDomain: "codeeditor-4e1b7.firebaseapp.com",
  projectId: "codeeditor-4e1b7",
  storageBucket: "codeeditor-4e1b7.firebasestorage.app",
  messagingSenderId: "334827254432",
  appId: "1:334827254432:web:924b5e5923e05195ebcfc5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider()

