// firebase/firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore }  from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";



const firebaseConfig = {
  apiKey: "AIzaSyApyAk5UTAACZ3DWc36hpXyUSRSbUQN6co",
  authDomain: "college-event-management-9edb5.firebaseapp.com",
  projectId: "college-event-management-9edb5",
  storageBucket: "college-event-management-9edb5.firebasestorage.app",
  messagingSenderId: "621348942920",
  appId: "1:621348942920:web:9b217bc328bdd8a202947d"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

