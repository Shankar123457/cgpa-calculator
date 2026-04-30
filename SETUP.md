# 🔥 CGPA Calculator — Firebase Login Setup Guide

## Files in this folder
```
login.html          ← Login page (phone OTP + password)
firebase.js         ← Firebase auth & Firestore helpers
firebase-config.js  ← YOUR Firebase credentials go here
auth-bridge.js      ← Drop into cgpa-calculator-v4.html
firestore.rules     ← Paste in Firebase Console > Rules
SETUP.md            ← This guide
```

---

## STEP 1 — Create a Firebase Project (free)

1. Go to **https://console.firebase.google.com**
2. Click **"Add project"** → name it (e.g. `cgpa-calculator`)
3. Disable Google Analytics (not needed) → **Create project**

---

## STEP 2 — Enable Phone Authentication

1. In Firebase Console → **Authentication** → **Get started**
2. Click **Sign-in method** tab
3. Find **Phone** → Enable → **Save**
4. ✅ OTP login is now active (Firebase handles SMS via reCAPTCHA)

---

## STEP 3 — Create Firestore Database

1. In Firebase Console → **Firestore Database** → **Create database**
2. Choose **"Start in test mode"** (we'll fix rules in Step 5)
3. Pick your nearest region → **Enable**

---

## STEP 4 — Get your Firebase Config

1. Firebase Console → **Project Settings** (gear icon ⚙) → **General**
2. Scroll to **"Your apps"** → click **"</>" (Web)** → Register app
3. Copy the `firebaseConfig` object — it looks like:

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "my-project.firebaseapp.com",
  projectId: "my-project",
  storageBucket: "my-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123:web:abc123"
};
```

4. Open **`firebase-config.js`** in this folder and paste your values

---

## STEP 5 — Set Firestore Security Rules

1. Firebase Console → **Firestore Database** → **Rules** tab
2. Delete everything and paste the contents of **`firestore.rules`**
3. Click **Publish**

This ensures each user can only see their own data.

---

## STEP 6 — Add auth-bridge.js to the Calculator

Open **`cgpa-calculator-v4.html`** and add this line right after `<body>`:

```html
<script type="module" src="auth-bridge.js"></script>
```

This will:
- Redirect to login if not signed in
- Add **☁ Save** button to nav
- Auto-load user's data on open
- Add Sign Out option

---

## STEP 7 — Serve locally (required for Firebase)

Firebase Auth needs a proper server (not file://). Use any of these:

**Option A — VS Code Live Server** (easiest)
- Install "Live Server" extension → right-click `login.html` → Open with Live Server

**Option B — Python**
```bash
cd /path/to/cgpa-auth
python3 -m http.server 5500
# Open: http://localhost:5500/login.html
```

**Option C — Node**
```bash
npx serve .
```

---

## STEP 8 — Add your domain to Firebase (for production)

If you host on GitHub Pages / Netlify / Vercel:
1. Firebase Console → Authentication → **Settings** → **Authorized domains**
2. Add your domain (e.g. `myname.github.io`)

---

## How the Login Flow Works

```
User opens login.html
        ↓
Enter 10-digit phone → Send OTP
        ↓
Firebase sends SMS → Enter 6-digit OTP
        ↓
      [New user?]──────────────────[Returning user?]
          ↓                               ↓
   Enter name + password          Enter password
   → saved to Firestore           → checked against hash
          ↓                               ↓
        ─────────── Logged in ───────────
                        ↓
              Go to CGPA Calculator
              (data auto-loads from Firestore)
```

---

## Data Structure in Firestore

```
users/
  {uid}/
    name: "Arjun Singh"
    phone: "+919876543210"
    pwHash: "sha256_hash_of_password"
    createdAt: timestamp
    updatedAt: timestamp

cgpa_data/
  {uid}/
    terms: [ ...8 term objects with subjects... ]
    savedAt: timestamp
```

---

## Important Notes

- **Password**: Stored as SHA-256 hash — never plain text ✅
- **Phone OTP**: Firebase handles SMS delivery — free up to 10,000 SMS/month ✅  
- **Storage**: Firestore free tier = 1GB storage, 50K reads/day, 20K writes/day ✅
- **No server needed**: Entirely client-side + Firebase ✅
- **reCAPTCHA**: Firebase adds invisible reCAPTCHA automatically to prevent abuse ✅
