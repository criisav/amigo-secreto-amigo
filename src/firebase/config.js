
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAfkiBF4RuOtMEhg66Tsx05tNM4_OSF1tA",
  authDomain: "amigo-secreto-amigo.firebaseapp.com",
  projectId: "amigo-secreto-amigo",
  storageBucket: "amigo-secreto-amigo.firebasestorage.app",
  messagingSenderId: "498250442217",
  appId: "1:498250442217:web:3af65159aeaad137f31778"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
const db = getFirestore(app);
const auth = getAuth(app);

// Exportar servicios
export { app, db, auth };
