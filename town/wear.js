// 纪念品档口的虚拟配件：用 voucher 换，穿在数码小人身上
export const WEAR = [
  { id: "bighat", cat: "hat", name: "大圣诞帽", icon: "🎅" },
  { id: "antler", cat: "hat", name: "驯鹿发箍", icon: "🦌" },
  { id: "treehat", cat: "hat", name: "圣诞树帽", icon: "🎄" },
  { id: "gcrown", cat: "hat", name: "金皇冠", icon: "👑" },
  { id: "snowcrown", cat: "hat", name: "冰晶皇冠", icon: "❄️" },
  { id: "halo", cat: "hat", name: "天使光环", icon: "😇" },
  { id: "cane", cat: "hand", name: "拐杖糖", icon: "🍭" },
  { id: "giftbox", cat: "hand", name: "礼物盒", icon: "🎁" },
  { id: "cocoamug", cat: "hand", name: "热可可", icon: "☕" },
  { id: "smores", cat: "hand", name: "烤棉花糖", icon: "🍡" },
  { id: "starwand", cat: "hand", name: "星星魔法棒", icon: "🪄" },
  // 隐藏款：只能从神秘盲盒抽到（翅膀、宠物都只在这里）
  { id: "angel", cat: "wing", name: "大天使翅膀", icon: "👼", hidden: true, desc: "金边大翅膀，会拍动、会掉羽毛" },
  { id: "flydeer", cat: "pet", name: "飞天小驯鹿", icon: "🦌", hidden: true, desc: "在你头顶飞，红鼻子发光，拖着星尘" },
  { id: "penguin", cat: "pet", name: "圣诞小企鹅", icon: "🐧", hidden: true, desc: "戴圣诞帽、围围巾，摇摇摆摆跟着你" },
  { id: "aurora", cat: "aura", name: "极光星芒", icon: "🌌", hidden: true, desc: "全身极光，走到哪里都留下星星脚印" },
  { id: "icewing", cat: "wing", name: "冰晶翅膀", icon: "❄️", hidden: true, desc: "半透明冰蓝翅膀，一直飘雪花" },
  { id: "phoenix", cat: "wing", name: "凤凰火翼", icon: "🔥", hidden: true, desc: "红金色火焰翅膀，会冒火星" },
  { id: "cherub", cat: "pet", name: "飞天小天使", icon: "👼", hidden: true, desc: "戴光环的小天使在你身边飞" },
  { id: "comet", cat: "aura", name: "流星拖尾", icon: "☄️", hidden: true, desc: "走路时身后拖着一条金色流星尾巴" }
];
export const wearItem = id => WEAR.find(w => w.id === id);
export const CATS = { hat: "帽子", glow: "会发光的", hand: "拿在手上", wing: "翅膀", pet: "宠物跟班", aura: "全身光芒" };

const head = (y, s, sit) => y - (47 - (sit ? 7 : 0)) * s;

