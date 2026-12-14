"use client";
import { useMoney } from "@/lib/money";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Gift from "./Gift";
import { useMarket } from "@/lib/items";
import { useReducedMotion } from "framer-motion";
import { seed, roll, hash } from "@/lib/rng";
import { useStore } from "@/lib/store";
export default function UpgraderWheel() {
  const items = useMarket((s) => s.items),
    reduce = useReducedMotion(),
    money = useMoney(),
    s = useStore(),
    [i, pick] = useState(-1),
    [j, target] = useState(6),
    [secret, next] = useState(""),
    [commit, save] = useState(""),
    [client, input] = useState("player"),
    [result, set] = useState(""),
    [angle, spin] = useState(0),
    [last, keep] = useState(0),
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
    cost = x?.value || 250,
    y =
      items[j]?.value > cost
        ? items[j]
        : items.find((t) => t.value > cost) || items[items.length - 1],
    chance = (0.95 * cost) / y.value;
  async function play() {
    keep(chance);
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
    setTimeout(
      () => {
        set(
          won
            ? "Выигрыш · " + y.name + " · " + money(y.value)
            : "Ставка проиграна",
        );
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
        target(items.indexOf(y));
        lock(false);
      },
      s.fast || reduce ? 0 : 2050,
    );
  }
  return (
    <div className="game max-w-xl">
      <h1>Апгрейд</h1>
      <div className="panel card">
        <div
          className="wheel"
          style={{
            background:
              "conic-gradient(var(--ink) " +
              (last || chance) * 100 +
              "%,var(--track) 0)",
          }}
        >
          <motion.div
            className="absolute inset-0"
            animate={{ rotate: angle }}
            transition={{
              duration: s.fast || reduce ? 0 : 2,
              ease: [0.16, 0.68, 0.1, 1],
            }}
          >
            <div className="needle" />
          </motion.div>
          <strong className={busy ? "spinning" : ""}>
            <Gift key={y.id} item={y} play={!s.fast} />
            <span>{((last || chance) * 100).toFixed(2)}%</span>
          </strong>
        </div>
        <p role="status">
          {busy
            ? "Определяем результат…"
            : result || "При успехе цена цели зачисляется на баланс"}
        </p>
        {!busy && result && (
          <p>Следующий шанс · {(chance * 100).toFixed(2)}%</p>
        )}
        <fieldset disabled={busy} className="my-4 space-y-3">
          <label>
            Ставка
            <select
              value={i}
              onChange={(e) => {
                const k = +e.target.value;
                keep(0);
                set("");
                pick(k);
                target(
                  items.findIndex(
                    (t) => t.value > (s.inventory[k]?.value || 250),
                  ),
                );
              }}
            >
              <option value="-1">{money(250)}</option>
              {inventory.map((a, k) => (
                <option
                  key={k}
                  disabled={a.value >= items[items.length - 1].value}
                  value={k}
                >
                  {a.name} · {money(a.value)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Цель
            <select
              value={items.indexOf(y)}
              onChange={(e) => {
                keep(0);
                set("");
                target(+e.target.value);
              }}
            >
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
            disabled={y.value <= cost || !commit || (!x && s.balance < 250)}
            onClick={play}
          >
            {busy
              ? "Крутим…"
              : !x && s.balance < 250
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
