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
          const nftChance = [0.15, 0.55, 0.03][i];
          return {
            name,
            index: i,
            group,
            price,
            pool: [...cash, ...items.slice(i * 3, i * 3 + 3)],
            odds: [
              34 - nftChance,
              33,
              23,
              9,
              1,
              ...Array(3).fill(nftChance / 3),
            ],
          };
        }
        const start =
          i < 15
            ? [4, 12, 21, 34, 48, 75, 7, 29, 43, 17, 39, 68][i - 3]
            : i >= 27
              ? [2, 25, 57, 88][i - 27]
              : (i - 15) * 9;
        const pool = items.slice(start, i === 26 ? undefined : start + 12);
        const weights = pool.map((_, j) => Math.pow(0.76, j)),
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
