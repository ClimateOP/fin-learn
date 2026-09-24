// ===== FIREBASE CONFIG (PLACEHOLDER) =====
// 1. Go to https://console.firebase.google.com -> Create project
// 2. Project settings -> Add app (Web) -> copy the config object below
// 3. Enable Authentication -> Sign-in method -> Email/Password (and/or Google)
// 4. Enable Firestore Database -> Start in test mode (lock down rules before real launch)

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCxEkLCoGgBF_IcU8Prg95YHtWJ5OtWN4I',
  authDomain: 'fin-learn-8cbca.firebaseapp.com',
  projectId: 'fin-learn-8cbca',
  storageBucket: 'fin-learn-8cbca.firebasestorage.app',
  messagingSenderId: '373526450333',
  appId: '1:373526450333:web:d9328d192e8843efc14474',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
