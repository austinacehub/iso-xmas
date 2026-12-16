// ISO 星光圣诞夜 — 独立的 Firebase 项目（跟 ACE Club 完全分开，不共用额度）
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore, memoryLocalCache } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 新项目建好后填这里（Firebase 网页设定是公开的，不是密码）
export const firebaseConfig = {
  apiKey: "AIzaSyCteueq0L-tXIn8lztksWvq91DJjZ0ae_k",
  authDomain: "iso-xmas-2026.firebaseapp.com",
  projectId: "iso-xmas-2026",
  storageBucket: "iso-xmas-2026.firebasestorage.app",
  messagingSenderId: "541648497260",
  appId: "1:541648497260:web:582bd6b74d1d5598504649"
};
export const OWNER_EMAILS = ["austinhewach@gmail.com", "carolchongys@gmail.com"];
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, { localCache: memoryLocalCache(), experimentalAutoDetectLongPolling: true });
export const isRealOwner = u => !!u && OWNER_EMAILS.includes(String(u.email || "").toLowerCase()) && u.emailVerified !== false;
