import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDDUaB6CWZKVu8wJfzNbxudzjPqkecm80Q",
  authDomain: "campus-pulse-77686.firebaseapp.com",
  projectId: "campus-pulse-77686",
  storageBucket: "campus-pulse-77686.firebasestorage.app",
  messagingSenderId: "1095112966788",
  appId: "1:1095112966788:web:1e52eb06ebffa72a96f8d1",
  measurementId: "G-GNMM1D1H4C",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);