// 旧 iPhone（iOS 15 以下）和旧 Android 浏览器没有 roundRect：补上，避免整页画不出来
if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(typeof r === "number" ? r : (Array.isArray(r) ? r[0] : 0) || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); return this;
  };
}
// 星光小镇：小人的选项和画法（大屏、手机共用）
export const SKINS = ["#FFE3CF", "#F6CBA6", "#E2AC80", "#BC8159", "#8C5B3C"];
export const HAIRS = ["#2A1A12", "#5B3A22", "#A8713F", "#D9B36E", "#ECE6DC"];
export const OUTFITS = [
  { n: "圣诞红", c: "#C8102E" }, { n: "森林绿", c: "#1E6B3C" }, { n: "香槟金", c: "#D2A64C" },
  { n: "雪白", c: "#F2EDE6" }, { n: "午夜蓝", c: "#263474" }, { n: "酒红", c: "#6E1423" }];
export const HATS = [
  { k: "santa", n: "圣诞帽" }, { k: "beanie", n: "毛线帽" }, { k: "antlers", n: "鹿角" },
  { k: "crown", n: "皇冠" }, { k: "none", n: "不戴" }];
export const ACCS = [{ k: "scarf", n: "围巾" }, { k: "glasses", n: "眼镜" }, { k: "bell", n: "铃铛" }, { k: "none", n: "无" }];

// 每个人的 4 位见面码（由 uid 算出来，大屏和手机算法一样）
export function code4(uid) {
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let h = 2166136261;
  for (const ch of String(uid)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let s = ""; for (let i = 0; i < 4; i++) { s += A[h % A.length]; h = Math.floor(h / A.length) ^ (i * 7919); }
  return s;
}
export const randomAv =(name = "") => ({
  name, skin: rnd(SKINS.length), hair: rnd(HAIRS.length), outfit: rnd(OUTFITS.length),
  hat: rnd(HATS.length), acc: rnd(ACCS.length) });
const rnd = n => Math.floor(Math.random() * n);

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? 0 : 255, p = Math.abs(f);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return `rgb(${r},${g},${b})`;
};
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }

