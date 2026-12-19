// 星光小镇的实时连线：Firebase Realtime Database（iso-xmas-2026 项目，跟 ACE 无关）
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, set, update, get, onValue, onChildAdded, onChildChanged, onChildRemoved, onDisconnect, remove } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const app = initializeApp({
  apiKey: "AIzaSyCteueq0L-tXIn8lztksWvq91DJjZ0ae_k",
  authDomain: "iso-xmas-2026.firebaseapp.com",
  databaseURL: "https://iso-xmas-2026-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "iso-xmas-2026",
  appId: "1:541648497260:web:582bd6b74d1d5598504649",
}, "town");
export const db = getDatabase(app);
export { ref, set, update, get, onValue, onChildAdded, onChildChanged, onChildRemoved, onDisconnect, remove };
