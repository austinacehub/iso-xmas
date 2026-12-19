// 卡牌（跟主系统 ref.js 的 8 张一样）
export const CARDS = [
  { id: "drink", name: "喝酒卡", icon: "🍷", price: 10, desc: "指定一个人喝一杯" },
  { id: "team", name: "连坐卡", icon: "⛓️", price: 25, desc: "对方整队一起受罚" },
  { id: "jsn", name: "Just Say No", icon: "🛡️", price: 15, desc: "挡掉一张冲着你来的卡" },
  { id: "rev", name: "Reverse", icon: "🔁", price: 20, desc: "把卡弹回给出卡的人" },
  { id: "pass", name: "转移卡", icon: "👉", price: 15, desc: "把卡转给另一个人" },
  { id: "peek", name: "透视卡", icon: "👀", price: 10, desc: "偷看一个人手上有什么卡" },
  { id: "grab", name: "抢礼物卡", icon: "🎁", price: 30, desc: "抢礼物环节：拿走对方的礼物（跟你的对换）" },
  { id: "swap", name: "盲换卡", icon: "🔀", price: 20, desc: "抢礼物环节：跟随机一个人对换礼物" }
];
export const card = id => CARDS.find(c => c.id === id);
