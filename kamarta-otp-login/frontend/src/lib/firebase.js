import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { RecaptchaVerifier, signInWithPhoneNumber, getAuth, onAuthStateChanged } from 'firebase/auth';

let recaptchaVerifier;

export function initializeFirebaseIfNeeded() {
  if (!getApps().length) {
    const firebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    };
    initializeApp(firebaseConfig);
  }
}

export function isNative() {
  return Capacitor.isNativePlatform();
}

export function onAuthStateChangedCompat(callback) {
  if (isNative()) {
    // Capacitor plugin provides listener
    const remove = FirebaseAuthentication.addListener('authStateChange', (event) => {
      callback(event.user ?? null);
    });
    // Also poll current user once
    FirebaseAuthentication.getCurrentUser().then((res) => callback(res.user ?? null));
    return () => remove.remove();
  }
  const auth = getAuth(getApp());
  return onAuthStateChanged(auth, callback);
}

export async function getIdTokenCompat(firebaseUser) {
  if (isNative()) {
    const token = await FirebaseAuthentication.getIdToken();
    return token.token ?? '';
  }
  return firebaseUser.getIdToken();
}

export async function sendOtp(phoneNumber) {
  initializeFirebaseIfNeeded();
  if (isNative()) {
    const result = await FirebaseAuthentication.signInWithPhoneNumber({ phoneNumber });
    return { verificationId: result.verificationId };
  }
  const auth = getAuth(getApp());
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible'
    });
  }
  const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
  return { confirmationResult };
}

export async function verifyOtp({ code, confirmationResult, verificationId }) {
  initializeFirebaseIfNeeded();
  if (isNative()) {
    const credRes = await FirebaseAuthentication.confirmVerificationCode({ verificationId, code });
    return credRes;
  }
  const res = await confirmationResult.confirm(code);
  return res;
}
