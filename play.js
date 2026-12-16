// 手机端：星光任务、我的星光码、扫码、商店、卡牌、被出卡时的弹窗
import { F, db, EV, esc, liveRef } from "/iso-xmas/core.js?v=2";
import { CARDS, card, BINGO, GIFT_CATS, pubCode, PTS } from "/iso-xmas/ref.js?v=2";

const ms = v => (v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0));
const open = w => !!(w && w.openAt && !w.closeAt);
let C = null; // { pid, getS, toast, render }
const G = () => (C.getS().p && C.getS().p.g) || null;
const ST = () => C.getS().st || {};
const serverNow = () => Date.now() - (C.skew || 0);

export function initPlay(ctx) {
  C = ctx;
  document.body.insertAdjacentHTML("beforeend", `
  <div id="ovl" class="ovl" hidden></div>
  <div id="inbox" class="inbox" hidden></div>`);
  setInterval(tickInbox, 250);
}
let lastRef = 0;
export function setSkew() {} // 旧接口：手机不再读服务器时钟（省额度），倒数用本机时间

async function post(t, extra) {
  try { await F.addDoc(F.collection(db, "xmas", EV, "ev"), { by: C.pid, t, ...extra, at: F.serverTimestamp() }); return true; }
  catch (e) { C.toast("没送出去，检查网络再试一次"); return false; }
}

