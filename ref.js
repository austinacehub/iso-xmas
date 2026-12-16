// 星光裁判：从事件记录（ev 集合）重新算出每个人的星光、卡牌、对战。
// 纯函数：同样的玩家 + 事件 + 时间 → 同样的结果。大屏（owner）跑它，把结果写回每个人的 g 字段。
import { hash } from "/iso-xmas/core.js?v=2";

export const PTS = { reg: 5, in: 5, find: 5, net: 1, netX: 2, netCap: 30, bingo: 2, line: 5, tree: 3 };
export const DUEL_MS = 12000;
export const SEAL_MS = 180000;

export const CARDS = [
  { id: "drink", name: "喝酒卡", icon: "🍷", price: 10, kind: "atk", desc: "指定一个人喝一杯" },
  { id: "team", name: "连坐卡", icon: "⛓️", price: 25, kind: "atk", desc: "对方整队一起受罚" },
  { id: "jsn", name: "Just Say No", icon: "🛡️", price: 15, kind: "def", desc: "挡掉一张冲着你来的卡" },
  { id: "rev", name: "Reverse", icon: "🔁", price: 20, kind: "def", desc: "把卡弹回给出卡的人" },
  { id: "pass", name: "转移卡", icon: "👉", price: 15, kind: "def", desc: "把卡转给另一个人" },
  { id: "peek", name: "透视卡", icon: "👀", price: 10, kind: "util", desc: "偷看一个人手上有什么卡" },
  { id: "grab", name: "抢礼物卡", icon: "🎁", price: 30, kind: "gift", desc: "抢礼物环节：拿走对方的礼物（跟你的对换）" },
  { id: "swap", name: "盲换卡", icon: "🔀", price: 20, kind: "gift", desc: "抢礼物环节：跟随机一个人对换礼物" }
];
export const card = id => CARDS.find(c => c.id === id);
const cardSafe = id => card(id) || { id, name: "卡", icon: "🃏" };
const ATTACK = ["drink", "truth", "dare", "show", "team", "seal"], GIFTC = ["grab", "swap"];

export const BINGO = [
  "今年第一次来 ISO 活动的人", "跟你同一个月生日的人", "今年去过国外旅行的人", "会弹奏一种乐器的人", "家里有养宠物的人",
  "穿了红色衣服的人", "不是坐在你这桌的人", "今年考到新执照 / 新证书的人", "早上 6 点前起床的人", "会讲 3 种语言以上的人",
  "今年第一次见面的朋友", "穿了金色或棕色配件的人", "最近在追剧的人", "喜欢喝咖啡多过茶的人", "今年开过单的人", "跟你合照过的人"
];
export const TRUTHS = [
  "今年最感谢的一个人是谁？为什么？", "你最近一次哭是因为什么？", "进 ISO 之前你做什么工作？", "今年最尴尬的一件事？", "你暗中最佩服在场的哪一位？",
  "明年最想完成的一个目标？", "你手机里最后一张照片是什么？拿出来给大家看", "你最怕被问到的问题是什么？", "今年做过最冲动的决定？", "说出一个你从来没跟别人说过的小秘密"
];
export const DARES = [
  "用最夸张的语气对在场一个人说「圣诞快乐」", "模仿一位在场的 leader 讲话 10 秒", "跟左边的人跳 10 秒华尔兹", "用三个字形容今晚，大声喊出来",
  "跟出卡的人比一个爱心合照", "唱一句 Jingle Bells", "用一只脚站着讲完自我介绍", "去跟今晚还没说过话的人握手说「明年一起冲」"
];
export const GIFT_CATS = [
  ["A", "香氛蜡烛 / 扩香"], ["B", "保养护理（护手霜、身体乳）"], ["C", "居家小物（马克杯、毯子、香薰灯）"], ["D", "3C 小物（无线充、耳机、蓝牙音箱）"],
  ["E", "美食礼盒（咖啡、茶、巧克力）"], ["F", "文具手账 / 书"], ["G", "运动户外 / 健康"]
];