// (x, y) = 脚底；s = 大小（1 ≈ 64px 高）
export function drawAvatar(g, x, y, s, a, o = {}) {
  const t = o.t || 0, walk = !!o.walking, f = o.facing < 0 ? -1 : 1;
  const ph = t * 11;
  const bob = walk ? Math.abs(Math.sin(ph)) * 3 : Math.sin(t * 2.2) * 0.8;
  const skin = SKINS[a.skin] || SKINS[0], hair = HAIRS[a.hair] || HAIRS[0];
  const okHex = v => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);
  const coat = okHex(a.oc) ? a.oc : (OUTFITS[a.outfit] || OUTFITS[0]).c, legs = okHex(a.pc) ? a.pc : "#2B1418";
  const lumC = (h => { const n = parseInt(h.slice(1), 16); return .299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255); })(coat), light = lumC > 205;
  const hat = (HATS[a.hat] || HATS[4]).k, acc = (ACCS[a.acc] || ACCS[3]).k;
  g.save(); g.translate(x, y); g.scale(s, s);
  // 影子
  g.fillStyle = "rgba(40,0,10,.28)"; g.beginPath(); g.ellipse(0, 1, 17, 5, 0, 0, 7); g.fill();
  if (o.skiing) {
    g.strokeStyle = "#D4A94F"; g.lineWidth = 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 3); g.moveTo(-18, -4); g.lineTo(22, -1); g.stroke();
  }
  g.translate(0, -bob); g.scale(f, 1);
  // 腿
  const st = walk ? Math.sin(ph) * 4 : 0;
  g.fillStyle = legs;
  if (o.sit) { g.translate(0, 7); rr(g, -9, -10, 10, 6, 3); g.fill(); rr(g, 1, -10, 10, 6, 3); g.fill(); }
  else { rr(g, -8 + st, -11, 6, 11, 3); g.fill(); rr(g, 2 - st, -11, 6, 11, 3); g.fill(); }
  // 手
  const sw = walk ? Math.sin(ph) * 3 : 0;
  g.fillStyle = shade(coat, -0.18);
  g.beginPath(); g.ellipse(-14, -22 - sw, 4.5, 7, 0.25, 0, 7); g.fill();
  g.beginPath(); g.ellipse(14, -22 + sw, 4.5, 7, -0.25, 0, 7); g.fill();
  g.fillStyle = skin; g.beginPath(); g.arc(-15, -15 - sw, 3.2, 0, 7); g.arc(15, -15 + sw, 3.2, 0, 7); g.fill();
  // 外套
  const cg = g.createLinearGradient(-14, -32, 14, -8);
  cg.addColorStop(0, shade(coat, 0.18)); cg.addColorStop(1, shade(coat, -0.15));
  g.fillStyle = cg; g.beginPath();
  g.moveTo(-10, -33); g.quadraticCurveTo(0, -36, 10, -33); g.lineTo(15, -10); g.quadraticCurveTo(0, -6, -15, -10); g.closePath(); g.fill();
  g.fillStyle = light ? "#E7D9C3" : "#FFF8EE"; rr(g, -15.5, -12.5, 31, 5, 2.5); g.fill();
  g.fillStyle = "#E9C36A"; g.beginPath(); g.arc(0, -26, 1.6, 0, 7); g.arc(0, -20, 1.6, 0, 7); g.fill();
  // 配件（脖子）
  if (acc === "scarf") {
    g.fillStyle = light ? "#C8102E" : "#E9C36A"; rr(g, -11, -35, 22, 5, 2.5); g.fill();
    rr(g, 4, -33, 5, 11, 2); g.fill();
  } else if (acc === "bell") {
    g.fillStyle = "#E9C36A"; g.beginPath(); g.arc(0, -32, 3.4, 0, 7); g.fill();
    g.fillStyle = "#8A5A12"; g.beginPath(); g.arc(0, -31, 0.9, 0, 7); g.fill();
  }
  // 头
  g.fillStyle = skin; g.beginPath(); g.arc(0, -47, 15, 0, 7); g.fill();
  // 头发
  g.fillStyle = hair; g.beginPath(); g.arc(0, -48, 15.6, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(4, -50, -3, -47); g.quadraticCurveTo(-10, -45, -15.4, -46); g.fill();
  // 脸
  g.fillStyle = "#2B1418"; g.beginPath(); g.ellipse(-4.5 + 1.5, -45, 1.8, 2.4, 0, 0, 7); g.ellipse(5.5 + 1.5, -45, 1.8, 2.4, 0, 0, 7); g.fill();
  g.fillStyle = "rgba(255,120,120,.45)"; g.beginPath(); g.arc(-7, -40, 2.6, 0, 7); g.arc(10, -40, 2.6, 0, 7); g.fill();
  g.strokeStyle = "#7A3A2A"; g.lineWidth = 1.3; g.lineCap = "round"; g.beginPath(); g.arc(2, -40.5, 2.6, 0.25, Math.PI - 0.25); g.stroke();
  if (acc === "glasses") {
    g.strokeStyle = "#3A2418"; g.lineWidth = 1.4;
    g.beginPath(); g.arc(-3, -45, 4.3, 0, 7); g.moveTo(11.3, -45); g.arc(7, -45, 4.3, 0, 7); g.moveTo(1.3, -45); g.lineTo(2.7, -45); g.stroke();
  }
  // 帽子
  if (hat === "santa") {
    g.fillStyle = "#C8102E"; g.beginPath(); g.moveTo(-14, -56); g.quadraticCurveTo(-4, -82, 18, -74); g.quadraticCurveTo(8, -68, 14, -56); g.closePath(); g.fill();
    g.fillStyle = "#FFF8EE"; rr(g, -16, -60, 32, 7, 3.5); g.fill(); g.beginPath(); g.arc(19, -73, 4.2, 0, 7); g.fill();
  } else if (hat === "beanie") {
    const bc = light ? "#1E6B3C" : "#F2EDE6";
    g.fillStyle = bc; g.beginPath(); g.arc(0, -55, 14.5, Math.PI, 0); g.fill();
    g.fillStyle = shade(bc === "#F2EDE6" ? "#D8CFC2" : bc, -0.1); rr(g, -15.5, -58, 31, 6, 3); g.fill();
    g.fillStyle = "#C8102E"; g.beginPath(); g.arc(0, -70, 4.4, 0, 7); g.fill();
  } else if (hat === "antlers") {
    g.strokeStyle = "#7A4B26"; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath();
    for (const d of [-1, 1]) { g.moveTo(8 * d, -59); g.lineTo(14 * d, -74); g.moveTo(11 * d, -66); g.lineTo(18 * d, -68); g.moveTo(13 * d, -71); g.lineTo(9 * d, -78); }
    g.stroke(); g.fillStyle = "#E0353F"; g.beginPath(); g.arc(4, -41.5, 2.4, 0, 7); g.fill();
  } else if (hat === "crown") {
    g.fillStyle = "#E9C36A"; g.beginPath(); g.moveTo(-10, -58); g.lineTo(-11, -70); g.lineTo(-5, -63); g.lineTo(0, -72); g.lineTo(5, -63); g.lineTo(11, -70); g.lineTo(10, -58); g.closePath(); g.fill();
    g.fillStyle = "#C8102E"; g.beginPath(); g.arc(0, -63, 1.8, 0, 7); g.fill();
  }
  g.restore();
}