// ---------- 首页的星光卡 ----------
export function starCard(p) {
  const g = p.g || {}, code = g.code || pubCode(C.pid);
  const pts = g.pts ?? (PTS.reg + (p.in ? PTS.in : 0));
  const seal = g.seal && g.seal > serverNow() ? Math.ceil((g.seal - serverNow()) / 60000) : 0;
  return `<div class="card starcard">
    <div class="sc-top"><div><div class="muted" style="font-size:14px">嗨，${esc(p.name)} ${p.in ? "· 已签到 ✓" : ""}</div>
      <div class="stars"><b class="foil" id="ptsN">${pts}</b><span class="muted">⭐ 星光</span></div>
      <div class="hint">今晚累计赚了 ${g.earned ?? pts} · 换礼物前可以在商店买卡</div></div>
      <button type="button" class="mycode" id="myCode" aria-label="我的星光码"><span class="caps">MY CODE</span><b>${code}</b></button></div>
    ${seal ? `<div class="sealed">🔒 你被封印了，还有约 ${seal} 分钟不能出卡</div>` : ""}
    ${g.gift ? `<div class="giftno">🎁 你的礼物是 <b class="foil">#${g.gift}</b></div>` : ""}
  </div>`;
}

// ---------- 任务 ----------
export function taskPanel(p) {
  const st = ST(), g = p.g || {};
  if (!open(st.tasks)) return "";
  const q = g.quest, b = g.bingo || { p: [], d: [] };
  return `<div class="card live tasks"><h3>✨ 星光任务 <small class="hint">交换礼物前结算</small></h3>
    <div class="tk"><div><b>🔍 找到这个人</b><span class="hint">+${PTS.find} ⭐ · 已找到 ${g.find || 0} 人</span></div>
      ${q ? `<p class="clue">「${esc(q.fact)}」</p><button type="button" class="btn sm" data-scan="find">找到了，扫他的码</button>`
        : `<p class="hint" style="margin:6px 0 0">${p.in ? "等更多人签到，马上给你线索…" : "签到之后就会出现线索"}</p>`}</div>
    <div class="tk"><div><b>🤝 认识新朋友</b><span class="hint">每认识 1 人 +${PTS.net} · member 认识 guest（或反过来）+${PTS.netX}</span></div>
      <div class="row" style="justify-content:space-between;align-items:center;margin-top:8px"><span>已认识 <b class="foil" style="font-size:22px">${g.net || 0}</b> 人</span><button type="button" class="btn ghost sm" data-scan="net">扫新朋友</button></div></div>
    <div class="tk"><div><b>🎄 挂装饰上圣诞树</b><span class="hint">+${PTS.tree} ⭐ ${p.orn ? "· 已完成 ✓" : ""}</span></div></div>
    <div class="tk"><div><b>📸 Dress code / 发 IG</b><span class="hint">穿红白棕、发 IG tag ISO，给委员会看，他们扫你的码加星光</span></div></div>
    ${g.log && g.log.length ? `<p class="lastlog">${esc(g.log[g.log.length - 1])}</p>` : ""}
  </div>`;
}

// ---------- 商店 + 我的卡 ----------
export function shopPanel(p) {
  const st = ST(), g = p.g || {}, pts = g.pts ?? 0;
  const parts = [];
  if (open(st.shop)) parts.push(`<div class="card live shop"><h3>🛍️ 卡牌商店 <small class="hint">你有 ${pts} ⭐</small></h3>
    <div class="shopgrid">${CARDS.map(c => `<button type="button" class="cardbtn k-${c.kind}" data-buy="${c.id}" ${pts < c.price ? "disabled" : ""}>
      <span class="ci">${c.icon}</span><b>${c.name}</b><span class="cd">${c.desc}</span><span class="cp">${c.price} ⭐</span></button>`).join("")}</div>
    <p class="hint" style="margin:10px 0 0">买了之后在「我的卡」用。防守卡（JSN、Reverse、转移）会在别人对你出卡时自动出现。</p></div>`);
  const mine = Object.entries(g.cards || {}).filter(([, n]) => n > 0);
  const canUse = open(st.cards), canGift = open(st.grab);
  if (mine.length || g.peek || (g.out && g.out.length)) parts.push(`<div class="card live mycards"><h3>🃏 我的卡</h3>
    <div class="mine">${mine.map(([id, n]) => { const c = card(id); if (!c) return "";
      const usable = (["atk", "util"].includes(c.kind) && canUse) || (c.kind === "gift" && canGift);
      return `<div class="mc k-${c.kind}"><span class="ci">${c.icon}</span><div><b>${c.name} ×${n}</b><span class="cd">${c.desc}</span></div>
        ${usable ? `<button type="button" class="btn sm" data-use="${id}">出卡</button>` : `<span class="hint" style="font-size:12px">${c.kind === "def" || c.kind === "mod" ? "被攻击时用" : c.kind === "gift" ? "抢礼物时用" : "等主持人开放"}</span>`}</div>`; }).join("")}</div>
    ${(g.out || []).map(o => `<p class="hint" style="margin:8px 0 0">⏳ 等 ${esc(o.to)} 回应你的${card(o.card)?.name || ""}…</p>`).join("")}
    ${g.peek ? `<p class="peek">👀 你偷看了 ${esc(g.peek.n)}：${Object.entries(g.peek.cards || {}).map(([id, n]) => `${card(id)?.icon || ""}${card(id)?.name || id}×${n}`).join("、") || "什么卡都没有"}</p>` : ""}
  </div>`);
  return parts.join("");
}

export function bindPlay() {
  const mc = document.getElementById("myCode"); if (mc) mc.onclick = showMyCode;
  document.querySelectorAll("[data-scan]").forEach(b => b.onclick = () => openScanner(b.dataset.scan, +(b.dataset.cell || 0)));
  document.querySelectorAll("[data-buy]").forEach(b => b.onclick = async () => {
    const c = card(b.dataset.buy); if (!c) return;
    b.disabled = true; if (await post("buy", { card: c.id })) C.toast(`买 ${c.name}…`); setTimeout(() => { b.disabled = false; }, 1200);
  });
  document.querySelectorAll("[data-use]").forEach(b => b.onclick = () => useCard(b.dataset.use));
}

// ---------- overlays ----------
const $o = () => document.getElementById("ovl");
function closeOvl() { stopCam(); const o = $o(); o.hidden = true; o.innerHTML = ""; document.body.classList.remove("noscroll"); }
function showOvl(html) { const o = $o(); o.innerHTML = `<div class="ovl-in">${html}</div>`; o.hidden = false; document.body.classList.add("noscroll"); const x = o.querySelector("[data-close]"); if (x) x.onclick = closeOvl; }

function showMyCode() {
  const g = G() || {}, code = g.code || pubCode(C.pid);
  let img = "";
  try { const q = qrcode(0, "M"); q.addData("ISOXMAS:" + code); q.make(); img = q.createDataURL(8, 2); } catch (e) {}
  showOvl(`<h3 class="serif" style="margin:0;color:var(--gold-hi)">我的星光码</h3><p class="hint" style="margin:4px 0 14px">让朋友扫这个码，你们都会拿到星光</p>
    <div class="bigqr">${img ? `<img src="${img}" alt="QR">` : ""}</div><div class="bigcode">${code}</div>
    <button type="button" class="btn ghost" data-close>关闭</button>`);
  try { navigator.wakeLock && navigator.wakeLock.request("screen"); } catch (e) {}
}

// scanner: camera + jsQR, with a manual-code fallback
let cam = null, raf = 0;
function stopCam() { cancelAnimationFrame(raf); if (cam) { cam.getTracks().forEach(t => t.stop()); cam = null; } }
async function loadJsQR() {
  if (window.jsQR) return;
  await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/iso-xmas/vendor/jsQR.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
}
// onCode(code) for picking targets; otherwise posts a scan event
function openScanner(k, cell, onCode, title) {
  const label = title || { find: "扫你找到的那个人", bingo: "扫符合这一格的人", net: "扫新朋友的码", stamp: "扫码" }[k] || "扫码";
  showOvl(`<h3 class="serif" style="margin:0 0 10px;color:var(--gold-hi)">${label}</h3>
    <div class="camwrap"><video id="camV" playsinline muted></video><div class="camframe"></div><p id="camMsg" class="hint">正在打开相机…</p></div>
    <div class="row" style="gap:8px;margin-top:12px"><input class="in" id="codeIn" maxlength="4" placeholder="或输入对方的 4 位码" autocapitalize="characters" style="flex:1;min-width:0;text-transform:uppercase;letter-spacing:.2em"><button type="button" class="btn sm" id="codeGo">确定</button></div>
    <button type="button" class="btn ghost" data-close style="margin-top:12px">取消</button>`);
  let done = false;
  const finish = async code => {
    if (done) return; code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(-4);
    if (code.length !== 4) return C.toast("码是 4 个字");
    const mine = (G() || {}).code || pubCode(C.pid);
    if (code === mine) return C.toast("这是你自己的码哦");
    done = true; try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
    closeOvl();
    if (onCode) return onCode(code);
    if (await post("scan", { k, code, cell })) C.toast("扫到了！星光计算中…");
  };
  document.getElementById("codeGo").onclick = () => finish(document.getElementById("codeIn").value);
  (async () => {
    try {
      await loadJsQR();
      cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      const v = document.getElementById("camV"); if (!v) { stopCam(); return; }
      v.srcObject = cam; await v.play();
      document.getElementById("camMsg").textContent = "对准朋友手机上的 QR";
      const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
      let last = 0;
      const loop = t => {
        if (!cam || done) return; raf = requestAnimationFrame(loop);
        if (t - last < 180 || !v.videoWidth) return; last = t;
        const w = 480, h = Math.round(v.videoHeight * w / v.videoWidth); cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h);
        const r = window.jsQR(cx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" });
        if (r && /ISOXMAS:([A-Z0-9]{4})/.test(r.data)) finish(r.data.match(/ISOXMAS:([A-Z0-9]{4})/)[1]);
      };
      raf = requestAnimationFrame(loop);
    } catch (e) { const m = document.getElementById("camMsg"); if (m) m.textContent = "打不开相机。请输入对方星光码下面的 4 个字"; }
  })();
}

// pick a target: list of checked-in names (from the referee's directory) or scan
let dirCache = null, dirAt = 0;
async function pickTarget(title, cb, exclude = []) {
  if (!dirCache || Date.now() - dirAt > 60000) { try { const s = await F.getDoc(liveRef("dir")); dirCache = s.exists() ? s.data().dir || [] : []; dirAt = Date.now(); } catch (e) { dirCache = dirCache || []; } }
  const dir = dirCache.filter(x => !exclude.includes(x.c));
  const mine = (G() || {}).code;
  showOvl(`<h3 class="serif" style="margin:0 0 10px;color:var(--gold-hi)">${title}</h3>
    <input class="in" id="pkQ" placeholder="搜名字" style="margin-bottom:10px">
    <div class="pklist" id="pkL">${dir.filter(x => x.c !== mine).map(x => `<button type="button" data-pk="${x.c}">${esc(x.n)}</button>`).join("")}</div>
    <div class="row" style="gap:8px;margin-top:12px"><button type="button" class="btn ghost sm" id="pkScan">扫他的码</button><button type="button" class="btn ghost sm" data-close>取消</button></div>`);
  const L = document.getElementById("pkL");
  document.getElementById("pkQ").oninput = e => { const q = e.target.value.trim().toLowerCase(); L.querySelectorAll("button").forEach(b => b.hidden = q && !b.textContent.toLowerCase().includes(q)); };
  L.querySelectorAll("[data-pk]").forEach(b => b.onclick = () => { closeOvl(); cb(b.dataset.pk, b.textContent); });
  document.getElementById("pkScan").onclick = () => openScanner("pick", 0, code => cb(code, code), title);
}

function useCard(id) {
  const c = card(id), g = G() || {};
  if (!c) return;
  if (id === "swap") return confirmUse(c, null, "随机一个人");
  pickTarget(`${c.icon} ${c.name} · 对谁出？`, (code, nm) => confirmUse(c, code, nm));
}
function confirmUse(c, code, nm) {
  const g = G() || {}, canDbl = ["drink", "truth", "dare", "show", "team", "seal"].includes(c.id) && (g.cards || {}).double > 0;
  showOvl(`<div style="font-size:64px">${c.icon}</div><h3 class="serif" style="margin:6px 0;color:var(--gold-hi)">${c.name} → ${esc(nm)}</h3>
    <p class="hint" style="margin:0 0 14px">${c.desc}。对方有 12 秒可以挡、弹回或转移。</p>
    ${canDbl ? `<label class="dbl"><input type="checkbox" id="useDbl"> 加上双倍卡 ✖️2</label>` : ""}
    <button type="button" class="btn" id="useGo">出卡！</button><button type="button" class="btn ghost" data-close style="margin-top:10px">取消</button>`);
  document.getElementById("useGo").onclick = async () => {
    const dbl = !!document.getElementById("useDbl")?.checked;
    closeOvl(); if (await post("use", { card: c.id, code: code || "", dbl })) C.toast(`${c.icon} 出卡了！看大屏`);
  };
}

// ---------- 被出卡：全屏弹窗 + 倒数 ----------
let shownD = null; const dl = {};
function tickInbox() {
  const el = document.getElementById("inbox"); if (!el || !C) return;
  const g = G(), ib = g && g.inbox;
  const key = ib ? ib.d + ":" + ib.exp : null;
  if (key && !dl[key]) dl[key] = Date.now() + 10500; // 裁判写过来约 1–1.5 秒，所以本机从 10.5 秒开始倒数
  if (!ib || Date.now() > dl[key] + 1500) { if (!el.hidden) { el.hidden = true; el.innerHTML = ""; shownD = null; } return; }
  const left = Math.max(0, Math.ceil((dl[key] - Date.now()) / 1000));
  if (shownD !== ib.d + ":" + ib.exp) {
    shownD = ib.d + ":" + ib.exp;
    const c = card(ib.card) || {}, mine = g.cards || {}, gift = ["grab", "swap"].includes(ib.card);
    const opts = [["jsn", "🛡️ Just Say No"], ["rev", "🔁 Reverse 弹回去"], ["pass", "👉 转移给别人"]].concat(gift ? [["safe", "🔐 保险箱"]] : []).filter(([k]) => mine[k] > 0);
    el.innerHTML = `<div class="ib-in"><div class="ib-ic">${c.icon || "🃏"}</div><div class="ib-t"><b>${esc(ib.from)}</b> 对你出了</div>
      <div class="ib-c">${c.name || ""}${ib.dbl ? " ×2" : ""}</div><div class="ib-n" id="ibN">${left}</div>
      <div class="ib-o">${opts.map(([k, t]) => `<button type="button" class="btn" data-resp="${k}">${t}</button>`).join("")}
      <button type="button" class="btn ghost" data-resp="ok">${opts.length ? "认了，接受惩罚" : "没有防守卡，接受惩罚"}</button></div></div>`;
    el.hidden = false;
    try { navigator.vibrate && navigator.vibrate([200, 80, 200, 80, 300]); } catch (e) {}
    el.querySelectorAll("[data-resp]").forEach(b => b.onclick = () => respond(ib, b.dataset.resp));
  } else { const n = document.getElementById("ibN"); if (n) n.textContent = left; }
}
async function respond(ib, k) {
  const el = document.getElementById("inbox");
  if (k === "pass") { el.hidden = true; return pickTarget("👉 转给谁？", async code => { await post("resp", { d: ib.d, card: "pass", code }); }); }
  el.querySelectorAll("button").forEach(b => b.disabled = true);
  await post("resp", { d: ib.d, card: k });
}

export { GIFT_CATS, openScanner };
