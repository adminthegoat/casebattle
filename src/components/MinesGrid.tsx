"use client";
import { useMoney } from "@/lib/money";
import { useState } from "react";
import { useMarket } from "@/lib/items";
import { amount, units } from "@/lib/money";
import { Bomb, Gem } from "lucide-react";
import { useStore } from "@/lib/store";
export default function MinesGrid() {
  const rates = useMarket((m) => m.rates),
    money = useMoney(),
    s = useStore(),
    [stake, bet] = useState(20),
    [raw, edit] = useState<string | null>(null),
    [currency, remember] = useState(s.currency),
    [n, count] = useState(3),
    [bombs, place] = useState<number[]>([]),
    [safe, show] = useState<number[]>([]),
    [status, set] = useState(""),
    active = status === "Playing";
  const mult = safe.reduce((a, _, i) => (a * (25 - i)) / (25 - n - i), 0.97),
    pay = +(stake * mult).toFixed(2);
  function start() {
    if (!s.deduct(stake)) return;
    const a = Array.from({ length: 25 }, (_, i) => i);
    for (let i = 24; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    place(a.slice(0, n));
    show([]);
    set("Playing");
  }
  function finish(x: number) {
    s.addBalance(x);
    s.logBet("Мины", stake, x);
    set(x ? "Зачислено " + money(x) : "Мина. Потеряно " + money(stake));
  }
  return (
    <div className="game max-w-lg">
      <h1>Мины</h1>
      <div className="panel card">
        <div className="flex gap-4">
          <label>
            Ставка, {units[s.currency]}
            <input
              type="number"
              disabled={active}
              min={1 / rates[s.currency]}
              step="any"
              value={
                !active && currency === s.currency && raw !== null
                  ? raw
                  : amount(stake, s.currency)
              }
              onChange={(e) => {
                remember(s.currency);
                edit(e.target.value);
                bet(
                  Math.round(+e.target.value * rates[s.currency] * 100) / 100,
                );
              }}
            />
          </label>
          <label>
            Мин
            <select
              disabled={active}
              value={n}
              onChange={(e) => count(+e.target.value)}
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i}>{i + 1}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid grid-cols-5 gap-2 my-5">
          {Array.from({ length: 25 }, (_, i) => (
            <button
              aria-label={
                "Поле " +
                (i + 1) +
                (safe.includes(i)
                  ? " кристалл"
                  : !active && bombs.includes(i)
                    ? " мина"
                    : "")
              }
              key={i}
              className="tile"
              disabled={!active || safe.includes(i)}
              onClick={() =>
                bombs.includes(i) ? finish(0) : show([...safe, i])
              }
            >
              {safe.includes(i) ? (
                <Gem color="currentColor" />
              ) : !active && bombs.includes(i) ? (
                <Bomb color="currentColor" />
              ) : (
                "·"
              )}
            </button>
          ))}
        </div>
        <p role="status" className="mb-3">
          {active
            ? safe.length
              ? mult.toFixed(2) + "×"
              : "Выбери клетку"
            : status || "Открой кристаллы и забери выигрыш"}
        </p>
        {active ? (
          <button
            className="btn"
            disabled={!safe.length}
            onClick={() => finish(pay)}
          >
            Забрать · {money(safe.length ? pay : 0)}
          </button>
        ) : (
          <button
            className="btn"
            disabled={stake < 1 || stake > s.balance}
            onClick={start}
          >
            {stake < 1
              ? "Минимум " + money(1)
              : stake > s.balance
                ? "Пополните баланс"
                : "Начать игру"}
          </button>
        )}
      </div>
    </div>
  );
}
