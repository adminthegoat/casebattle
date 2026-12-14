import { Currency, useStore } from "./store";
export const rates = { RUB: 1, TON: 200, Stars: 2 };
export const units = { RUB: "₽", TON: "TON", Stars: "Stars" };
export const currencies = Object.keys(rates) as Currency[];
export const amount = (n: number, c: Currency) =>
  Number((n / rates[c]).toFixed(6));
export function format(n: number, c: Currency) {
  return (
    amount(n, c).toLocaleString("ru-RU", { maximumFractionDigits: 6 }) +
    " " +
    units[c]
  );
}
export function useMoney() {
  const c = useStore((s) => s.currency);
  return (n: number) => format(n, c);
}
