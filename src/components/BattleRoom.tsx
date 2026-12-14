"use client";
import { sound } from "@/lib/audio";
import { useMoney } from "@/lib/money";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useCases } from "@/lib/cases";
import { players } from "@/lib/flags";
import { drop } from "@/lib/rng";
import { Item } from "@/lib/items";
import { useStore } from "@/lib/store";
import ItemRarity from "./ItemRarity";
import { Fast } from "./Navbar";
import { Chest } from "./CaseCard";
export default function BattleRoom() {
  const reduce = useReducedMotion(),
    cases = useCases(),
    money = useMoney(),
    s = useStore(),
    [i, choose] = useState(0),
    [n, count] = useState(2),
    [room, set] = useState(""),
    [loot, reveal] = useState<Item[]>([]),
    [win, winner] = useState(-1),
    c = cases[i];
  const pot = loot.reduce((a, x) => a + x.value, 0);
  function play() {
    if (!s.deduct(c.price)) return;
    const draws = players.slice(0, n).map(() => drop(c)),
      max = Math.max(...draws.map((x) => x.value)),
      ties = draws
        .map((x, j) => (x.value === max ? j : -1))
        .filter((j) => j >= 0),
      w = ties[Math.floor(Math.random() * ties.length)],
      pay = w ? 0 : draws.reduce((a, x) => a + x.value, 0);
    s.addBalance(pay);
    s.logBet("Батл", c.price, pay);
    reveal(draws);
    sound("roll");
    setTimeout(
      () => {
        winner(w);
        sound(w ? "lose" : "win");
      },
      s.fast || reduce ? 0 : 1400,
    );
  }
  return (
    <div className="game">
      <div className="between">
        <h1>Кейс-батлы</h1>
        <Fast />
      </div>
      <p>Играй с ботами. Победитель забирает стоимость всех предметов.</p>
      <div className="card panel">
        {!room ? (
          <>
            <div className="max-w-xs mx-auto">
              <Chest index={i} />
            </div>
            <select
              aria-label="Кейс"
              value={i}
              onChange={(e) => choose(+e.target.value)}
            >
              {cases.map((x, j) => (
                <option key={j} value={j}>
                  {x.name} · {money(x.price)}
                </option>
              ))}
            </select>
            <div className="row">
              {[2, 3, 4].map((j) => (
                <button
                  key={j}
                  aria-pressed={j === n}
                  className={j === n ? "btn" : "card p-3"}
                  onClick={() => count(j)}
                >
                  {j} игрока
                </button>
              ))}
            </div>
            <div className="row">
              {["Создать", "Войти"].map((a) => (
                <button className="btn" key={a} onClick={() => set(a)}>
                  {a}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2>
              {c.name} ·{" "}
              {room === "Войти" ? "Вход в комнату" : "Комната создана"} · Ботов{" "}
              {n - 1}
            </h2>
            <div className="row">
              {players.slice(0, n).map((p, j) => (
                <div className="card p-3 w-36" key={p}>
                  {p}
                  {loot.length ? (
                    <motion.div
                      initial={{ rotateY: 900 }}
                      animate={{ rotateY: 0 }}
                      transition={{ duration: s.fast ? 0 : 1.4 }}
                    >
                      {win < 0 ? (
                        <Chest index={i} />
                      ) : (
                        <ItemRarity play={!s.fast} item={loot[j]} />
                      )}
                    </motion.div>
                  ) : (
                    <Chest index={i} />
                  )}
                </div>
              ))}
            </div>
            {win >= 0 ? (
              <h2 role="status">
                Победитель — {players[win]} · Банк {money(pot)}
              </h2>
            ) : (
              <button
                className="btn"
                disabled={!!loot.length || s.balance < c.price}
                onClick={play}
              >
                {loot.length
                  ? "Открываем…"
                  : s.balance < c.price
                    ? "Пополните баланс"
                    : "Начать за " + money(c.price)}
              </button>
            )}
            {(!loot.length || win >= 0) && (
              <button
                className="block mx-auto mt-5"
                onClick={() => {
                  set("");
                  winner(-1);
                  reveal([]);
                }}
              >
                Выйти из комнаты
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
