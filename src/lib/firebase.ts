import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBd9DlFM7hhkGW8asvYJXZu4kC462guzsk",
  authDomain: "manajemen-proyek-62fbe.firebaseapp.com",
  projectId: "manajemen-proyek-62fbe",
  storageBucket: "manajemen-proyek-62fbe.firebasestorage.app",
  messagingSenderId: "788673774680",
  appId: "1:788673774680:web:5f2cdb947933686e97762d"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
