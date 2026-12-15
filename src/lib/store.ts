import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Item } from "./items";
type Bet = { game: string; stake: number; payout: number; time: string };
export type Currency = "RUB" | "TON" | "Stars";
type State = {
  award: (game: string, stake: number, total: number, gift?: Item) => void;
  caseQuick: boolean;
  toggleQuick: () => void;
  openBatch: (name: string, price: number, prizes: Item[]) => boolean;
  sound: boolean;
  toggleSound: () => void;
  fast: boolean;
  setFast: () => void;
  currency: Currency;
  change: (c: Currency) => void;
  balance: number;
  inventory: Item[];
  history: Bet[];
  light: boolean;
  toggle: () => void;
  addBalance: (n: number) => void;
  deduct: (n: number) => boolean;
  addItem: (x: Item) => void;
  remove: (i: number) => void;
  logBet: (game: string, stake: number, payout: number) => void;
};
export const useStore = create<State>()(
  persist(
    (set, get) => ({
      balance: 1000,
      award: (game, stake, total, gift) =>
        set((s) => ({
          balance:
            Math.round((s.balance + total - (gift?.value ?? 0)) * 100) / 100,
          inventory: gift ? [gift, ...s.inventory] : s.inventory,
          history: [
            { game, stake, payout: total, time: new Date().toLocaleString() },
            ...s.history,
          ].slice(0, 200),
        })),
      caseQuick: false,
      toggleQuick: () => set({ caseQuick: !get().caseQuick }),
      openBatch: (name, price, prizes) => {
        const cost = price * prizes.length;
        if (!prizes.length || prizes.length > 5 || cost > get().balance)
          return false;
        const cash = prizes.reduce((sum, x) => sum + (x.cash ? x.value : 0), 0);
        set((s) => ({
          balance: Math.round((s.balance - cost + cash) * 100) / 100,
          inventory: [...prizes.filter((x) => !x.cash), ...s.inventory],
          history: [
            ...prizes.map((x) => ({
              game: name,
              stake: price,
              payout: x.value,
              time: new Date().toLocaleString(),
            })),
            ...s.history,
          ].slice(0, 200),
        }));
        return true;
      },
      fast: false,
      sound: true,
      toggleSound: () => set({ sound: !get().sound }),
      setFast: () => set({ fast: !get().fast }),
      currency: "RUB",
      change: (currency) => set({ currency }),
      inventory: [],
      history: [],
      light: false,
      toggle: () => set({ light: !get().light }),
      addBalance: (n) =>
        set({ balance: Math.round((get().balance + n) * 100) / 100 }),
      deduct: (n) => {
        if (n > get().balance || !(n > 0)) return false;
        get().addBalance(-n);
        return true;
      },
      addItem: (x) => set({ inventory: [x, ...get().inventory] }),
      remove: (i) =>
        set({ inventory: get().inventory.filter((_, k) => k !== i) }),
      logBet: (game, stake, payout) =>
        set({
          history: [
            { game, stake, payout, time: new Date().toLocaleString() },
            ...get().history,
          ].slice(0, 200),
        }),
    }),
    { name: "casebattle-v1", skipHydration: true },
  ),
);
