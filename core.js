// ISO 星光圣诞夜 — shared setup for the phone page, the big screen and the host console.
import { db, auth, isRealOwner } from "/iso-xmas/fbx.js?v=2";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export { db, auth, F };
export const EV = "xmas2026";
export const liveRef = d => F.doc(db, "xmas", EV, "live", d);
export const EVENT = {
  title: "星光圣诞夜", en: "Christmas Private Party", date: "26.12.2026", day: "Saturday", time: "6:00 PM", budget: "RM80 起",
  venue: "Puchong / PJ（星期四公布）", pay: "10/12（四）11:59 PM", attire: ["Red", "White", "Brown"]
};
// 报名身份 = 海报上的 Registration Fee
export const KINDS = [
  { id: "funding", label: "Funding Member", fee: "RM10" },
  { id: "nonfunding", label: "Non-Funding Member", fee: "RM50" },
  { id: "guest", label: "Public / 朋友", fee: "RM50" }
];
export const kindOf = id => KINDS.find(k => k.id === id) || (id === "member" ? KINDS[1] : KINDS[2]);

export const TEAMS = [
  { id: "deer", name: "驯鹿队", c: "#C9563C", icon: "deer" },
  { id: "snow", name: "雪人队", c: "#5E9FE0", icon: "snow" },
  { id: "ginger", name: "姜饼队", c: "#C8873A", icon: "ginger" },
  { id: "bell", name: "铃铛队", c: "#D9AE3E", icon: "bell" },
  { id: "gift", name: "礼盒队", c: "#2E9D68", icon: "gift" },
  { id: "cane", name: "拐杖糖队", c: "#D8394F", icon: "cane" }
];
// 队伍图标（金色描边 + 队伍颜色），viewBox 100×100
const CR = "#FFF4E2", DK = "#3A0610", GD = "#F6E2B3";
const ICON = {
  ginger: c => `<circle cx="50" cy="25" r="15" fill="${c}"/><path d="M50 39c-9 0-13 5-13 5l-17 4c-7 2-5 11 2 10l14-3-6 25c-2 7 7 10 10 4l10-16 10 16c3 6 12 3 10-4l-6-25 14 3c7 1 9-8 2-10l-17-4s-4-5-13-5z" fill="${c}"/>
    <circle cx="44" cy="22" r="2.4" fill="${DK}"/><circle cx="56" cy="22" r="2.4" fill="${DK}"/><path d="M43 30q7 6 14 0" fill="none" stroke="${CR}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="50" cy="52" r="3.2" fill="${CR}"/><circle cx="50" cy="63" r="3.2" fill="${CR}"/><path d="M24 52l4-3 4 3 4-3M64 49l4 3 4-3 4 3" fill="none" stroke="${CR}" stroke-width="2" stroke-linecap="round"/>`,
  deer: c => `<path d="M38 36C33 26 26 22 22 12M30 24l-10 2M34 30l-12 6M62 36c5-10 12-14 16-24M70 24l10 2M66 30l12 6" fill="none" stroke="${GD}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="30" cy="44" rx="9" ry="5" fill="${c}" transform="rotate(-25 30 44)"/><ellipse cx="70" cy="44" rx="9" ry="5" fill="${c}" transform="rotate(25 70 44)"/>
    <path d="M50 34c14 0 22 10 22 24 0 16-10 30-22 30S28 74 28 58c0-14 8-24 22-24z" fill="${c}"/><ellipse cx="50" cy="76" rx="12" ry="9" fill="${CR}" opacity=".85"/>
    <circle cx="42" cy="54" r="3" fill="${DK}"/><circle cx="58" cy="54" r="3" fill="${DK}"/><circle cx="50" cy="72" r="7" fill="#E0455E"/><circle cx="48" cy="70" r="2" fill="#fff" opacity=".8"/>`,
  snow: c => `<circle cx="50" cy="70" r="22" fill="${CR}"/><circle cx="50" cy="38" r="15" fill="${CR}"/><rect x="36" y="14" width="28" height="14" rx="3" fill="${c}"/><rect x="31" y="26" width="38" height="5" rx="2.5" fill="${c}"/>
    <path d="M34 50q16 8 32 0l2 7-5 16-6-2 3-10q-12 3-24-1z" fill="${c}"/><circle cx="45" cy="36" r="2.2" fill="${DK}"/><circle cx="55" cy="36" r="2.2" fill="${DK}"/><path d="M50 40l12 3-12 2z" fill="#F08A3C"/>
    <circle cx="50" cy="66" r="2.6" fill="${DK}"/><circle cx="50" cy="76" r="2.6" fill="${DK}"/>`,
  bell: c => `<path d="M50 20c-14 0-22 12-22 28v14l-8 10h60l-8-10V48c0-16-8-28-22-28z" fill="${c}"/><path d="M36 46c0-9 4-16 10-18" fill="none" stroke="${CR}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <circle cx="50" cy="80" r="7" fill="${GD}"/><path d="M50 20c-6-8-18-10-18-2 0 6 12 6 18 2zm0 0c6-8 18-10 18-2 0 6-12 6-18 2z" fill="#E0455E"/><circle cx="50" cy="20" r="4" fill="#B3182D"/>`,
  gift: c => `<rect x="20" y="42" width="60" height="44" rx="4" fill="${c}"/><rect x="16" y="32" width="68" height="14" rx="3" fill="${c}"/><rect x="45" y="32" width="10" height="54" fill="${GD}"/><rect x="16" y="37" width="68" height="0" />
    <path d="M50 32c-8-12-24-14-22-4 1 6 14 6 22 4zm0 0c8-12 24-14 22-4-1 6-14 6-22 4z" fill="${GD}"/><rect x="20" y="46" width="60" height="4" fill="${DK}" opacity=".25"/>`,
  cane: c => `<path d="M60 92V38a14 14 0 0 0-28 0v4" fill="none" stroke="${CR}" stroke-width="13" stroke-linecap="round"/><path d="M60 92V38a14 14 0 0 0-28 0v4" fill="none" stroke="${c}" stroke-width="13" stroke-dasharray="7 8" stroke-linecap="butt"/>
    <path d="M52 30c-3-3-8-4-10-2" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>`
};
export const teamIconSvg = (id, size = 80) => { const t = TEAMS.find(x => x.id === id); return t ? `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${ICON[t.icon](t.c)}</svg>` : ""; };
// 队伍图像（GPT 素材）：小尺寸用徽章，大尺寸用公仔
export const teamBadge = (id, size = 40) => TEAMS.some(x => x.id === id) ? `<img class="tbadge" src="/iso-xmas/img/b-${id}.webp?v=3" alt="" width="${size}" height="${size}" style="width:${size}px;height:${size}px;vertical-align:middle">` : "";
export const teamMascot = (id, size = 200) => TEAMS.some(x => x.id === id) ? `<img class="tmascot" src="/iso-xmas/img/m-${id}.webp?v=3" alt="" style="height:${size}px;width:auto;display:inline-block">` : "";
export const teamIcon = (id, size = 80) => size <= 64 ? teamBadge(id, size) : teamMascot(id, size);
// 圣诞树装饰
export const ORN_TYPES = [{ id: "ball", name: "彩球" }, { id: "star", name: "星星" }, { id: "bell", name: "铃铛" }, { id: "heart", name: "爱心" }];
export const ORN_COLORS = ["#F2C66D", "#E0455E", "#FFF4E2", "#3FAF7A", "#7DB4FF"];
export const ornSvg = (t, c, size = 40) => {
  const body = t === "star" ? `<path d="M50 8l11 27 29 2-22 19 7 29-25-16-25 16 7-29-22-19 29-2z" fill="${c}"/><path d="M50 8l11 27 29 2" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>`
    : t === "bell" ? `<path d="M50 18c-13 0-20 11-20 26v13l-8 10h56l-8-10V44c0-15-7-26-20-26z" fill="${c}"/><circle cx="50" cy="74" r="7" fill="${GD}"/><circle cx="50" cy="14" r="5" fill="${GD}"/>`
    : t === "heart" ? `<path d="M50 86S14 62 14 38c0-12 9-22 21-22 7 0 12 4 15 9 3-5 8-9 15-9 12 0 21 10 21 22 0 24-36 48-36 48z" fill="${c}"/><path d="M28 34c0-6 4-10 9-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`
    : `<rect x="42" y="6" width="16" height="12" rx="3" fill="${GD}"/><circle cx="50" cy="56" r="36" fill="${c}"/><path d="M28 46a24 24 0 0 1 22-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/><path d="M15 62q35 14 70 0" fill="none" stroke="${GD}" stroke-width="3" opacity=".8"/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
};
export const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967295; };
// 分组仪式：每支手机在开始后第几秒亮起（大屏和手机算出来一样）
export const revealDelay = pid => 600 + Math.floor(hash(pid + "sort") * 7000);
export const team = id => TEAMS.find(t => t.id === id) || null;
export const CAND_COLORS = ["#F2C66D", "#FF5A6E", "#FFF4E2"];
export const WISH_PRESETS = ["咖啡控", "健身", "香氛", "美食", "文具", "护肤", "电子小物", "居家", "茶", "书", "运动", "旅行"];

// 星光 = 报名 5 + 签到 5 + 今晚赚到的
export const starsOf = p => 5 + (p && p.in ? 5 : 0) + ((p && p.stars) || 0);

export const stateRef = () => F.doc(db, "xmas", EV);
export const playersCol = () => F.collection(db, "xmas", EV, "players");
export const playerRef = pid => F.doc(db, "xmas", EV, "players", pid);
export const shakeCol = () => F.collection(db, "xmas", EV, "shake");
export const shakeRef = pid => F.doc(db, "xmas", EV, "shake", pid);
export const voteCol = () => F.collection(db, "xmas", EV, "votes");
export const voteRef = pid => F.doc(db, "xmas", EV, "votes", pid);
export const privRef = name => F.doc(db, "xmas", EV, "private", name);

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const newId = (n = 22) => { const a = new Uint8Array(n); crypto.getRandomValues(a); const s = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; return Array.from(a, x => s[x % s.length]).join(""); };
export const sleep = ms => new Promise(r => setTimeout(r, ms));

// Owner gate for the screen and the host console (Austin / Carol Google login).
export function ownerGate(el, onReady) {
  getRedirectResult(auth).catch(() => {});
  let started = false;
  onAuthStateChanged(auth, u => {
    if (u && isRealOwner(u)) { if (!started) { started = true; el.innerHTML = ""; onReady(u); } return; }
    el.innerHTML = `<div class="gate"><img src="/iso-xmas/iso-logo.png" alt="ISO" class="logo"><span class="caps foil" style="font-size:14px">ISO</span><h1 class="foil">Christmas</h1><span class="caps" style="font-size:12px;color:var(--gold-hi)">Private Party · 控场</span>
      <p class="muted">${u ? "这个账号没有权限，请用 Austin 或 Carol 的 Google 账号登录" : "控场用，请先登录"}</p>
      <button class="btn" id="gLogin">用 Google 登录</button></div>`;
    el.querySelector("#gLogin").onclick = async () => {
      const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
      try { await signInWithPopup(auth, p); }
      catch (e) { if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") await signInWithRedirect(auth, p); }
    };
  });
}

// Warm bokeh lights + slowly falling golden sparkles (matches the poster).
export function startSnow(canvas, count = 70) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0;
  const size = () => { const r = devicePixelRatio || 1; W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * r; canvas.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0); };
  size(); addEventListener("resize", size);
  const bokeh = Array.from({ length: Math.round(count / 6) }, () => ({ x: Math.random(), y: Math.random(), r: 18 + Math.random() * 46, a: .05 + Math.random() * .12, d: Math.random() * 6.28, s: .0006 + Math.random() * .001 }));
  const dust = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() * 1.8, s: .1 + Math.random() * .35, d: Math.random() * 6.28, t: Math.random() * 6.28 }));
  const tick = () => {
    ctx.clearRect(0, 0, W, H);
    for (const b of bokeh) {
      if (!reduce) { b.d += b.s * 6; }
      const x = b.x * W + Math.sin(b.d) * 18, y = b.y * H + Math.cos(b.d) * 10;
      const g = ctx.createRadialGradient(x, y, 0, x, y, b.r);
      g.addColorStop(0, `rgba(255,205,135,${b.a})`); g.addColorStop(.7, `rgba(255,180,100,${b.a * .6})`); g.addColorStop(1, "rgba(255,170,90,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, b.r, 0, 6.283); ctx.fill();
    }
    for (const f of dust) {
      if (!reduce) { f.y += f.s / H * 1.4; f.d += .01; f.t += .05; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } }
      const x = f.x * W + Math.sin(f.d) * 10, y = f.y * H, tw = .45 + Math.sin(f.t) * .35;
      ctx.beginPath(); ctx.arc(x, y, f.r, 0, 6.283); ctx.fillStyle = `rgba(255,232,185,${tw})`; ctx.fill();
    }
    if (!reduce) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// 北极星抽奖：每个阶段的名单（Firestore 不能存「名单里放名单」，所以分开存）
export const poolAt = (d, stage) => [d?.all, d?.ten, d?.three, d?.win ? [d.win] : []][stage || 0] || [];

// Weighted pick of k names (more 星光 → more weight, everyone keeps a chance).
export function weightedPick(list, k, weightOf) {
  const pool = list.slice(), out = [];
  while (out.length < k && pool.length) {
    const total = pool.reduce((s, x) => s + weightOf(x), 0);
    let r = Math.random() * total, i = 0;
    for (; i < pool.length; i++) { r -= weightOf(pool[i]); if (r <= 0) break; }
    out.push(pool.splice(Math.min(i, pool.length - 1), 1)[0]);
  }
  return out;
}
