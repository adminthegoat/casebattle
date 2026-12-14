"use client";
import { useState } from "react";
import { Bomb, Gem } from "lucide-react";
import { useStore } from "@/lib/store";
export default function MinesGrid() {
  const s = useStore(),
    [stake, bet] = useState(20),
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
    s.logBet("Mines", stake, x);
    set(x ? "Cashed out · " + x : "Mine hit · Lost " + stake);
  }
  return (
    <div className="game max-w-lg">
      <h2>Mines</h2>
      <div className="panel card">
        <div className="flex gap-4">
          <label>
            Bet
            <input
              type="number"
              disabled={active}
              min={1}
              value={stake || ""}
              onChange={(e) => bet(Math.floor(+e.target.value))}
            />
          </label>
          <label>
            Mines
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
              aria-label={"Tile " + (i + 1)}
              key={i}
              className="tile"
              disabled={!active || safe.includes(i)}
              onClick={() =>
                bombs.includes(i) ? finish(0) : show([...safe, i])
              }
            >
              {safe.includes(i) ? (
                <Gem color="#22c55e" />
              ) : !active && bombs.includes(i) ? (
                <Bomb color="#ef4444" />
              ) : (
                "·"
              )}
            </button>
          ))}
        </div>
        <p className="mb-3">
          {active
            ? safe.length
              ? mult.toFixed(2) + "×"
              : "Pick a tile"
            : status}
        </p>
        {active ? (
          <button
            className="btn"
            disabled={!safe.length}
            onClick={() => finish(pay)}
          >
            Cash out · {safe.length ? pay : 0}
          </button>
        ) : (
          <button
            className="btn"
            disabled={stake < 1 || stake > s.balance}
            onClick={start}
          >
            Start game
          </button>
        )}
      </div>
    </div>
  );
}
