// Firebase initialization and helpers

// Import Firebase ESM SDK directly from Google's CDN
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc, serverTimestamp, Timestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getAuth, setPersistence, browserSessionPersistence, onAuthStateChanged, signInAnonymously } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

// Where to paste your Firebase config:
// 1) Create a Firebase project and a Web App.
// 2) Replace the placeholder values below with your project's config object.
//    You can also move this object to an external file if preferred.
const firebaseConfig = {
    apiKey: 'AIzaSyAnlFF8F95HAvvSVzMUpT44GRPsZx0MVAA',
    authDomain: 'pappafresh1.firebaseapp.com',
    projectId: 'pappafresh1',
    storageBucket: 'pappafresh1.firebasestorage.app',
    messagingSenderId: '368610115880',
    appId: '1:368610115880:web:1aa772a3dd949effe4901d',
    measurementId: 'G-897VD0M5C9'
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Sign in anonymously with session persistence; no top-level await
const authReady = (async () => {
    try {
        await setPersistence(auth, browserSessionPersistence);
        // If there's already a user, keep it; otherwise sign in
        if (!auth.currentUser) {
            await signInAnonymously(auth);
        }
        // Ensure cookie is set when user becomes available
        const ensureCookie = () => {
            const user = auth.currentUser;
            if (user) {
                const tempId = user.uid;
                document.cookie = `pappa-temp-id=${encodeURIComponent(tempId)}; path=/`;
                return user;
            }
            return null;
        };
        const existing = ensureCookie();
        if (existing) return existing;
        // Wait for state change if needed
        return await new Promise((resolve, reject) => {
            const unsub = onAuthStateChanged(auth, (user) => {
                if (user) {
                    const tempId = user.uid;
                    document.cookie = `pappa-temp-id=${encodeURIComponent(tempId)}; path=/`;
                    unsub();
                    resolve(user);
                }
            }, reject);
        });
    } catch (e) {
        console.error('Firebase auth init failed', e);
        throw e;
    }
})();

export function getTempUserId() {
    const nameEQ = 'pappa-temp-id=';
    const parts = document.cookie.split(';');
    for (let part of parts) {
        const c = part.trim();
        if (c.indexOf(nameEQ) === 0) {
            return decodeURIComponent(c.substring(nameEQ.length));
        }
    }
    // Fallback to auth uid if cookie missing
    return auth.currentUser ? auth.currentUser.uid : null;
}

export {
    app,
    db,
    auth,
    authReady,
    // Firestore exports
    doc,
    getDoc,
    setDoc,
    updateDoc,
    serverTimestamp,
    Timestamp
};


