import snapshot from "./snapshot.json";
import { create } from "zustand";
export type Item = {
  cash?: boolean;
  name: string;
  value: number;
  tier: number;
  id?: string;
  ton?: number;
};
export const tiers = [
  "Обычный",
  "Редкий",
  "Эпический",
  "Легендарный",
  "Мифический",
];
export const colors = ["#888", "#aaa", "#ccc", "#ddd", "#fff"];
const initial = {
  RUB: 1,
  TON: 63.77044460879081,
  Stars: (63.77044460879081 / 0.7693460858093725) * 0.015,
};
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
type Source = typeof snapshot.gifts;
function price(gifts: Source, rub: number) {
  return gifts
    .map((g) => ({
      ...g,
      value: Math.round(g.ton * rub * 100) / 100,
      tier: [10, 20, 60, 200].filter((n) => g.ton >= n).length,
    }))
    .sort((a, b) => a.value - b.value);
}
export const useMarket = create(() => ({
  items: price(snapshot.gifts, initial.TON),
  rates: initial,
  date: snapshot.date,
  fresh: false,
  fx: false,
}));
async function read(url: string) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    cache: "no-cache",
  });
  if (!r.ok) throw Error();
  return r.json();
}
export async function refresh() {
  const [data, fx, ids] = await Promise.all(
    [
      "https://atlannn.github.io/telegram-gifts-floor-price/api/v1/latest.json",
      "https://tonapi.io/v2/rates?tokens=ton&currencies=rub,usd",
      "https://cdn.changes.tg/gifts/id-to-name.json",
    ].map((url) => read(url).catch(() => null)),
  );
  const quotes = fx?.rates?.TON?.prices,
    live = quotes?.RUB > 0 && quotes?.USD > 0;
  const rates = live
    ? {
        RUB: 1,
        TON: Number(quotes.RUB),
        Stars: (quotes.RUB / quotes.USD) * 0.015,
      }
    : initial;
  const fresh = !!data?.floors && data.date >= snapshot.date;
  const map = new Map(snapshot.gifts.map((x) => [x.id, x]));
  if (fresh)
    for (const [id, name] of Object.entries<string>(ids || {})) {
      if (!/^\d+$/.test(id) || typeof name !== "string") continue;
      const ton = data.floors[slug(name)]?.floor_gram;
      if (ton > 0) map.set(id, { id, name, ton });
    }
  const gifts = [...map.values()].map((g) => {
    const n = fresh && data.floors[slug(g.name)]?.floor_gram;
    return n > 0 ? { ...g, ton: n } : g;
  });
  useMarket.setState({
    rates,
    items: price(gifts, rates.TON),
    fresh,
    fx: live,
    date: fresh ? data.date : snapshot.date,
  });
}
