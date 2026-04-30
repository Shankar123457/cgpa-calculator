// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBxKmaCXsNj7WWwbLVvTmcuISVERJm4Euw",
  authDomain: "cgpa-calculator-fadf4.firebaseapp.com",
  projectId: "cgpa-calculator-fadf4",
  storageBucket: "cgpa-calculator-fadf4.firebasestorage.app",
  messagingSenderId: "90757390602",
  appId: "1:90757390602:web:d1ff5890ea49b163b59af3",
  measurementId: "G-1T6WS9DL89"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);