// 画在小人「后面」的：翅膀、星星的后半圈
const HID = new Set(["angel", "flydeer", "penguin", "aurora", "icewing", "phoenix", "cherub", "comet"]);
export function drawWearBack(g, x, y, s, w, t, f, sit) {
  if (Object.values(w || {}).some(id => HID.has(id))) { // 隐藏款主人：脚下一圈金色光环 + 环绕星星
    g.save(); g.globalCompositeOperation = "lighter";
    const pr = 1 + Math.sin(t * 3) * .08, gr = g.createRadialGradient(x, y, 2 * s, x, y, 34 * s * pr);
    gr.addColorStop(0, "rgba(255,226,122,.55)"); gr.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 34 * s * pr, 11 * s * pr, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(255,236,170,.8)"; g.lineWidth = 1.4 * s; g.beginPath(); g.ellipse(x, y, 24 * s, 7.5 * s, 0, 0, 7); g.stroke();
    for (let i = 0; i < 5; i++) { const a = t * 1.8 + i * 1.257; g.fillStyle = "rgba(255,246,200,.95)"; star(g, x + Math.cos(a) * 24 * s, y + Math.sin(a) * 7.5 * s, 2.2 * s); }
    g.restore();
  }
  if (w.aura === "comet") {
    const cy = y - (26 - (sit ? 7 : 0)) * s, gr = g.createRadialGradient(x, cy, 2 * s, x, cy, 36 * s);
    gr.addColorStop(0, "rgba(255,226,140,.6)"); gr.addColorStop(1, "rgba(255,200,90,0)"); g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.beginPath(); g.ellipse(x, cy, 40 * s, 56 * s, 0, 0, 7); g.fill(); g.restore();
    for (let i = 0; i < 6; i++) { const k = (t * 1.2 + i / 6) % 1; g.fillStyle = `rgba(255,236,160,${1 - k})`; star(g, x - f * (10 + k * 60) * s, cy - 10 * s + Math.sin(t * 4 + i) * 12 * s, (3.4 - k * 2) * s); }
  }
  if (w.aura === "aurora") {
    const cy = y - (30 - (sit ? 7 : 0)) * s;
    { const lp = g.createLinearGradient(0, y - 130 * s, 0, y); lp.addColorStop(0, "rgba(255,255,255,0)"); lp.addColorStop(1, `hsla(${(t * 50) % 360},100%,75%,.35)`);
      g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = lp; g.fillRect(x - 20 * s, y - 130 * s, 40 * s, 130 * s); g.restore(); } // 一道光柱
    g.save(); g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const hue = (t * 40 + i * 60) % 360, gr = g.createRadialGradient(x, cy, 4 * s, x, cy, (40 + i * 6) * s);
      gr.addColorStop(0, `hsla(${hue},90%,70%,.5)`); gr.addColorStop(1, `hsla(${hue},90%,60%,0)`);
      g.fillStyle = gr; g.beginPath(); g.ellipse(x + Math.sin(t * 1.5 + i) * 4 * s, cy, (34 + i * 5) * s, (52 + i * 4) * s, 0, 0, 7); g.fill();
    }
    g.restore();
  }
  const WP = { angel: { a: "#FFFFFF", b: "#FFF6DD", e: "rgba(201,146,46,.85)", gl: "rgba(255,225,140,.9)" },
    icewing: { a: "rgba(225,246,255,.82)", b: "rgba(170,225,255,.7)", e: "rgba(90,170,230,.9)", gl: "rgba(140,215,255,.95)" },
    phoenix: { a: "#FFC24A", b: "#F0532A", e: "rgba(160,20,10,.85)", gl: "rgba(255,120,40,.95)" } }[w.wing];
  if (WP) {
    const by = y - (30 - (sit ? 7 : 0)) * s, flap = Math.sin(t * (w.wing === "phoenix" ? 4.2 : 3.2)) * .2;
    { // 翅膀后面一团会呼吸的光
      const pr = 1 + Math.sin(t * 2.4) * .12, gr = g.createRadialGradient(x, by - 8 * s, 4 * s, x, by - 8 * s, 80 * s * pr);
      gr.addColorStop(0, WP.gl); gr.addColorStop(1, "rgba(255,255,255,0)"); g.save(); g.globalAlpha = .55; g.globalCompositeOperation = "lighter";
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, by - 8 * s, 82 * s * pr, 56 * s * pr, 0, 0, 7); g.fill(); g.restore();
    }
    g.save(); g.translate(x, by); g.scale(1.4, 1.4); g.translate(-x, -by); // 翅膀放大 1.4 倍
    for (const d of [-1, 1]) {
      g.save(); g.translate(x + d * 5 * s, by); g.rotate(d * (-.1 + flap)); g.scale(d, 1);
      g.shadowColor = WP.gl; g.shadowBlur = 10 * s;
      // 长飞羽：扇形展开 7 根
      for (let i = 6; i >= 0; i--) {
        const a = -.95 + i * .2, L = (58 - i * 3) * s, cx = Math.cos(a) * L * .5, cy = Math.sin(a) * L * .5;
        g.save(); g.translate(cx, cy); g.rotate(a);
        g.fillStyle = i % 2 ? WP.a : WP.b; g.beginPath(); g.ellipse(0, 0, L * .55, 5.2 * s, 0, 0, 7); g.fill();
        g.shadowBlur = 0; g.strokeStyle = WP.e; g.lineWidth = 1.1 * s; g.stroke();
        g.beginPath(); g.moveTo(-L * .45, 0); g.lineTo(L * .45, 0); g.strokeStyle = "rgba(201,146,46,.4)"; g.stroke();
        g.restore();
      }
      // 覆羽：靠身体的小羽毛
      for (let i = 0; i < 4; i++) {
        const a = -.7 + i * .3, cx = Math.cos(a) * 14 * s, cy = Math.sin(a) * 14 * s;
        g.save(); g.translate(cx, cy); g.rotate(a); g.shadowBlur = 0;
        g.fillStyle = WP.a; g.beginPath(); g.ellipse(0, 0, 12 * s, 6 * s, 0, 0, 7); g.fill();
        g.strokeStyle = WP.e; g.lineWidth = 1 * s; g.stroke(); g.restore();
      }
      g.restore();
    }
    g.restore();
    if (w.wing === "icewing") for (let i = 0; i < 10; i++) { const k = (t * .4 + i / 5) % 1; g.fillStyle = `rgba(235,250,255,${1 - k})`; star(g, x + Math.sin(t + i * 1.7) * 62 * s, by - 34 * s + k * 80 * s, (3.4 - k * 1.4) * s); }
    if (w.wing === "phoenix") for (let i = 0; i < 12; i++) { const k = (t * .9 + i / 12) % 1; g.fillStyle = `rgba(255,${150 + 80 * (1 - k) | 0},60,${1 - k})`; g.beginPath(); g.arc(x + Math.sin(t * 3 + i * 2.1) * 56 * s, by + 10 * s - k * 80 * s, (3.2 - k * 2) * s, 0, 7); g.fill(); }
    // 掉落的金色羽毛
    if (w.wing === "angel") for (let i = 0; i < 6; i++) { const k = (t * .5 + i / 3) % 1; g.fillStyle = `rgba(255,236,170,${1 - k})`; g.beginPath(); g.ellipse(x + Math.sin(t * 2 + i * 2) * 26 * s, by + k * 40 * s, 3 * s, 1.4 * s, Math.sin(t * 3 + i), 0, 7); g.fill(); }
  }
  if (w.glow === "wings") {
    const by = y - (28 - (sit ? 7 : 0)) * s, flap = Math.sin(t * 6) * .18;
    for (const d of [-1, 1]) {
      g.save(); g.translate(x + d * 8 * s, by); g.rotate(d * (.5 + flap)); g.scale(d, 1);
      const gr = g.createLinearGradient(0, 0, 26 * s, -10 * s); gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(1, "#FBE7B5");
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14 * s, -26 * s, 30 * s, -16 * s); g.quadraticCurveTo(22 * s, -6 * s, 26 * s, 2 * s); g.quadraticCurveTo(14 * s, 4 * s, 0, 4 * s); g.fill();
      g.strokeStyle = "rgba(210,166,76,.8)"; g.lineWidth = 1.2; g.stroke(); g.restore();
    }
  }
  if (w.glow === "orbit") orbit(g, x, y, s, t, sit, true);
}
// 画在小人「前面」的：帽子、光环、手上的东西
export function drawWearFront(g, x, y, s, w, t, f, sit, handBusy) {
  const hy = head(y, s, sit);
  if (w.aura === "aurora") for (let i = 0; i < 5; i++) {
    const k = (t * .6 + i / 5) % 1, hue = (t * 60 + i * 70) % 360;
    g.fillStyle = `hsla(${hue},100%,80%,${1 - k})`; star(g, x + Math.sin(i * 2.4 + t) * 22 * s, y - (4 + k * 70) * s, (2.6 - k * 1.4) * s);
  }
  if (w.glow === "rainbowhalo") {
    const yy = hy - 24 * s + Math.sin(t * 2.5) * 1.5 * s;
    g.save(); g.shadowColor = `hsla(${(t * 120) % 360},100%,70%,.95)`; g.shadowBlur = 14 * s; g.lineWidth = 3.4 * s;
    for (let i = 0; i < 6; i++) { g.strokeStyle = `hsl(${(t * 120 + i * 60) % 360},95%,65%)`; g.beginPath(); g.ellipse(x, yy, 13 * s, 4 * s, 0, i * Math.PI / 3, (i + 1) * Math.PI / 3 + .05); g.stroke(); }
    g.restore();
  }
  if (w.hat === "halo" || w.glow === "halo") {
    const yy = hy - 24 * s + Math.sin(t * 2.5) * 1.5 * s;
    g.save(); g.shadowColor = "rgba(255,220,120,.95)"; g.shadowBlur = 12 * s; g.strokeStyle = "#FFE27A"; g.lineWidth = 3 * s;
    g.beginPath(); g.ellipse(x, yy, 13 * s, 4 * s, 0, 0, 7); g.stroke(); g.restore();
  }
  if (w.glow === "orbit") orbit(g, x, y, s, t, sit, false);
  if (w.hat === "bighat") {
    g.fillStyle = "#C8102E"; g.beginPath(); g.moveTo(x - 17 * s, hy - 8 * s); g.quadraticCurveTo(x - 6 * s, hy - 48 * s, x + 26 * s * f, hy - 40 * s); g.quadraticCurveTo(x + 10 * s * f, hy - 26 * s, x + 17 * s, hy - 8 * s); g.closePath(); g.fill();
    g.fillStyle = "#FFF8EE"; g.beginPath(); g.roundRect(x - 19 * s, hy - 13 * s, 38 * s, 9 * s, 4.5 * s); g.fill(); g.beginPath(); g.arc(x + 27 * s * f, hy - 40 * s, 6 * s, 0, 7); g.fill();
  } else if (w.hat === "antler") {
    g.strokeStyle = "#7A4B26"; g.lineWidth = 3 * s; g.lineCap = "round"; g.beginPath();
    for (const d of [-1, 1]) { g.moveTo(x + 8 * d * s, hy - 12 * s); g.lineTo(x + 15 * d * s, hy - 30 * s); g.moveTo(x + 12 * d * s, hy - 21 * s); g.lineTo(x + 21 * d * s, hy - 24 * s); g.moveTo(x + 14 * d * s, hy - 27 * s); g.lineTo(x + 9 * d * s, hy - 35 * s); }
    g.stroke(); g.fillStyle = "#E9C36A"; for (const d of [-1, 1]) { g.beginPath(); g.arc(x + 21 * d * s, hy - 22 * s, 2.6 * s, 0, 7); g.fill(); }
  } else if (w.hat === "treehat") {
    for (let i = 0; i < 3; i++) { g.fillStyle = ["#1E5A34", "#236B3D", "#2C7A47"][i]; g.beginPath(); g.moveTo(x, hy - (44 - i * 9) * s); g.lineTo(x + (16 - i * 3) * s, hy - (10 + i * 9) * s); g.lineTo(x - (16 - i * 3) * s, hy - (10 + i * 9) * s); g.fill(); }
    g.fillStyle = "#FFE27A"; star(g, x, hy - 46 * s, 5 * s);
    for (const [dx, dy, c] of [[-6, -16, "#FF6B6B"], [5, -24, "#FFD27A"], [-2, -32, "#9BE7A8"]]) { g.fillStyle = c; g.beginPath(); g.arc(x + dx * s, hy + dy * s, 1.8 * s, 0, 7); g.fill(); }
  } else if (w.hat === "snowcrown") {
    g.save(); g.shadowColor = "rgba(160,220,255,.95)"; g.shadowBlur = 12 * s;
    const gr = g.createLinearGradient(0, hy - 34 * s, 0, hy - 10 * s); gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(1, "#8CCBFF");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - 14 * s, hy - 10 * s);
    for (let i = 0; i <= 6; i++) { const xx = x - 14 * s + i * 28 / 6 * s, top = i % 2 ? hy - 22 * s : hy - (i === 3 ? 38 : 31) * s; g.lineTo(xx, top); }
    g.lineTo(x + 14 * s, hy - 10 * s); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = "#FFFFFF"; g.lineWidth = 1.2 * s; g.beginPath();
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.moveTo(x + Math.cos(a) * 5 * s, hy - 20 * s + Math.sin(a) * 5 * s); g.lineTo(x - Math.cos(a) * 5 * s, hy - 20 * s - Math.sin(a) * 5 * s); }
    g.stroke();
    if ((t * 1.7) % 2 < .3) { g.fillStyle = "#FFFFFF"; star(g, x - 9 * s, hy - 30 * s, 2.6 * s); }
  } else if (w.hat === "gcrown") {
    const gr = g.createLinearGradient(0, hy - 30 * s, 0, hy - 10 * s); gr.addColorStop(0, "#FFF0B0"); gr.addColorStop(1, "#C9922E");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - 13 * s, hy - 10 * s); g.lineTo(x - 15 * s, hy - 28 * s); g.lineTo(x - 7 * s, hy - 19 * s); g.lineTo(x, hy - 31 * s); g.lineTo(x + 7 * s, hy - 19 * s); g.lineTo(x + 15 * s, hy - 28 * s); g.lineTo(x + 13 * s, hy - 10 * s); g.closePath(); g.fill();
    g.fillStyle = "#C8102E"; g.beginPath(); g.arc(x, hy - 16 * s, 2.4 * s, 0, 7); g.fill(); g.fillStyle = "#2E7AD9"; g.beginPath(); g.arc(x - 8 * s, hy - 15 * s, 1.8 * s, 0, 7); g.arc(x + 8 * s, hy - 15 * s, 1.8 * s, 0, 7); g.fill();
    if ((t * 1.3) % 3 < .25) { g.fillStyle = "rgba(255,255,255,.9)"; star(g, x + 10 * s, hy - 27 * s, 3 * s); }
  }
  if (handBusy) return;
  const hx = x + 16 * s * f, hy2 = y - (16 - (sit ? 7 : 0)) * s;
  if (w.hand === "cane") {
    g.lineCap = "round"; g.lineWidth = 3.5 * s;
    for (const [c, off] of [["#FFFFFF", 0], ["#D8394F", 1]]) { g.strokeStyle = c; g.setLineDash(off ? [3 * s, 3 * s] : []); g.beginPath(); g.moveTo(hx, hy2 + 4 * s); g.lineTo(hx, hy2 - 20 * s); g.arc(hx + 5 * s * f, hy2 - 20 * s, 5 * s, Math.PI, 0, f < 0); g.stroke(); }
    g.setLineDash([]);
  } else if (w.hand === "giftbox") {
    g.fillStyle = "#C8102E"; g.fillRect(hx - 8 * s, hy2 - 14 * s, 16 * s, 14 * s); g.fillStyle = "#E9C36A"; g.fillRect(hx - 1.5 * s, hy2 - 14 * s, 3 * s, 14 * s); g.fillRect(hx - 8 * s, hy2 - 8 * s, 16 * s, 3 * s);
    g.beginPath(); g.ellipse(hx - 3 * s, hy2 - 16 * s, 3.5 * s, 2.2 * s, -.5, 0, 7); g.ellipse(hx + 3 * s, hy2 - 16 * s, 3.5 * s, 2.2 * s, .5, 0, 7); g.fill();
  } else if (w.hand === "starwand") {
    g.strokeStyle = "#E9C36A"; g.lineWidth = 2.2 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(hx, hy2 + 2 * s); g.lineTo(hx + 8 * s * f, hy2 - 20 * s); g.stroke();
    g.save(); g.shadowColor = "rgba(255,230,120,1)"; g.shadowBlur = 14 * s; g.fillStyle = "#FFE27A"; star(g, hx + 9 * s * f, hy2 - 24 * s, 6.5 * s); g.restore();
    for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1, r = (8 + (t * 20 + i * 7) % 10) * s; g.fillStyle = `rgba(255,240,180,${.9 - ((t * 20 + i * 7) % 10) / 12})`; g.fillRect(hx + 9 * s * f + Math.cos(a) * r, hy2 - 24 * s + Math.sin(a) * r, 2 * s, 2 * s); }
  } else if (w.hand === "cocoamug") {
    g.fillStyle = "#C8102E"; g.beginPath(); g.roundRect(hx - 6 * s, hy2 - 14 * s, 12 * s, 13 * s, 2.5 * s); g.fill();
    g.fillStyle = "#FFF8EE"; g.fillRect(hx - 6 * s, hy2 - 9 * s, 12 * s, 3 * s);
    g.strokeStyle = "#C8102E"; g.lineWidth = 2 * s; g.beginPath(); g.arc(hx + 7 * s * f, hy2 - 8 * s, 3.4 * s, -1.4, 1.4, f < 0); g.stroke();
    g.fillStyle = "#6B3B22"; g.beginPath(); g.ellipse(hx, hy2 - 14 * s, 5.4 * s, 1.6 * s, 0, 0, 7); g.fill();
    steam(g, hx, hy2 - 16 * s, s, t, "rgba(255,255,255,");
  } else if (w.hand === "smores") {
    g.strokeStyle = "#8A5A2B"; g.lineWidth = 2 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(hx, hy2 + 3 * s); g.lineTo(hx + 10 * s * f, hy2 - 22 * s); g.stroke();
    const mx = hx + 10 * s * f, my = hy2 - 24 * s, gr = g.createLinearGradient(0, my - 6 * s, 0, my + 6 * s); gr.addColorStop(0, "#FFF4DE"); gr.addColorStop(.55, "#E9A94A"); gr.addColorStop(1, "#8A4A1E");
    g.fillStyle = gr; g.beginPath(); g.roundRect(mx - 5 * s, my - 6 * s, 10 * s, 12 * s, 4 * s); g.fill();
    steam(g, mx, my - 8 * s, s, t, "rgba(220,220,220,");
  } else if (w.hand === "lantern") {
    const fl = .75 + Math.sin(t * 9) * .12 + Math.sin(t * 23) * .06;
    g.save(); g.shadowColor = `rgba(255,190,90,${fl})`; g.shadowBlur = 16 * s;
    g.fillStyle = "#3A2418"; g.fillRect(hx - .8 * s, hy2 - 26 * s, 1.6 * s, 8 * s);
    g.fillStyle = `rgba(255,210,120,${fl})`; g.beginPath(); g.roundRect(hx - 6 * s, hy2 - 19 * s, 12 * s, 14 * s, 3 * s); g.fill(); g.restore();
    g.strokeStyle = "#7A4A18"; g.lineWidth = 1.4 * s; g.strokeRect(hx - 6 * s, hy2 - 19 * s, 12 * s, 14 * s);
  }
}
// 冒烟：3 条弯弯的烟，慢慢往上飘
function steam(g, x, y, s, t, col) {
  g.save(); g.lineCap = "round"; g.lineWidth = 1.8 * s;
  for (let i = 0; i < 3; i++) {
    const k = (t * .55 + i / 3) % 1; g.strokeStyle = col + (.75 * (1 - k)).toFixed(2) + ")";
    const bx = x + (i - 1) * 3.5 * s, by = y - k * 16 * s; g.beginPath(); g.moveTo(bx, by);
    g.bezierCurveTo(bx + 4 * s * Math.sin(t * 2 + i), by - 4 * s, bx - 4 * s * Math.sin(t * 2 + i), by - 8 * s, bx + 2 * s * Math.sin(t * 3 + i), by - 12 * s); g.stroke();
  }
  g.restore();
}
function orbit(g, x, y, s, t, sit, back) {
  const cy = y - (34 - (sit ? 7 : 0)) * s;
  for (let i = 0; i < 3; i++) {
    const a = t * 2.2 + i * 2.094, front = Math.sin(a) > 0; if (front === back) continue;
    g.fillStyle = ["#FFE27A", "#FFFFFF", "#FFC2D1"][i]; star(g, x + Math.cos(a) * 26 * s, cy + Math.sin(a) * 8 * s, 3.2 * s);
  }
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

// 宠物跟班（小驯鹿 / 小雪人），(x, y) = 脚底
export function drawPet(g, x, y, kind, t, f, moving) {
  if ((kind === "flydeer" || kind === "penguin" || kind === "cherub") && !drawPet.big) { // 隐藏款宠物放大 1.5 倍，更显眼
    const py = y - (kind === "penguin" ? 24 : 100), pr = 1 + Math.sin(t * 3) * .1, gl = g.createRadialGradient(x, py, 2, x, py, 46 * pr);
    gl.addColorStop(0, kind === "penguin" ? "rgba(170,220,255,.55)" : "rgba(255,226,140,.6)"); gl.addColorStop(1, "rgba(255,255,255,0)");
    g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gl; g.beginPath(); g.arc(x, py, 46 * pr, 0, 7); g.fill(); g.restore();
    for (let i = 0; i < 4; i++) { const a = t * 2.4 + i * 1.57; g.fillStyle = "rgba(255,246,210,.95)"; star(g, x + Math.cos(a) * 34, py + Math.sin(a) * 14, 2.4); }
    drawPet.big = true; g.save(); g.translate(x, y); g.scale(1.85, 1.85); drawPet(g, 0, 0, kind, t, f, moving); g.restore(); drawPet.big = false; return;
  }
  if (kind === "cherub") {
    const fy = y - 56 + Math.sin(t * 2.2) * 5, fl = Math.sin(t * 14) * .35;
    g.fillStyle = "rgba(40,0,10,.16)"; g.beginPath(); g.ellipse(x, y + 1, 7, 2.2, 0, 0, 7); g.fill();
    g.save(); g.translate(x, fy);
    for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.rotate(-.3 + fl); g.fillStyle = "#FFFFFF"; g.strokeStyle = "rgba(201,146,46,.8)"; g.lineWidth = .8;
      g.beginPath(); g.ellipse(9, -3, 8, 4.5, -.5, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(7, 2, 6, 3.4, -.2, 0, 7); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(-6, -1); g.quadraticCurveTo(0, -4, 6, -1); g.lineTo(7, 9); g.quadraticCurveTo(0, 12, -7, 9); g.closePath(); g.fill(); // 白袍
    g.strokeStyle = "rgba(201,146,46,.6)"; g.lineWidth = .8; g.stroke();
    g.fillStyle = "#FFD9B8"; g.beginPath(); g.arc(0, -8, 6, 0, 7); g.fill(); // 头
    g.fillStyle = "#E9B94A"; for (const [cx, cy] of [[-4, -12], [0, -14], [4, -12], [-5, -8], [5, -8]]) { g.beginPath(); g.arc(cx, cy, 2.4, 0, 7); g.fill(); } // 卷发
    g.fillStyle = "#3A1A14"; g.beginPath(); g.arc(-2 + f, -7.5, .9, 0, 7); g.arc(2 + f, -7.5, .9, 0, 7); g.fill();
    g.fillStyle = "rgba(255,120,120,.5)"; g.beginPath(); g.arc(-3.5 + f, -5.5, 1.3, 0, 7); g.arc(3.5 + f, -5.5, 1.3, 0, 7); g.fill();
    g.strokeStyle = "#FFD966"; g.lineWidth = 1.6; g.shadowColor = "rgba(255,220,120,.9)"; g.shadowBlur = 8; g.beginPath(); g.ellipse(0, -18 + Math.sin(t * 3) * .8, 6, 2, 0, 0, 7); g.stroke(); // 光环
    g.restore();
    for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; g.fillStyle = `rgba(255,240,190,${1 - k})`; star(g, x - f * (6 + k * 18), fy + 4 + k * 10, 1.8 - k); }
    return;
  }
  if (kind === "flydeer") {
    const fy = y - 58 + Math.sin(t * 2.6) * 6;
    g.fillStyle = "rgba(40,0,10,.18)"; g.beginPath(); g.ellipse(x, y + 1, 8, 2.4, 0, 0, 7); g.fill();
    for (let i = 1; i <= 8; i++) { const k = i / 8; g.fillStyle = `rgba(255,232,150,${.8 - k * .8})`; star(g, x - f * i * 7, fy - 8 + Math.sin(t * 6 - i) * 3, 2.6 - k * 1.6); }
    g.save(); g.translate(x, fy); g.rotate(Math.sin(t * 2.6) * .08 * f); g.shadowColor = "rgba(255,215,120,.9)"; g.shadowBlur = 12;
    drawPet(g, 0, 10, "petdeer", t, f, false); g.restore();
    g.save(); g.globalCompositeOperation = "lighter"; const nx = x + 15 * f, ny = fy - 7, gl = g.createRadialGradient(nx, ny, 0, nx, ny, 12);
    gl.addColorStop(0, `rgba(255,70,70,${.8 + Math.sin(t * 6) * .2})`); gl.addColorStop(1, "rgba(255,40,40,0)"); g.fillStyle = gl; g.fillRect(nx - 12, ny - 12, 24, 24); g.restore();
    return;
  }
  if (kind === "penguin") {
    const wd = moving ? Math.sin(t * 14) * .18 : Math.sin(t * 2) * .05;
    g.fillStyle = "rgba(40,0,10,.25)"; g.beginPath(); g.ellipse(x, y + 1, 10, 3, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.rotate(wd);
    g.fillStyle = "#F08A24"; g.beginPath(); g.ellipse(-4, -1, 4, 2, 0, 0, 7); g.ellipse(4, -1, 4, 2, 0, 0, 7); g.fill();
    g.fillStyle = "#1E2433"; g.beginPath(); g.ellipse(0, -14, 10, 14, 0, 0, 7); g.fill();
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(1.5 * f, -12, 6.5, 10, 0, 0, 7); g.fill();
    g.fillStyle = "#1E2433"; g.beginPath(); g.ellipse(-9 * f, -13, 3, 8, f * (.4 + (moving ? Math.sin(t * 14) * .3 : 0)), 0, 7); g.fill();
    g.fillStyle = "#2B1418"; g.beginPath(); g.arc(3 * f, -20, 1.4, 0, 7); g.fill();
    g.fillStyle = "#F7A531"; g.beginPath(); g.moveTo(6 * f, -19); g.lineTo(11 * f, -17.5); g.lineTo(6 * f, -16); g.fill();
    g.fillStyle = "#C8102E"; g.fillRect(-8, -9, 16, 3.2); g.fillRect(-6 * f - 2, -9, 4, 8); // 围巾
    g.beginPath(); g.moveTo(-8, -25); g.quadraticCurveTo(-2, -38, 9 * f, -33); g.lineTo(8, -25); g.closePath(); g.fill(); // 圣诞帽
    g.fillStyle = "#FFF8EE"; g.fillRect(-9, -27, 18, 3.6); g.beginPath(); g.arc(9 * f, -33, 2.6, 0, 7); g.fill();
    g.restore(); return;
  }
  const hop = moving ? Math.abs(Math.sin(t * 12)) * 3 : 0; y -= hop;
  g.fillStyle = "rgba(40,0,10,.25)"; g.beginPath(); g.ellipse(x, y + hop + 1, 10, 3, 0, 0, 7); g.fill();
  if (kind === "glowdeer") {
    g.save(); g.shadowColor = "rgba(255,215,120,1)"; g.shadowBlur = 16; drawPet(g, x, y + hop, "petdeer", t, f, moving); g.restore();
    for (let i = 0; i < 3; i++) { const a = t * 2.4 + i * 2.1; g.fillStyle = "rgba(255,236,170,.9)"; star(g, x + Math.cos(a) * 16, y - 16 + Math.sin(a) * 8, 2.4); }
    return;
  }
  if (kind === "petdeer") {
    g.fillStyle = "#8A5A34"; g.beginPath(); g.ellipse(x, y - 10, 11, 7, 0, 0, 7); g.fill();
    g.fillRect(x - 8, y - 6, 3, 6); g.fillRect(x + 5, y - 6, 3, 6);
    g.beginPath(); g.arc(x + 9 * f, y - 18, 6, 0, 7); g.fill();
    g.strokeStyle = "#5A3A1A"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 7 * f, y - 23); g.lineTo(x + 5 * f, y - 30); g.lineTo(x + 2 * f, y - 32); g.moveTo(x + 11 * f, y - 23); g.lineTo(x + 13 * f, y - 30); g.lineTo(x + 16 * f, y - 32); g.stroke();
    g.fillStyle = "#E0353F"; g.beginPath(); g.arc(x + 15 * f, y - 17, 2.2, 0, 7); g.fill();
    g.fillStyle = "#2B1418"; g.beginPath(); g.arc(x + 10 * f, y - 19, 1, 0, 7); g.fill();
  } else {
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(x, y - 7, 8, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 19, 6, 0, 7); g.fill();
    g.strokeStyle = "rgba(0,0,0,.08)"; g.lineWidth = 1; g.stroke();
    g.fillStyle = "#F08A24"; g.beginPath(); g.moveTo(x + 2 * f, y - 19); g.lineTo(x + 8 * f, y - 18); g.lineTo(x + 2 * f, y - 17); g.fill();
    g.fillStyle = "#2B1418"; g.fillRect(x - 5, y - 28, 10, 3); g.fillRect(x - 3, y - 34, 6, 6);
    g.fillStyle = "#C8102E"; g.fillRect(x - 6, y - 14, 12, 2.5);
  }
}
