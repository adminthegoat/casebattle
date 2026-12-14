"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { cases } from "@/lib/cases";
import { players } from "@/lib/flags";
import { drop } from "@/lib/rng";
import { Item } from "@/lib/items";
import { useStore } from "@/lib/store";
import ItemRarity from "./ItemRarity";
import { Chest } from "./CaseCard";
export default function BattleRoom() {
  const s = useStore(),
    [i, choose] = useState(0),
    [n, count] = useState(2),
    [room, set] = useState(""),
    [loot, reveal] = useState<Item[]>([]),
    [win, winner] = useState(-1),
    c = cases[i];
  const pot = loot.reduce((a, x) => a + x.value, 0);
  function play() {
    if (!s.deduct(c.price)) return;
    const draws = players.slice(0, n).map(() => drop(c.rates)),
      max = Math.max(...draws.map((x) => x.value)),
      ties = draws
        .map((x, j) => (x.value === max ? j : -1))
        .filter((j) => j >= 0),
      w = ties[Math.floor(Math.random() * ties.length)],
      pay = w ? 0 : draws.reduce((a, x) => a + x.value, 0);
    s.addBalance(pay);
    s.logBet("Battle", c.price, pay);
    reveal(draws);
    setTimeout(() => winner(w), 1400);
  }
  return (
    <div className="game">
      <h2>Case battle</h2>
      <div className="card panel">
        {!room ? (
          <>
            <div className="max-w-xs mx-auto">
              <Chest index={i} />
            </div>
            <select
              aria-label="Case"
              value={i}
              onChange={(e) => choose(+e.target.value)}
            >
              {cases.map((x, j) => (
                <option key={j} value={j}>
                  {x.name} · {x.price} credits
                </option>
              ))}
            </select>
            <div className="row">
              {[2, 3, 4].map((j) => (
                <button
                  key={j}
                  className={j === n ? "btn" : "card p-3"}
                  onClick={() => count(j)}
                >
                  {j} players
                </button>
              ))}
            </div>
            <div className="row">
              {["Create", "Join"].map((a) => (
                <button className="btn" key={a} onClick={() => set(a)}>
                  {a} room
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <h3>
              {c.name} · Room {room === "Join" ? "joined" : "created"} · {n - 1}{" "}
              bots
            </h3>
            <div className="row">
              {players.slice(0, n).map((p, j) => (
                <div className="card p-3 w-36" key={p}>
                  {p}
                  {loot.length ? (
                    <motion.div
                      initial={{ rotateY: 900 }}
                      animate={{ rotateY: 0 }}
                      transition={{ duration: 1.4 }}
                    >
                      {win < 0 ? (
                        <Chest index={i} />
                      ) : (
                        <ItemRarity item={loot[j]} />
                      )}
                    </motion.div>
                  ) : (
                    <Chest index={i} />
                  )}
                </div>
              ))}
            </div>
            {win >= 0 ? (
              <h3>
                {players[win]} won the pot · {pot}
              </h3>
            ) : (
              <button
                className="btn"
                disabled={!!loot.length || s.balance < c.price}
                onClick={play}
              >
                {loot.length
                  ? "Spinning…"
                  : s.balance < c.price
                    ? "Low balance"
                    : "Spin all · " + c.price}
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
                Leave room
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
