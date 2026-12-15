"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Sparkle, Coins } from "lucide-react";
import { useMoney } from "@/lib/money";
import { useMarket } from "@/lib/items";
import { useStore } from "@/lib/store";
import { reward, describe, Reward } from "@/lib/reward";
import { sound } from "@/lib/audio";
import Stake from "./Stake";
import Gift from "./Gift";
import { Gold } from "./Solid";

export default function Cards() {
  const money = useMoney(),
    s = useStore(),
    items = useMarket((m) => m.items),
    reduce = useReducedMotion();
  const [stake, bet] = useState(20),
    [playing, start] = useState(false),
    [cards, deal] = useState<Reward[]>([]),
    [chosen, pick] = useState(-1),
    [shown, reveal] = useState(0);
  const busy = chosen >= 0 && shown < 4;
  useEffect(() => {
    // Return a stake reserved by the previous nine-card game.
    const data = localStorage.getItem("astra:cards");
    if (data) {
      const old = JSON.parse(data);
      localStorage.removeItem("astra:cards");
      if (old.payout === undefined && old.stake > 0)
        useStore.getState().award("Карточки · возврат", 0, old.stake);
    }
  }, []);
  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(
      () => {
        sound(shown === 3 ? "win" : "step");
        reveal(shown + 1);
      },
      reduce ? 0 : shown === 3 ? 700 : 800,
    );
    return () => clearTimeout(id);
  }, [busy, shown, reduce]);
  function choose(i: number) {
    if (!playing || chosen >= 0 || !s.deduct(stake)) return;
    const deck = [0.35, 0.85, 1.71].map((mult) => reward(items, stake * mult));
    for (let j = 2; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [deck[k], deck[j]] = [deck[j], deck[k]];
    }
    const win = deck[i];
    s.award("Карточки", stake, win.total, win.gift);
    deal(deck);
    pick(i);
    reveal(1);
    start(false);
    sound("roll");
  }
  const order = [chosen, ...[0, 1, 2].filter((i) => i !== chosen)];
  return (
    <div className="game journey threeCards">
      <h1>Карточки</h1>
      <div className="panel card">
        <Stake
          key={s.currency}
          value={stake}
          change={bet}
          disabled={busy || playing}
        />
        <div className="deck relative">
          {[0, 1, 2].map((i) => {
            const open = chosen >= 0 && order.indexOf(i) < shown,
              selected = i === chosen,
              prize = cards[i];
            return (
              <button
                key={i}
                className={open ? (selected ? "chosen" : "example") : ""}
                disabled={!playing}
                aria-label={open ? undefined : "Карта " + (i + 1)}
                onClick={() => choose(i)}
              >
                <span className={"turnCard " + (open ? "revealed" : "")}>
                  <span className="back" aria-hidden>
                    <small data-index={i + 1} />
                    <Sparkle fill="currentColor" />
                    <small data-index={i + 1} />
                  </span>
                  <span className="obverse">
                    {open && (
                      <>
                        <strong>{selected ? "Ваш приз" : "Вариант"}</strong>
                        {prize.gift ? <Gift item={prize.gift} /> : <Coins />}
                        <b>{describe(prize, money)}</b>
                      </>
                    )}
                  </span>
                </span>
              </button>
            );
          })}
          {shown === 4 && <Gold />}
        </div>
        <p role="status" className="my-3">
          {chosen >= 0
            ? (cards[chosen].gift ? "В инвентаре · " : "На баланс · ") +
              describe(cards[chosen], money)
            : "Выберите одну из трёх карт"}
        </p>
        <button
          className="btn w-full"
          disabled={busy || (!playing && (stake < 1 || stake > s.balance))}
          onClick={() => {
            start(!playing);
            deal([]);
            pick(-1);
            reveal(0);
          }}
        >
          {busy
            ? "Открываем…"
            : playing
              ? "Изменить ставку"
              : stake > s.balance
                ? "Пополните баланс"
                : stake < 1
                  ? "Минимум " + money(1)
                  : "Начать · " + money(stake)}
        </button>
      </div>
    </div>
  );
}
