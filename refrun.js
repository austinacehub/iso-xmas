// 在大屏（owner 登录）上跑裁判：盯着事件、玩家、状态，算好后写回。
import { F, db, EV, stateRef, playerRef, playersCol, privRef, liveRef } from "/iso-xmas/core.js?v=2";
import { compute, canon } from "/iso-xmas/ref.js?v=2";

const ms = v => (v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0));
const win = w => (w ? { openAt: ms(w.openAt), closeAt: ms(w.closeAt) || 0 } : null);

export function startReferee(onResult) {
  const R = { players: [], events: [], st: {}, quests: {}, skew: 0, lastG: {}, lastSt: "", ready: { p: 0, e: 0, s: 0, q: 0 }, t: 0, busy: false };
  const go = () => { if (R.t) return; R.t = setTimeout(() => { R.t = 0; run(); }, 700); }; // 合并：最多每 0.7 秒算一次
  F.onSnapshot(stateRef(), s => {
    R.st = s.exists() ? s.data({ serverTimestamps: "estimate" }) : {};
    R.ready.s = 1; go();
  });
  F.onSnapshot(playersCol(), s => { R.players = s.docs.map(d => ({ id: d.id, ...d.data() })); R.ready.p = 1; go(); });
  F.onSnapshot(F.collection(db, "xmas", EV, "ev"), s => {
    R.events = s.docs.map(d => { const x = d.data({ serverTimestamps: "estimate" }); return { id: d.id, ...x, at: ms(x.at) }; });
    R.ready.e = 1; go();
  });
  F.onSnapshot(privRef("quests"), s => { R.quests = s.exists() ? (s.data().q || {}) : {}; R.ready.q = 1; go(); }, () => { R.ready.q = 1; go(); });
  // 心跳 + 服务器时钟：写在 live/hb（手机不会一直读它，只有需要倒数时读一次）
  F.onSnapshot(liveRef("hb"), s => { const r = s.exists() && !s.metadata.hasPendingWrites ? ms(s.data().ref) : 0; if (r && r !== R.lastRef) { R.lastRef = r; R.skew = Date.now() - r; } }, () => {});
  const beat = () => F.setDoc(liveRef("hb"), { ref: F.serverTimestamp() }).catch(() => {});
  beat(); setInterval(beat, 30000);
  setInterval(() => { if (R.live) run(); }, 1000);

  async function run() {
    if (R.busy || !(R.ready.p && R.ready.e && R.ready.s && R.ready.q)) return;
    R.busy = true;
    try {
      const st = { tasks: win(R.st.tasks), shop: win(R.st.shop), cards: win(R.st.cards), grab: win(R.st.grab), gx: R.st.gx };
      const quests = JSON.parse(JSON.stringify(R.quests));
      const res = compute(R.players, R.events, st, quests, Date.now() - R.skew);
      R.live = res.live.length > 0;
      const jobs = [];
      if (Object.keys(res.newQ).length) jobs.push(F.setDoc(privRef("quests"), { q: quests }, { merge: false }));
      for (const p of R.players) {
        const g = res.out[p.id]; if (!g) continue;
        const c = canon(g);
        if (R.lastG[p.id] === undefined) R.lastG[p.id] = canon(p.g || null);
        if (R.lastG[p.id] !== c) { R.lastG[p.id] = c; jobs.push(F.updateDoc(playerRef(p.id), { g }).catch(() => { R.lastG[p.id] = ""; })); }
      }
      // 星光榜 / 动态 / 对战 → live/pub（只有大屏和控制台读）；名单 → live/dir（手机选人时才读一次）
      const pub = { feed: res.feed, duels: res.live, lb: res.lb }, cs = canon(pub), cd = canon(res.dir);
      if (cs !== R.lastSt) { R.lastSt = cs; jobs.push(F.setDoc(liveRef("pub"), pub)); }
      if (cd !== R.lastDir) { R.lastDir = cd; jobs.push(F.setDoc(liveRef("dir"), { dir: res.dir })); }
      await Promise.all(jobs);
      onResult && onResult(res);
    } catch (e) { console.warn("referee", e); }
    R.busy = false;
  }
  return R;
}
