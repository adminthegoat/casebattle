import type { Item } from "./items";
export type Reward = { total: number; gift?: Item };
export function reward(items: Item[], value: number): Reward {
  const total = Math.round(value * 100) / 100;
  const options = items.filter((x) => x.value <= total).slice(-6);
  return { total, gift: options[Math.floor(Math.random() * options.length)] };
}
export function describe(
  { total, gift }: Reward,
  money: (x: number) => string,
) {
  return gift
    ? gift.name + (total > gift.value ? " + " + money(total - gift.value) : "")
    : money(total);
}
