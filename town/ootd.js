// OOTD 取色：从全身照里抓「上衣」和「下装」的主色（纯算法，不用 AI，不上传原图）
// 输入：RGBA 像素（已缩成小图，例如 90×120），宽、高
// 输出：{ top: "#rrggbb", bottom: "#rrggbb", ok: true/false }

const hex = (r, g, b) => "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// 照片边缘的颜色 = 背景（墙、地板）
function borderColors(px, w, h) {
  const out = [];
  const take = (x, y) => { const i = (y * w + x) * 4; out.push([px[i], px[i + 1], px[i + 2]]); };
  const s = Math.max(1, Math.floor(Math.min(w, h) / 30));
  for (let x = 0; x < w; x += s) { take(x, 0); take(x, 1); take(x, h - 1); }
  for (let y = 0; y < h; y += s) { take(0, y); take(1, y); take(w - 1, y); take(w - 2, y); }
  return out;
}
// 把背景色归成几组代表色
function clusters(cols, thr = 28) {
  const cs = [];
  for (const c of cols) {
    const f = cs.find(k => dist(k.c, c) < thr);
    if (f) { f.n++; f.c = f.c.map((v, i) => v + (c[i] - v) / f.n); } else cs.push({ c: [...c], n: 1 });
  }
  return cs.filter(k => k.n >= cols.length * 0.08).map(k => k.c);
}
// 在一个区域里找出现最多的颜色（排除像背景的、太接近皮肤的可选）
function dominant(px, w, h, x0, y0, x1, y1, bg) {
  const buckets = new Map(); let all = [0, 0, 0, 0];
  for (let y = Math.floor(y0 * h); y < Math.floor(y1 * h); y++) for (let x = Math.floor(x0 * w); x < Math.floor(x1 * w); x++) {
    const i = (y * w + x) * 4; if (px[i + 3] < 128) continue;
    const c = [px[i], px[i + 1], px[i + 2]];
    all[0] += c[0]; all[1] += c[1]; all[2] += c[2]; all[3]++;
    if (bg.some(b => dist(b, c) < 34)) continue;
    const k = (c[0] >> 5) * 64 + (c[1] >> 5) * 8 + (c[2] >> 5);
    let e = buckets.get(k); if (!e) buckets.set(k, e = [0, 0, 0, 0]);
    e[0] += c[0]; e[1] += c[1]; e[2] += c[2]; e[3]++;
  }
  let best = null; for (const e of buckets.values()) if (!best || e[3] > best[3]) best = e;
  const area = Math.max(1, all[3]);
  if (best && best[3] >= area * 0.03) return { c: [best[0] / best[3], best[1] / best[3], best[2] / best[3]], sure: best[3] >= area * 0.15 };
  if (all[3]) return { c: [all[0] / all[3], all[1] / all[3], all[2] / all[3]], sure: false };
  return null;
}
// 先找出人在哪里：不像背景的像素 → 取它们的范围（去掉头尾 4% 的杂点）
function personBox(px, w, h, bg) {
  const xs = [], ys = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; const c = [px[i], px[i + 1], px[i + 2]];
    if (!bg.some(b => dist(b, c) < 34)) { xs.push(x); ys.push(y); }
  }
  if (xs.length < w * h * 0.03) return null;
  xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
  const q = (a, p) => a[Math.floor((a.length - 1) * p)];
  const x0 = q(xs, .04), x1 = q(xs, .96), y0 = q(ys, .04), y1 = q(ys, .96);
  if (x1 - x0 < w * .12 || y1 - y0 < h * .25) return null;
  return { x0: x0 / w, x1: (x1 + 1) / w, y0: y0 / h, y1: (y1 + 1) / h };
}
export function pickColors(px, w, h) {
  const bg = clusters(borderColors(px, w, h));
  const b = personBox(px, w, h, bg) || { x0: 0, x1: 1, y0: 0, y1: 1 };
  const bx = (f) => b.x0 + (b.x1 - b.x0) * f, by = (f) => b.y0 + (b.y1 - b.y0) * f;
  const top = dominant(px, w, h, bx(.25), by(.24), bx(.75), by(.50), bg);
  const bot = dominant(px, w, h, bx(.28), by(.60), bx(.72), by(.86), bg);
  if (!top || !bot) return { top: "#C8102E", bottom: "#2B1418", ok: false };
  // 很暗的照片：按整张的亮度把颜色调亮一点（保留色相）
  // 看「最亮的 2%」：曝光不足的照片连最亮的地方都暗；红墙、黑背景这种照片最亮处还是亮的，不调
  const lum = []; for (let i = 0; i < px.length; i += 8) lum.push(.299 * px[i] + .587 * px[i + 1] + .114 * px[i + 2]);
  lum.sort((a, b) => a - b); const hi = lum[Math.floor(lum.length * .98)] || 255;
  const k = hi < 150 ? Math.min(2.6, 215 / Math.max(hi, 25)) : 1;
  const lift = c => c.map(v => v * k);
  return { top: hex(...lift(top.c)), bottom: hex(...lift(bot.c)), ok: top.sure && bot.sure };
}

// 浏览器：读一张照片 → 缩小 → 取色 + 做一张小缩图（相遇卡用）
export async function readOotd(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const w = 90, h = 120, c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true });
    const r = Math.max(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * r, dh = img.naturalHeight * r;
    x.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    const col = pickColors(x.getImageData(0, 0, w, h).data, w, h);
    const t = document.createElement("canvas"); t.width = 96; t.height = 128;
    const tx = t.getContext("2d"); const r2 = Math.max(96 / img.naturalWidth, 128 / img.naturalHeight);
    tx.drawImage(img, (96 - img.naturalWidth * r2) / 2, (128 - img.naturalHeight * r2) / 2, img.naturalWidth * r2, img.naturalHeight * r2);
    return { ...col, thumb: t.toDataURL("image/jpeg", 0.7) };
  } finally { URL.revokeObjectURL(url); }
}
