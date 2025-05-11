import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCzwAHJnu-MP__XgIZiqtfrc4-ikjDiqu4",
  authDomain: "carpool-server-148ac.firebaseapp.com",
  projectId: "carpool-server-148ac",
  storageBucket: "carpool-server-148ac.firebasestorage.app",
  messagingSenderId: "768823426481",
  appId: "1:768823426481:web:c1ca0cfa10e70ebb511190",
  measurementId: "G-9X7FSSVPF4"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };
export default app;
