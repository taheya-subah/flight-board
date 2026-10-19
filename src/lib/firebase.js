import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyCLNeTrghMpmYZjlo1WgeaoWxltS7_ZWzw",

    authDomain: "flight-board-98788.firebaseapp.com",

    projectId: "flight-board-98788",

    storageBucket: "flight-board-98788.firebasestorage.app",

    messagingSenderId: "226353730934",

    appId: "1:226353730934:web:a3afdfd2d3e1b5999ad657",

    measurementId: "G-L2W79CXFXN"

};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);