const AB = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const pubCode = pid => { let h = Math.floor(hash(pid + "pub") * 4294967295) >>> 0, s = ""; for (let i = 0; i < 4; i++) { s += AB[h % AB.length]; h = Math.floor(h / AB.length); } return s; };
const inWin = (w, at) => !!(w && w.openAt && at >= w.openAt && (!w.closeAt || at <= w.closeAt));
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const bingoOf = pid => BINGO.map((t, i) => [hash(pid + "bingo" + i), i]).sort((a, b) => a[0] - b[0]).slice(0, 9).map(x => x[1]);

// players: [{id,name,kind,in,facts,orn,bonus,stars,team}], events: [{id,by,t,...,at(ms)}], st: state doc (times in ms), quests: {pid:[tpid]}
export function compute(players, events, st, quests, now) {
  const P = {}, byCode = {}, newQ = {};
  const grp = p => p.kind === "guest" ? "g" : "m";
  for (const p of players) {
    const c = pubCode(p.id);
    const bonus = Object.values(p.bonus || {}).reduce((a, b) => a + (+b || 0), 0);
    P[p.id] = { p, code: c, earned: PTS.reg + (p.in ? PTS.in : 0) + (p.orn ? PTS.tree : 0) + bonus + (p.stars || 0), spent: 0, cards: {}, net: new Set(),
      cells: Array(9).fill(null), bUsed: new Set(), lines: 0, find: 0, seal: 0, log: [], gift: null, peek: null };
    if (!byCode[c]) byCode[c] = p.id;
  }
  const gx = (st.gx && st.gx.assign) || {};
  for (const [c, n] of Object.entries(gx)) if (byCode[c]) P[byCode[c]].gift = n;
  const feed = [], duels = {};
  const name = id => (P[id] ? P[id].p.name : "?");
  const say = (X, msg) => { X.log.push(msg); if (X.log.length > 4) X.log.shift(); };
  const push = (at, icon, text) => feed.push({ at, icon, text });
  const has = (X, c) => (X.cards[c] || 0) > 0;
  const take = (X, c) => { X.cards[c]--; if (!X.cards[c]) delete X.cards[c]; };
  const questOf = (pid, k) => {
    const list = (quests[pid] || []).slice();
    while (list.length <= k) {
      const cand = players.filter(q => q.id !== pid && q.in && (q.facts || []).length && !list.includes(q.id));
      if (!cand.length) break;
      cand.sort((a, b) => hash(pid + ":" + a.id + ":" + list.length) - hash(pid + ":" + b.id + ":" + list.length));
      list.push(cand[0].id); newQ[pid] = list;
    }
    quests[pid] = list; return list[k] || null;
  };
  const resolve = (d, at, ok) => {
    d.status = ok ? "hit" : "blocked"; d.end = at;
    const H = P[d.holder], Sd = P[d.sender], c = cardSafe(d.card), x2 = d.dbl ? " ×2" : "";
    if (!ok) { push(at, "🛡️", `${name(d.holder)} 挡下了 ${name(d.sender)} 的${c.name}`); say(H, `你挡下了 ${name(d.sender)} 的${c.name} 🛡️`); return; }
    const pick = (arr, s) => arr[Math.floor(hash(d.id + s) * arr.length)];
    if (d.card === "drink") push(at, "🍷", `${name(d.holder)} 喝一杯${x2}！（${name(d.sender)} 出的卡）`);
    if (d.card === "truth") push(at, "💬", `${name(d.holder)} 真心话${x2}：${pick(TRUTHS, "t")}`);
    if (d.card === "dare") push(at, "🎲", `${name(d.holder)} 大冒险${x2}：${pick(DARES, "d")}`);
    if (d.card === "show") push(at, "🎤", `${name(d.holder)} 表演 ${d.dbl ? 30 : 15} 秒！`);
    if (d.card === "team") push(at, "⛓️", `${name(d.holder)} 和整队${H.p.team ? "" : "（同桌）"}一起喝${x2}！`);
    if (d.card === "seal") { H.seal = at + SEAL_MS * (d.dbl ? 2 : 1); push(at, "🔒", `${name(d.holder)} 被封印 ${d.dbl ? 6 : 3} 分钟，不能出卡`); }
    if (GIFTC.includes(d.card)) {
      const a = Sd.gift, b = H.gift; Sd.gift = b; H.gift = a;
      push(at, d.card === "grab" ? "🎁" : "🔀", `${name(d.sender)} ${d.card === "grab" ? "抢走了" : "盲换了"} ${name(d.holder)} 的礼物${b ? ` #${b}` : ""}！`);
    }
    say(H, `${c.icon} ${c.name}生效了（${name(d.sender)}）`); say(Sd, `${c.icon} 你的${c.name}命中 ${name(d.holder)}！`);
  };
  const expire = t => { for (const d of Object.values(duels)) if (d.status === "pending" && d.exp < t) resolve(d, d.exp, true); };

  const evs = events.slice().sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
  for (const e of evs) {
    const X = P[e.by]; if (!X) continue;
    expire(e.at);
    if (e.t === "scan") {
      if (!inWin(st.tasks, e.at)) { say(X, "任务时间已经结束"); continue; }
      const yid = byCode[String(e.code || "").toUpperCase()], Y = P[yid];
      if (!Y || yid === e.by) { say(X, "找不到这个码，再扫一次"); continue; }
      if (!X.net.has(yid)) { X.net.add(yid); if (X.net.size <= PTS.netCap) X.earned += grp(X.p) !== grp(Y.p) ? PTS.netX : PTS.net; }
      if (e.k === "find") {
        const tgt = questOf(e.by, X.find);
        if (tgt === yid) { X.find++; X.earned += PTS.find; say(X, `找到了 ${Y.p.name}！+${PTS.find} ⭐`); push(e.at, "🔍", `${X.p.name} 找到了 ${Y.p.name}`); }
        else say(X, `${Y.p.name} 不是答案，再找找 🔍（认识新朋友也有星光）`);
      } else if (e.k === "bingo") {
        const cell = e.cell | 0;
        if (cell < 0 || cell > 8 || X.cells[cell]) { say(X, "这一格已经完成了"); continue; }
        if (X.bUsed.has(yid)) { say(X, `${Y.p.name} 已经填过另一格了，找别人吧`); continue; }
        X.cells[cell] = Y.p.name; X.bUsed.add(yid); X.earned += PTS.bingo;
        const nl = LINES.filter(L => L.every(i => X.cells[i])).length;
        if (nl > X.lines) { X.earned += PTS.line * (nl - X.lines); X.lines = nl; say(X, `Bingo 连线！+${PTS.line} ⭐`); push(e.at, "🎯", `${X.p.name} Bingo 连线！`); }
        else say(X, `${Y.p.name} 填进 Bingo +${PTS.bingo} ⭐`);
      } else say(X, `认识了 ${Y.p.name} ⭐`);
    } else if (e.t === "buy") {
      const c = card(e.card);
      if (!c || !inWin(st.shop, e.at)) { say(X, "商店还没开"); continue; }
      if (X.earned - X.spent < c.price) { say(X, `星光不够买${c.name}`); continue; }
      X.spent += c.price; X.cards[c.id] = (X.cards[c.id] || 0) + 1; say(X, `买到 ${c.icon} ${c.name}`);
    } else if (e.t === "use") {
      const c = card(e.card);
      if (!c || !has(X, c.id)) { say(X, "你没有这张卡"); continue; }
      const gw = GIFTC.includes(c.id);
      if (!inWin(gw ? st.grab : st.cards, e.at)) { say(X, gw ? "抢礼物环节还没开始" : "现在还不能出卡"); continue; }
      if (X.seal > e.at) { say(X, "你被封印了，暂时不能出卡 🔒"); continue; }
      let yid = byCode[String(e.code || "").toUpperCase()];
      if (c.id === "swap") {
        const cand = Object.keys(P).filter(id => id !== e.by && P[id].gift);
        yid = cand.sort((a, b) => hash(e.id + a) - hash(e.id + b))[0];
      }
      if (!yid || yid === e.by) { say(X, "选一个对象"); continue; }
      const Y = P[yid];
      if (c.id === "peek") { take(X, "peek"); X.peek = { n: Y.p.name, cards: { ...Y.cards }, at: e.at }; push(e.at, "👀", `${X.p.name} 偷看了 ${Y.p.name} 的手牌`); continue; }
      if (!ATTACK.includes(c.id) && !gw) { say(X, `${c.name}只能在被攻击时用`); continue; }
      if (gw && !Y.gift) { say(X, `${Y.p.name} 还没有礼物`); continue; }
      take(X, c.id);
      let dbl = false; if (e.dbl && ATTACK.includes(c.id) && has(X, "double")) { take(X, "double"); dbl = true; }
      duels[e.id] = { id: e.id, card: c.id, dbl, from: e.by, sender: e.by, holder: yid, exp: e.at + DUEL_MS, status: "pending", at: e.at };
      push(e.at, c.icon, `${X.p.name} 对 ${Y.p.name} 出了${c.name}${dbl ? " ×2" : ""}！`);
    } else if (e.t === "resp") {
      const d = duels[e.d];
      if (!d || d.status !== "pending" || d.holder !== e.by || e.at > d.exp) continue;
      if (e.card === "ok") { resolve(d, e.at, true); continue; }
      if (!has(X, e.card)) continue;
      if (X.seal > e.at) { say(X, "你被封印了，不能出卡 🔒"); continue; }
      if (e.card === "jsn") { take(X, "jsn"); resolve(d, e.at, false); }
      else if (e.card === "safe") { if (!GIFTC.includes(d.card)) continue; take(X, "safe"); resolve(d, e.at, false); }
      else if (e.card === "rev") { take(X, "rev"); push(e.at, "🔁", `${X.p.name} 把${cardSafe(d.card).name}弹回给 ${name(d.sender)}！`); [d.holder, d.sender] = [d.sender, e.by]; d.exp = e.at + DUEL_MS; }
      else if (e.card === "pass") {
        const wid = byCode[String(e.code || "").toUpperCase()];
        if (!wid || wid === e.by) continue;
        take(X, "pass"); push(e.at, "👉", `${X.p.name} 把${cardSafe(d.card).name}转给了 ${name(wid)}！`); d.sender = e.by; d.holder = wid; d.exp = e.at + DUEL_MS;
      }
    }
  }
  expire(now);

  const out = {}, live = [];
  for (const d of Object.values(duels)) if (d.status === "pending") live.push({ id: d.id, card: d.card, dbl: d.dbl, from: name(d.sender), to: name(d.holder), exp: d.exp });
  for (const [id, X] of Object.entries(P)) {
    const p = X.p, ti = p.in ? questOf(id, X.find) : null, T = ti && P[ti];
    const facts = T ? T.p.facts : null;
    const inbox = Object.values(duels).filter(d => d.status === "pending" && d.holder === id).sort((a, b) => a.exp - b.exp)[0];
    const outb = Object.values(duels).filter(d => d.status === "pending" && d.sender === id).map(d => ({ card: d.card, to: name(d.holder), exp: d.exp }));
    out[id] = {
      code: X.code, pts: X.earned - X.spent, earned: X.earned, cards: X.cards, net: X.net.size, find: X.find,
      quest: facts ? { fact: facts[Math.floor(hash(id + ti) * facts.length)], k: X.find } : null,
      bingo: { p: bingoOf(id), d: X.cells, lines: X.lines },
      log: X.log, gift: X.gift, peek: X.peek, seal: X.seal,
      inbox: inbox ? { d: inbox.id, card: inbox.card, dbl: inbox.dbl, from: name(inbox.sender), exp: inbox.exp } : null,
      out: outb
    };
  }
  const lb = Object.values(P).map(X => ({ n: X.p.name, e: X.earned })).sort((a, b) => b.e - a.e).slice(0, 10);
  const dir = Object.values(P).filter(X => X.p.in).map(X => ({ c: X.code, n: X.p.name })).sort((a, b) => a.n.localeCompare(b.n));
  return { out, feed: feed.slice(-12), live, lb, dir, newQ };
}

// canonical JSON so we only write when something really changed
export const canon = v => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => (o[key] = x[key], o), {}) : x);
