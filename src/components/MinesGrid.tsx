"use client";
import { Burst, Gold } from "./Solid";

import { sound } from "@/lib/audio";
import { useMoney } from "@/lib/money";
import { useEffect, useState } from "react";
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
    [field, count] = useState("3"),
    n = Number(field),
    valid = /^([1-9]|1\d|2[0-4])$/.test(field),
    [hit, explode] = useState(-1),
    [bombs, place] = useState<number[]>([]),
    [safe, show] = useState<number[]>([]),
    [status, set] = useState(""),
    active = status === "Playing";
  const mult = safe.reduce((a, _, i) => (a * (25 - i)) / (25 - n - i), 0.97),
    pay = +(stake * mult).toFixed(2);
  useEffect(() => {
    const data = localStorage.getItem("astra:mines");
    if (data) {
      const r = JSON.parse(data);
      bet(r.stake);
      count(String(r.n));
      place(r.bombs);
      show(r.safe);
      set("Playing");
    }
  }, []);
  useEffect(() => {
    if (active)
      localStorage.setItem(
        "astra:mines",
        JSON.stringify({ stake, n, bombs, safe }),
      );
  }, [active, stake, n, bombs, safe]);
  function start() {
    if (!valid || !s.deduct(stake)) return;
    explode(-1);
    const a = Array.from({ length: 25 }, (_, i) => i);
    for (let i = 24; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    place(a.slice(0, n));
    show([]);
    set("Playing");
    edit(null);
  }
  function finish(x: number) {
    localStorage.removeItem("astra:mines");
    sound(x ? "win" : "lose");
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
            Мины · 1–24
            <input
              inputMode="numeric"
              placeholder="1–24"
              value={field}
              disabled={active}
              aria-invalid={!valid}
              onChange={(e) => {
                count(e.target.value);
                place([]);
                show([]);
                set("");
                explode(-1);
              }}
            />
          </label>
        </div>
        <div className="grid grid-cols-5 gap-2 my-5 relative">
          {status && !active && hit < 0 && (
            <>
              <Burst win />
              <Gold />
            </>
          )}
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
                bombs.includes(i)
                  ? (explode(i), finish(0))
                  : (sound("step"),
                    show([...safe, i]),
                    safe.length + 1 === 25 - n &&
                      finish(
                        +(
                          (stake * mult * (25 - safe.length)) /
                          (25 - n - safe.length)
                        ).toFixed(2),
                      ))
              }
            >
              {safe.includes(i) ? (
                <Gem color="#26c99d" />
              ) : !active && bombs.includes(i) ? (
                <>
                  <Bomb color="#ff685b" />
                  {hit === i && <Burst />}
                </>
              ) : (
                "·"
              )}
            </button>
          ))}
        </div>
        <p role="status" className="mb-3">
          {active
            ? safe.length
              ? mult.toFixed(2) +
                "× · Далее " +
                ((mult * (25 - safe.length)) / (25 - n - safe.length)).toFixed(
                  2,
                ) +
                "×"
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
            disabled={!valid || stake < 1 || stake > s.balance}
            onClick={start}
          >
            {!valid
              ? "Введите от 1 до 24 мин"
              : stake < 1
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
