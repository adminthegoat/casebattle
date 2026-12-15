import type { Item } from "./items";
import type { Reward } from "./reward";
export const finish = 30;
export const levels = [
  { name: "Легко", risk: 6 },
  { name: "Средне", risk: 12 },
  { name: "Сложно", risk: 20 },
];
export type Lane = Reward & { multiple: number };
export type Trip = {
  stake: number;
  step: number;
  level: number;
  lanes: Lane[];
  end?: "paid" | "hit";
};
export const key = "astra:road";
export function route(
  items: Item[],
  stake: number,
  level: number,
  previous?: { step: number; prize: Reward },
): Lane[] {
  const chance = 1 - levels[level].risk / 100;
  return Array.from({ length: finish + 1 }, (_, i) => {
    if (!i) return { total: 0, multiple: 0 };
    const base =
      previous?.step && i >= previous.step
        ? (previous.prize.total / stake) * chance ** (previous.step - i)
        : 0.97 / chance ** i;
    if (previous?.step === i) return { ...previous.prize, multiple: base };
    const total = Math.round(stake * base * 100) / 100;
    const options = items.filter((x) => x.value <= total).slice(-6);
    return {
      total,
      multiple: base,
      gift: options.length ? options[(i + level) % options.length] : undefined,
    };
  });
}
export const visibleCount = (width: number) =>
  width >= 540 ? 5 : width >= 411 ? 4 : 3;
export const firstLane = (step: number, count: number) =>
  Math.min(Math.max(step - (count > 3 ? 1 : 0), 0), finish + 1 - count);
