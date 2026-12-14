export const tiers = [
  "Обычный",
  "Редкий",
  "Эпический",
  "Легендарный",
  "Мифический",
];
export const colors = ["#6b7280", "#3b82f6", "#e34b9b", "#f59e0b", "#ef4444"];
export const items = [
  "Slate",
  "Quartz",
  "Mist",
  "Cobalt",
  "Tide",
  "Glacier",
  "Orbit",
  "Nebula",
  "Eclipse",
  "Solar",
  "Amber",
  "Crown",
  "Scarlet",
  "Inferno",
  "Nova",
].map((name, i) => ({
  name,
  value: [3, 6, 9, 14, 20, 30, 45, 65, 90, 140, 200, 310, 500, 850, 1500][i],
  tier: Math.floor(i / 3),
}));
export type Item = (typeof items)[number];
