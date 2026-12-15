import type { Item } from "./items";
import { reward, type Reward } from "./reward";

export const rods = [
  {
    name: "Бамбук",
    color: 0xf3aa54,
    pull: 9,
    stress: 10,
    window: 2100,
    info: "Мягкая подсечка · 2,1 с на реакцию",
  },
  {
    name: "Карбон",
    color: 0x5edee8,
    pull: 13,
    stress: 15,
    window: 1650,
    info: "Быстрая подмотка · 1,65 с на реакцию",
  },
  {
    name: "Титан",
    color: 0xcb97ff,
    pull: 18,
    stress: 22,
    window: 1350,
    info: "Мощная тяга · 1,35 с на реакцию",
  },
];
export const baits = [
  { name: "Червь", info: "Чаще клюют карась и окунь", delay: 1550 },
  { name: "Блесна", info: "Привлекает щуку, форель и судака", delay: 2050 },
  { name: "Жемчуг", info: "Больше шансов на фугу и NFT", delay: 2500 },
];
type Species = {
  name: string;
  color: number;
  mult: number;
  strength: number;
  weights: number[];
  kind?: "puffer" | "sock" | "can" | "gift";
};
export const fish: Species[] = [
  {
    name: "Карась",
    color: 0xf4ad42,
    mult: 1.2,
    strength: 1,
    weights: [24, 6, 5],
  },
  {
    name: "Форель",
    color: 0x60c8f9,
    mult: 1.6,
    strength: 1.3,
    weights: [7, 16, 5],
  },
  {
    name: "Золотой карп",
    color: 0xff6533,
    mult: 2.5,
    strength: 1.65,
    weights: [3, 4, 8],
  },
  {
    name: "Лунный осётр",
    color: 0xb596ff,
    mult: 4,
    strength: 2,
    weights: [1, 2, 5],
  },
  {
    name: "Окунь",
    color: 0x86b955,
    mult: 1.1,
    strength: 1.05,
    weights: [19, 9, 7],
  },
  {
    name: "Щука",
    color: 0x52b88d,
    mult: 1.85,
    strength: 1.45,
    weights: [4, 14, 5],
  },
  {
    name: "Судак",
    color: 0x96acda,
    mult: 1.45,
    strength: 1.2,
    weights: [5, 12, 4],
  },
  {
    name: "Лосось",
    color: 0xff8298,
    mult: 2.1,
    strength: 1.5,
    weights: [3, 6, 6],
  },
  {
    name: "Рыба-клоун",
    color: 0xff7f2b,
    mult: 1.35,
    strength: 1.1,
    weights: [8, 5, 9],
  },
  {
    name: "Фугу",
    color: 0xffcf35,
    mult: 3,
    strength: 1.8,
    weights: [2, 4, 12],
    kind: "puffer",
  },
  {
    name: "Старый носок",
    color: 0xe75366,
    mult: 0,
    strength: 0.62,
    weights: [10, 9, 14],
    kind: "sock",
  },
  {
    name: "Мятая банка",
    color: 0xb0bbc9,
    mult: 0,
    strength: 0.7,
    weights: [10, 9, 14],
    kind: "can",
  },
  {
    name: "NFT",
    color: 0x79deff,
    mult: 0,
    strength: 1.9,
    weights: [4, 4, 12],
    kind: "gift",
  },
];
export type Fight = { last: number; pressure: number; progress: number };
export type Cast = {
  start: number;
  bite: number;
  stake: number;
  species: number;
  prize: Reward;
  rod: number;
  bait: number;
  fight?: Fight;
};
export type LakeState = {
  cast?: Cast;
  outcome?: "caught" | "miss";
  ended?: number;
  reduce: boolean;
  rod: number;
};
export const key = "astra:fishing";
export const gearKey = key + ":gear";
export function makeCast(
  stake: number,
  rod: number,
  bait: number,
  items: Item[],
): Cast {
  const start = Date.now();
  const weights = fish.map(
    (f) =>
      f.weights[bait] *
      (f.kind === "gift"
        ? Math.min(1, (stake * 4) / (items[0]?.value || Infinity))
        : 1),
  );
  let roll = Math.random() * weights.reduce((sum, w) => sum + w, 0);
  const species = Math.max(
    0,
    weights.findIndex((w) => (roll -= w) < 0),
  );
  const f = fish[species];
  let prize: Reward;
  if (f.kind === "gift") {
    const from = items.filter(
      (item) => item.value <= Math.max(items[0].value * 1.25, stake * 6),
    );
    const gift = from[Math.floor(Math.random() * from.length)];
    prize = { gift, total: gift.value };
  } else prize = reward(items, stake * f.mult);
  return {
    start,
    rod,
    bait,
    stake,
    species,
    prize,
    bite: start + baits[bait].delay + Math.random() * 2200,
  };
}
export const deadline = (c: Cast) => c.bite + rods[c.rod].window;
// Derive tension from the last tap so a paused tab can't freeze a fight.
export function pressure(c: Cast, now: number) {
  if (!c.fight) return 0;
  return Math.max(
    0,
    c.fight.pressure -
      Math.max(0, now - c.fight.last) *
        0.001 *
        (18 + fish[c.species].strength * 5),
  );
}
export function tug(c: Cast, now: number): Fight {
  const tension = pressure(c, now),
    rod = rods[c.rod],
    strength = fish[c.species].strength;
  return {
    last: now,
    pressure: tension + rod.stress * (0.9 + strength * 0.09),
    progress: Math.min(
      100,
      (c.fight?.progress ?? 0) +
        (rod.pull / strength) * (tension < 18 ? 0.55 : 1),
    ),
  };
}
