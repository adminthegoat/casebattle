"use client";
import { useEffect, useState } from "react";
import Stake from "@/components/Stake";
import { Burst, Gold } from "@/components/Solid";
import { useMoney } from "@/lib/money";
import { useStore } from "@/lib/store";
import { sound } from "@/lib/audio";

type Flight = { start: number; stake: number; limit: number };
const key = "astra:flight";
const multiplier = (r: Flight) =>
  Math.floor(100 * Math.exp((Date.now() - r.start) / 7700)) / 100;
export default function Rocket() {
  const s = useStore(),
    money = useMoney();
  const [stake, bet] = useState(20),
    [flight, set] = useState<Flight | null>(null),
    [x, update] = useState(1),
    [result, end] = useState<number | null>(null);
  useEffect(() => {
    const data = localStorage.getItem(key);
    if (data) {
      const r: Flight = JSON.parse(data);
      bet(r.stake);
      set(r);
    }
  }, []);
  function settle(r: Flight, take: boolean) {
    if (localStorage.getItem(key) !== JSON.stringify(r)) {
      set(null);
      return;
    }
    const now = multiplier(r);
    if (now < r.limit && !take) return;
    localStorage.removeItem(key);
    const value = now < r.limit ? +(r.stake * now).toFixed(2) : 0;
    const store = useStore.getState();
    store.addBalance(value);
    store.logBet("Ракетка", r.stake, value);
    update(Math.min(now, r.limit));
    end(value);
    set(null);
    sound(value ? "win" : "lose");
  }
  useEffect(() => {
    if (!flight) return;
    let id = 0;
    function tick(r: Flight) {
      const m = multiplier(r);
      if (m >= r.limit) {
        settle(r, false);
        return;
      }
      update(m);
      id = requestAnimationFrame(() => tick(r));
    }
    tick(flight);
    return () => cancelAnimationFrame(id);
  }, [flight]);
  function start() {
    if (flight || stake < 1 || !s.deduct(stake)) return;
    const r = {
      start: Date.now(),
      stake,
      limit: Math.min(
        50,
        Math.max(1.12, Math.floor(97 / (1 - Math.random())) / 100),
      ),
    };
    localStorage.setItem(key, JSON.stringify(r));
    set(r);
    update(1);
    end(null);
    sound("roll");
  }
  const progress = 1 - Math.pow(x, -1.65);
  return (
    <div className="game max-w-lg">
      <h1>Ракетка</h1>
      <p>Забери выигрыш до взрыва. Полёт продолжается и при выходе.</p>
      <div className="panel card">
        <Stake
          key={s.currency}
          value={stake}
          change={bet}
          disabled={!!flight}
        />
        <div
          className={
            "space " + (flight ? "flying" : result === 0 ? "crash" : "")
          }
        >
          <b>×{x.toFixed(2)}</b>
          {!!result && <Gold />}
          <div
            className="craft"
            style={{
              left: 20 + progress * 58 + "%",
              bottom: 21 + progress * 54 + "%",
            }}
          >
            {result === 0 && <span className="smoke" aria-hidden />}
            {result !== 0 && (
              <img src="/casebattle/rocket.webp" alt="Астрокот на ракете" />
            )}
            {result !== null && <Burst win={result > 0} />}
          </div>
        </div>
        <p role="status" className="my-3">
          {flight
            ? "В полёте"
            : result === null
              ? "Готов к запуску"
              : result
                ? "Зачислено " + money(result)
                : "Взрыв · Потеряно " + money(stake)}
        </p>
        {flight ? (
          <button className="btn w-full" onClick={() => settle(flight, true)}>
            Забрать {money(stake * x)}
          </button>
        ) : (
          <button
            className="btn w-full"
            disabled={stake < 1 || stake > s.balance}
            onClick={start}
          >
            {stake > s.balance
              ? "Пополните баланс"
              : stake < 1
                ? "Минимум " + money(1)
                : "Запуск"}
          </button>
        )}
      </div>
    </div>
  );
}
