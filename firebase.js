// ═══════════════════════════════════════════════════════
//  firebase.js — Auth + Firestore helpers
// ═══════════════════════════════════════════════════════
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth, RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore, doc, setDoc,
  getDoc, updateDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import firebaseConfig from "./firebase-config.js";

// ── Init ──────────────────────────────────────────────
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// ── Recaptcha (invisible) ─────────────────────────────
let recaptchaVerifier = null;

export function initRecaptcha(buttonId) {
  if (recaptchaVerifier) { recaptchaVerifier.clear(); recaptchaVerifier = null; }
  recaptchaVerifier = new RecaptchaVerifier(auth, buttonId, {
    size: "invisible",
    callback: () => { }
  });
  return recaptchaVerifier;
}

// ── Send OTP ──────────────────────────────────────────
// phoneNumber must be in E.164 format: +91XXXXXXXXXX
export async function sendOtp(phoneNumber, buttonId) {
  const verifier = initRecaptcha(buttonId);
  const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, verifier);
  window._confirmationResult = confirmationResult; // store for verifyOtp
}

// ── Verify OTP ────────────────────────────────────────
export async function verifyOtp(otp) {
  if (!window._confirmationResult) throw new Error("No OTP sent yet");
  const result = await window._confirmationResult.confirm(otp);
  return result.user; // Firebase User object
}

// ── Create / update user profile ──────────────────────
export async function saveUserProfile(uid, data) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    // New user — create doc
    await setDoc(ref, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } else {
    // Existing user — just update updatedAt
    await updateDoc(ref, { updatedAt: serverTimestamp(), ...data });
  }
}

// ── Fetch user profile ────────────────────────────────
export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
}

// ── Save CGPA data ────────────────────────────────────
export async function saveCgpaData(uid, termsData) {
  await setDoc(doc(db, "cgpa_data", uid), {
    terms: termsData,
    savedAt: serverTimestamp()
  });
}

// ── Load CGPA data ────────────────────────────────────
export async function loadCgpaData(uid) {
  const snap = await getDoc(doc(db, "cgpa_data", uid));
  return snap.exists() ? snap.data() : null;
}

// ── Sign out ──────────────────────────────────────────
export function logOut() {
  return signOut(auth);
}

// ── Auth state observer ───────────────────────────────
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}
js
// ═══════════════════════════════════════════════════════
// firebase.js — Auth + Firestore helpers (FINAL VERSION)
// ═══════════════════════════════════════════════════════

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";

import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import firebaseConfig from "./firebase-config.js";

// ──────────────────────────────────────────────────────
// INIT
// ──────────────────────────────────────────────────────
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// ──────────────────────────────────────────────────────
// INTERNAL STATE
// ──────────────────────────────────────────────────────
let recaptchaVerifier = null;
let confirmationResult = null;

// ──────────────────────────────────────────────────────
// HELPERS
// ──────────────────────────────────────────────────────
function validatePhone(phone) {
  return /^\+\d{10,15}$/.test(phone);
}

function getReadableError(err) {
  switch (err.code) {
    case "auth/invalid-phone-number":
      return "Invalid phone number format";
    case "auth/missing-phone-number":
      return "Phone number is required";
    case "auth/too-many-requests":
      return "Too many attempts. Try again later.";
    case "auth/code-expired":
      return "OTP expired. Request a new one.";
    case "auth/invalid-verification-code":
      return "Invalid OTP code";
    default:
      return err.message || "Something went wrong";
  }
}

// ──────────────────────────────────────────────────────
// RECAPTCHA (INVISIBLE)
// ──────────────────────────────────────────────────────
export function initRecaptcha(buttonId) {
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, buttonId, {
      size: "invisible"
    });
  }
  return recaptchaVerifier;
}

// ──────────────────────────────────────────────────────
// SEND OTP
// ──────────────────────────────────────────────────────
export async function sendOtp(phoneNumber, buttonId) {
  try {
    if (!validatePhone(phoneNumber)) {
      throw new Error("Phone must be in +91XXXXXXXXXX format");
    }

    const verifier = initRecaptcha(buttonId);

    confirmationResult = await signInWithPhoneNumber(
      auth,
      phoneNumber,
      verifier
    );

    return true;
  } catch (err) {
    console.error("OTP send failed:", err);
    throw new Error(getReadableError(err));
  }
}

// ──────────────────────────────────────────────────────
// VERIFY OTP
// ──────────────────────────────────────────────────────
export async function verifyOtp(otp) {
  try {
    if (!confirmationResult) {
      throw new Error("No OTP requested yet");
    }

    const result = await confirmationResult.confirm(otp);

    return result.user;
  } catch (err) {
    console.error("OTP verify failed:", err);
    throw new Error(getReadableError(err));
  }
}

// ──────────────────────────────────────────────────────
// USER PROFILE
// ──────────────────────────────────────────────────────
export async function saveUserProfile(uid, data = {}) {
  try {
    const ref = doc(db, "users", uid);

    await setDoc(
      ref,
      {
        ...data,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );

    // Ensure createdAt exists (only once)
    const snap = await getDoc(ref);
    if (!snap.data()?.createdAt) {
      await updateDoc(ref, {
        createdAt: serverTimestamp()
      });
    }

  } catch (err) {
    console.error("Save user failed:", err);
    throw new Error("Failed to save user profile");
  }
}

// ──────────────────────────────────────────────────────
// GET USER PROFILE
// ──────────────────────────────────────────────────────
export async function getUserProfile(uid) {
  try {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    console.error("Fetch user failed:", err);
    throw new Error("Failed to fetch user profile");
  }
}

// ──────────────────────────────────────────────────────
// CGPA DATA
// ──────────────────────────────────────────────────────
export async function saveCgpaData(uid, termsData) {
  try {
    await setDoc(
      doc(db, "cgpa_data", uid),
      {
        terms: termsData,
        savedAt: serverTimestamp()
      },
      { merge: true }
    );
  } catch (err) {
    console.error("Save CGPA failed:", err);
    throw new Error("Failed to save CGPA data");
  }
}

export async function loadCgpaData(uid) {
  try {
    const snap = await getDoc(doc(db, "cgpa_data", uid));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    console.error("Load CGPA failed:", err);
    throw new Error("Failed to load CGPA data");
  }
}

// ──────────────────────────────────────────────────────
// LOGOUT
// ──────────────────────────────────────────────────────
export async function logOut() {
  try {
    await signOut(auth);
    localStorage.clear(); // optional cleanup
  } catch (err) {
    console.error("Logout failed:", err);
    throw new Error("Failed to log out");
  }
}

// ──────────────────────────────────────────────────────
// AUTH STATE OBSERVER
// ──────────────────────────────────────────────────────
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, (user) => {
    callback(user || null);
  });
}
```
