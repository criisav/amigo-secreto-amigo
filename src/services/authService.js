
import {
  signInWithEmailAndPassword,
  signInAnonymously,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import { auth } from "../firebase/config";

export const loginAdmin = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const loginParticipant = () => {
  return signInAnonymously(auth);
};

export const observeAuth = (callback) => {
  return onAuthStateChanged(auth, callback);
};

export const logout = () => {
  return signOut(auth);
};
