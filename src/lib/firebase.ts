import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  "projectId": "cropsafe-c0cf4",
  "appId": "1:542852466023:web:c67a15fd35124f45b1dbc2",
  "storageBucket": "cropsafe-c0cf4.firebasestorage.app",
  "apiKey": "AIzaSyA56EuxbiBxgjK70m7Z6JvZmvR5PUnKNg8",
  "authDomain": "cropsafe-c0cf4.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "542852466023"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
