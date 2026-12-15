import { useMarket, Item } from "./items";
import { useMemo } from "react";
export const sections = [
  ["Мелочь", "На сдачу", "Мелочевка", "Жвачка по рублю"],
  ["GTA VI", "VICE CITY", "Гта Онлайн", "Гта 5", "Джэйсон", "Люсия", "6 звезд"],
  ["Осень", "Листопад", "Тыквенный переполох", "Грибной лес"],
  ["Зима", "Полярный лёд", "Снеговик", "Под ёлкой"],
  ["Старт", "Облако", "Астрокот", "Сюрприз", "Иней"],
  ["Фантазия", "Полночь", "Фантом", "Лунный заяц", "Медвежонок"],
  ["Премиум", "Корона", "Валькирия", "Дракон", "Сверхновая"],
  ["Telegram", "Самолётик", "Звёзды", "TON", "Сердце канала"],
];
const themes = [
  "Money Pot|Star Notepad",
  "Clover Pin|Lucky Locket",
  "Lol Pop|Hypno Lollipop",
  "Vice Cream|Pool Float|Surge Board",
  "Tama Gadget|Input Key",
  "Low Rider|Swiss Watch",
  "Bow Tie|Top Hat",
  "Eternal Rose|Perfume Bottle",
  "Victory Medal|Hanging Star",
  "Spiced Wine|Spring Basket",
  "Mad Pumpkin|Witch Hat|Flying Broom",
  "Spy Agaric|Hex Pot",
  "Snow Mittens|Snow Globe",
  "Santa Hat|Jingle Bells",
  "Winter Wreath|Xmas Stocking|Sleigh Bell",
  "Sky Stilettos|Rare Bird",
  "Neko Helmet|Scared Cat",
  "Jack-in-the-Box|B-Day Candle",
  "Snow Globe|Ice Cream",
  "Moon Pendant|Eternal Candle",
  "Myth Mask|Crystal Ball",
  "Jelly Bunny|Bunny Muffin",
  "Toy Bear|Bling Binky",
  "Diamond Ring|Signet Ring",
  "Heroic Helmet|Light Sword",
  "Pet Snake|Lunar Snake",
  "Astral Shard|Stellar Rocket",
  "Durov's Cap|Durov's Glasses",
  "Hanging Star|Star Notepad",
  "Ion Gem|Gem Signet",
  "Trapped Heart|Heart Locket|Love Potion",
];
function gifts(items: Item[], i: number, start: number, count: number) {
  const pool = new Set<Item>(items.slice(start, start + Math.ceil(count / 2)));
  const matches = themes[i].split("|");
  for (const item of items) if (matches.includes(item.name)) pool.add(item);
  // Walk through different price bands without repeating adjacent collections.
  for (let k = 0; k < items.length && pool.size < count; k++)
    pool.add(items[(start + i * 7 + k * 17) % items.length]);
  for (const x of items) {
    if (pool.size >= count) break;
    pool.add(x);
  }
  return [...pool].sort((a, b) => a.value - b.value);
}
export type Box = {
  name: string;
  index: number;
  group: string;
  price: number;
  pool: Item[];
  odds: number[];
};
export function useCases() {
  const items = useMarket((s) => s.items);
  return useMemo(() => {
    let index = 0;
    return sections.flatMap(([group, ...names]) =>
      names.map((name): Box => {
        const i = index++;
        if (i < 3) {
          const price = [5, 15, 1][i],
            cash = [0.2, 0.6, 1, 2, 5].map((f, k) => ({
              name: "Баланс",
              cash: true,
              tier: k,
              value: Math.round(price * f * 100) / 100,
            }));
          const extra = gifts(items.slice(0, 40), i, i * 3, 8);
          const nftChance = [0.15, 0.55, 0.03][i];
          return {
            name,
            index: i,
            group,
            price,
            pool: [...cash, ...extra],
            odds: [
              34 - nftChance,
              33,
              23,
              9,
              1,
              ...extra.map(() => nftChance / extra.length),
            ],
          };
        }
        const start =
          i < 15
            ? [4, 12, 21, 34, 48, 75, 7, 29, 43, 17, 39, 68][i - 3]
            : i >= 27
              ? [2, 25, 57, 88][i - 27]
              : (i - 15) * 9;
        const pool = gifts(items, i, start, i === 26 ? 32 : 22);
        const weights = pool.map(
            (_, j) =>
              Math.pow(0.87, j) /
              Math.max(1, pool[j].value / items[start].value),
          ),
          total = weights.reduce((a, b) => a + b, 0),
          odds = weights.map((r) => (100 * r) / total);
        return {
          name,
          index: i,
          group,
          price: Math.round(
            pool.reduce((s, x, j) => s + (x.value * odds[j]) / 100, 0) * 1.035,
          ),
          pool,
          odds,
        };
      }),
    );
  }, [items]);
}
