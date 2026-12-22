// 卡牌商店（22 Dec Austin 定）：喝酒卡、JSN 可以买很多张；其他每种限 1 张
export const CARDS = [
  { id: "drink", name: "喝酒卡", icon: "🍷", price: 10, max: 99, desc: "指定一个人喝一杯（可以买很多张）" },
  { id: "jsn", name: "Just Say No", icon: "🛡️", price: 15, max: 99, desc: "挡掉一张冲着你来的卡（可以买很多张）" },
  { id: "rev", name: "Reverse", icon: "🔁", price: 20, max: 1, desc: "把卡弹回给出卡的人（限 1 张）" },
  { id: "grab", name: "抢礼物卡", icon: "🎁", price: 30, max: 1, desc: "抢礼物环节：拿走对方的礼物，跟你的对换（限 1 张）" },
  { id: "swap", name: "盲换卡", icon: "🔀", price: 25, max: 1, desc: "抢礼物环节：跟随机一个人对换礼物（限 1 张）" }
];
export const card = id => CARDS.find(c => c.id === id);
