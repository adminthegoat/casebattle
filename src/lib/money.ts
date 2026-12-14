import { Currency, useStore } from "./store";
import { useMarket } from "./items";
export const units = { RUB: "₽", TON: "TON", Stars: "Stars" };
export const currencies = Object.keys(units) as Currency[];
export const amount = (n: number, c: Currency) =>
  Number((n / useMarket.getState().rates[c]).toFixed(5));
export function format(n: number, c: Currency) {
  return (
    amount(n, c).toLocaleString("ru-RU", {
      maximumFractionDigits: c === "TON" ? 4 : 2,
    }) +
    "\u00a0" +
    units[c]
  );
}
export function useMoney() {
  const c = useStore((s) => s.currency);
  useMarket((m) => m.rates);
  return (n: number) => format(n, c);
}
