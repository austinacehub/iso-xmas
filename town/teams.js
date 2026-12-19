// 6 支队伍（跟主系统 core.js 一样），公仔图和徽章图沿用 img/m-*、img/b-*
export const TEAMS = [
  { id: "deer", name: "驯鹿队", c: "#C9563C" },
  { id: "snow", name: "雪人队", c: "#5E9FE0" },
  { id: "ginger", name: "姜饼队", c: "#C8873A" },
  { id: "bell", name: "铃铛队", c: "#D9AE3E" },
  { id: "gift", name: "礼盒队", c: "#2E9D68" },
  { id: "cane", name: "拐杖糖队", c: "#D8394F" }
];
export const team = id => TEAMS.find(t => t.id === id);
export const mascot = id => `/iso-xmas/img/m-${id}.webp?v=3`;
export const badge = id => `/iso-xmas/img/b-${id}.webp?v=3`;
export const teamCap = realPlayers => Math.max(6, Math.ceil(realPlayers / 6) + 1);
