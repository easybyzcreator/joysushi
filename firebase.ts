
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA_O12gQpJDKx76z_E6FrK3jKU3v_2shTs",
  authDomain: "joy-sushi---app-entregue.firebaseapp.com",
  projectId: "joy-sushi---app-entregue",
  storageBucket: "joy-sushi---app-entregue.firebasestorage.app",
  messagingSenderId: "748192876766",
  appId: "1:748192876766:web:e6809d0c44603e1942da4f",
  measurementId: "G-WQ9FWVN7NM"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
