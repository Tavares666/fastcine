import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDxYwZFV94dj-8A9nFo7LVXj3cJ-jxGKyU",
  authDomain: "fastcine-c13b3.firebaseapp.com",
  projectId: "fastcine-c13b3",
  storageBucket: "fastcine-c13b3.firebasestorage.app",
  messagingSenderId: "292997038511",
  appId: "1:292997038511:web:8600bb38717e40beb4af5a",
  measurementId: "G-7QLTMJ6P3D"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar Firestore
export const db = getFirestore(app);

export default app;

