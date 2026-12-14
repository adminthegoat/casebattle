"use client";
import { useMoney } from "@/lib/money";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { items } from "@/lib/items";
import { seed, roll, hash } from "@/lib/rng";
import { useStore } from "@/lib/store";
export default function UpgraderWheel() {
  const money = useMoney(),
    s = useStore(),
    [i, pick] = useState(-1),
    [j, target] = useState(6),
    [secret, next] = useState(""),
    [commit, save] = useState(""),
    [client, input] = useState("player"),
    [result, set] = useState(""),
    [angle, spin] = useState(0),
    [busy, lock] = useState(false),
    [frozen, freeze] = useState<typeof s.inventory>([]),
    [proof, record] = useState("");
  useEffect(() => {
    next(seed());
  }, []);
  useEffect(() => {
    if (secret) hash(secret).then(save);
  }, [secret]);
  const inventory = busy ? frozen : s.inventory,
    x = inventory[i],
    cost = x?.value || 10,
    y = items[j],
    chance = (0.95 * cost) / y.value;
  async function play() {
    freeze(s.inventory);
    lock(true);
    set("");
    const r = await roll(secret, client);
    if (x) {
      s.remove(i);
    } else if (!s.deduct(cost)) {
      lock(false);
      return;
    }
    const won = r < chance;
    if (won) s.addBalance(y.value);
    s.logBet("Апгрейд", cost, won ? y.value : 0);
    spin((a) => 360 * (Math.floor(a / 360) + 5) + 360 * r);
    setTimeout(() => {
      set(won ? "Выигрыш " + money(y.value) : "Ставка проиграна");
      record(
        "Предыдущий хеш " +
          commit +
          " • SHA-256(" +
          secret +
          ":" +
          client +
          ") → первые 13 цифр в hex / 2⁵² = " +
          r +
          " • шанс " +
          chance,
      );
      save("");
      next(seed());
      pick(-1);
      if (y.value <= 10) target(6);
      lock(false);
    }, 2000);
  }
  return (
    <div className="game max-w-xl">
      <h1>Апгрейд</h1>
      <div className="panel card">
        <div
          className="wheel"
          style={{
            background:
              "conic-gradient(#ff6828 " + chance * 100 + "%,#303044 0)",
          }}
        >
          <motion.div
            className="absolute inset-0"
            animate={{ rotate: angle }}
            transition={{ duration: 2, ease: "easeOut" }}
          >
            <div className="w-2 h-8 rounded bg-white mx-auto -mt-2" />
          </motion.div>
          <strong>{(chance * 100).toFixed(2)}%</strong>
        </div>
        <p role="status">
          {result || "При успехе цена цели зачисляется на баланс"}
        </p>
        <fieldset disabled={busy} className="my-4 space-y-3">
          <label>
            Ставка
            <select
              value={i}
              onChange={(e) => {
                const k = +e.target.value;
                pick(k);
                target(
                  items.findIndex(
                    (t) => t.value > (s.inventory[k]?.value || 10),
                  ),
                );
              }}
            >
              <option value="-1">{money(10)}</option>
              {inventory.map((a, k) => (
                <option key={k} disabled={a.value >= 1500} value={k}>
                  {a.name} · {money(a.value)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Цель
            <select value={j} onChange={(e) => target(+e.target.value)}>
              {items.map(
                (a, k) =>
                  a.value > cost && (
                    <option key={k} value={k}>
                      {a.name} · {money(a.value)}
                    </option>
                  ),
              )}
            </select>
          </label>
          <button
            className="btn"
            disabled={!commit || (!x && s.balance < 10)}
            onClick={play}
          >
            {busy
              ? "Крутим…"
              : !x && s.balance < 10
                ? "Пополните баланс"
                : "Улучшить"}
          </button>
        </fieldset>
        {!s.inventory.length && (
          <Link href="/cases">Открыть кейс для пополнения инвентаря</Link>
        )}
        <details className="break-all mt-5 text-xs">
          <summary>Проверить результат</summary>Хеш SHA-256 {commit}
          <label>
            Ваш ключ
            <input
              disabled={busy}
              value={client}
              onChange={(e) => input(e.target.value)}
            />
          </label>
          {proof}
        </details>
      </div>
    </div>
  );
}
