import { useMarket } from "./items";
export const groups = ["Все", "Старт", "Фантазия", "Премиум"];
const names = [
  "Облако",
  "Астрокот",
  "Сюрприз",
  "Иней",
  "Полночь",
  "Фантом",
  "Лунный заяц",
  "Медвежонок",
  "Корона",
  "Валькирия",
  "Дракон",
  "Сверхновая",
];
export function useCases() {
  const items = useMarket((s) => s.items);
  return names.map((name, i) => {
    const start = [0, 9, 18, 27, 36, 45, 54, 63, 72, 81, 90, 99][i];
    const pool = items.slice(start, i === 11 ? undefined : start + 12);
    const rates = pool.map((_, j) => Math.pow(0.76, j));
    const total = rates.reduce((a, b) => a + b, 0);
    const odds = rates.map((r) => (100 * r) / total);
    const price = Math.round(
      pool.reduce((s, x, j) => s + (x.value * odds[j]) / 100, 0) * 1.035,
    );
    return {
      name,
      index: i,
      group: groups[1 + Math.floor(i / 4)],
      price,
      pool,
      odds,
    };
  });
}
export type Box = ReturnType<typeof useCases>[number];
