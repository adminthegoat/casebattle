"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useStore } from "@/lib/store";
import { useMarket } from "@/lib/items";
import { useMoney } from "@/lib/money";
import { sound } from "@/lib/audio";
import { reward, describe, Reward } from "@/lib/reward";
import Gift from "./Gift";
import Stake from "./Stake";
import { Gold, Burst } from "./Solid";
import Street from "./Street";

type Trip = {
  stake: number;
  step: number;
  prize: Reward;
  end?: "hit" | "paid";
};
const key = "astra:road",
  finish = 100;
const value = (stake: number, n: number) =>
  Math.round((stake * 97) / 0.94 ** n) / 100;
export default function Journey() {
  const [trip, set] = useState<Trip>(),
    [stake, bet] = useState(20),
    [busy, lock] = useState(false);
  const s = useStore(),
    items = useMarket((m) => m.items),
    money = useMoney(),
    reduce = useReducedMotion();
  const active = trip && !trip.end,
    n = trip?.step ?? 0,
    hit = trip?.end === "hit",
    paid = trip?.end === "paid";
  useEffect(() => {
    const data = localStorage.getItem(key);
    if (!data) return;
    const old = JSON.parse(data);
    if (old.picks) {
      const step = old.picks.length;
      const upgraded = {
        stake: old.stake,
        step,
        prize: reward(
          useMarket.getState().items,
          step ? (old.stake * 0.97) / 0.8 ** step : 0,
        ),
      };
      localStorage.setItem(key, JSON.stringify(upgraded));
      set(upgraded);
    } else set(old);
    bet(old.stake);
  }, []);
  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(
      () => {
        lock(false);
        sound(hit ? "lose" : paid ? "win" : "step");
      },
      reduce ? 0 : 1000,
    );
    return () => clearTimeout(id);
  }, [busy, paid, hit, reduce]);
  function save(t: Trip) {
    if (t.end) {
      localStorage.removeItem(key);
      s.award("Дорога", t.stake, t.prize.total, t.prize.gift);
    } else localStorage.setItem(key, JSON.stringify(t));
    set(t);
  }
  function step() {
    if (!trip || !active || busy) return;
    lock(true);
    const crash = Math.random() < 0.06,
      next = n + 1;
    const total = n ? trip.prize.total / 0.94 : value(stake, next);
    save({
      stake,
      step: next,
      prize: reward(items, crash ? 0 : total),
      end: crash ? "hit" : next === finish ? "paid" : undefined,
    });
  }
  const current = active || busy ? n : 0;
  const next = current && trip ? trip.prize.total / 0.94 : value(stake, 1);
  const target = items[0]?.value;
  let at = current + 1,
    projection = next;
  while (at <= finish && Math.round(projection * 100) / 100 < target) {
    at++;
    projection = Math.round(projection * 100) / 94;
  }
  return (
    <div className="game journey avenue">
      <h1>Дорога</h1>
      <div className="panel card">
        <Stake
          key={s.currency}
          value={stake}
          change={bet}
          disabled={!!active || busy}
        />
        <div className="roadStats">
          <b>
            Шаг {n} / {finish}
          </b>
          <span>
            {active && n
              ? "×" + (trip.prize.total / stake).toFixed(2)
              : "Астра-Сити"}
          </span>
        </div>
        <div className="boulevard">
          <Street step={n} hit={hit} moving={busy} reduce={!!reduce} />
          {!busy && paid && <Gold />}
          {busy && hit && (
            <span className="impact">
              <Burst />
            </span>
          )}
        </div>
        <div className="roadReward" role="status">
          {!busy && trip?.prize.gift && <Gift item={trip.prize.gift} />}
          <div>
            <b>
              {busy
                ? "Переход…"
                : hit
                  ? "Потеряно " + money(trip!.stake)
                  : trip && n
                    ? (paid ? "Получено · " : "") + describe(trip.prize, money)
                    : "Первый шаг · " + money(next)}
            </b>
            {!busy && !hit && !paid && (
              <small>
                {n ? "Далее " + money(next) + " · " : ""}
                {trip?.prize.gift
                  ? "NFT в награде"
                  : at <= finish
                    ? "NFT с " + at + "-го шага"
                    : "100 полос"}
              </small>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {active || busy ? (
            <>
              <button disabled={busy} className="btn grow" onClick={step}>
                Шаг
              </button>
              <button
                className="btn grow"
                disabled={busy || !n}
                onClick={() => {
                  if (active && trip) {
                    save({ ...trip, end: "paid" });
                    sound("win");
                  }
                }}
              >
                Забрать{" "}
                {n > 0 && !busy
                  ? trip?.prize.gift
                    ? "NFT"
                    : money(trip!.prize.total)
                  : ""}
              </button>
            </>
          ) : (
            <button
              className="btn w-full"
              disabled={stake < 1 || stake > s.balance}
              onClick={() => {
                if (s.deduct(stake)) {
                  save({ stake, step: 0, prize: { total: 0 } });
                  sound("roll");
                }
              }}
            >
              {stake > s.balance
                ? "Пополните баланс"
                : stake < 1
                  ? "Минимум " + money(1)
                  : "Начать"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
