"use client";
import { useMoney } from "@/lib/money";
import { useState, useEffect } from "react";
import Link from "@/components/FadeLink";
import { motion, useReducedMotion } from "framer-motion";
import Gift from "./Gift";
import { Item, useMarket } from "@/lib/items";
import { seed, roll, hash } from "@/lib/rng";
import { useStore } from "@/lib/store";
import { Gold } from "./Solid";
import { sound } from "@/lib/audio";
import { Fast } from "./Navbar";
import Stake from "./Stake";
import { Search } from "lucide-react";

function Wheel({
  chance,
  angle,
  gift,
  busy,
}: {
  chance: number;
  angle: number;
  gift: Item;
  busy: boolean;
}) {
  const instant = useStore((s) => s.fast),
    reduce = useReducedMotion();
  const pct = chance * 100;
  return (
    <div className={"aqua " + (busy ? "turning" : "")}>
      <svg viewBox="0 0 320 320" aria-hidden>
        <defs>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#cffaff" />
            <stop offset=".4" stopColor="#52d5ff" />
            <stop offset="1" stopColor="#4789ff" />
          </linearGradient>
        </defs>
        <circle
          cx={160}
          cy={160}
          r={126}
          fill="none"
          stroke="var(--track)"
          strokeWidth={13}
        />
        {[-1, 1].map((d) => (
          <g
            key={d}
            transform={"translate(160 160) scale(" + d + " 1) rotate(90)"}
          >
            <motion.circle
              cx="0"
              cy="0"
              r="126"
              pathLength="100"
              stroke="url(#water)"
              strokeWidth="13"
              fill="none"
              animate={{ strokeDasharray: pct / 2 + " 100" }}
              transition={{ duration: instant || reduce ? 0 : 0.55 }}
            />
            <circle
              className="flow"
              r="126"
              pathLength="100"
              stroke="#fff8"
              strokeWidth="3"
              strokeDasharray="1 3"
              fill="none"
              style={{ clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)" }}
            />
          </g>
        ))}
        {Array.from({ length: 100 }, (_, i) => (
          <path
            key={i}
            d={i % 5 ? "M160 43v4" : "M160 43v9"}
            stroke="currentColor"
            opacity={i % 5 ? 0.35 : 0.8}
            transform={"rotate(" + 3.6 * i + " 160 160)"}
          />
        ))}
        {Array.from({ length: 20 }, (_, i) => (
          <text
            key={i}
            fontSize="11"
            fill="currentColor"
            textAnchor="middle"
            x={160 + 148 * Math.sin((i * Math.PI) / 10)}
            y={164 - 148 * Math.cos((i * Math.PI) / 10)}
          >
            {100 - Math.min(i, 20 - i) * 10}%
          </text>
        ))}
      </svg>
      <div className="fluid">
        <motion.div
          className="level"
          animate={{ y: (1 - chance) * 100 + "%" }}
          transition={{ duration: instant || reduce ? 0 : 0.7 }}
        >
          <svg viewBox="0 0 400 26" preserveAspectRatio="none">
            <path
              d="M0 13 Q50 -6 100 13 T200 13 T300 13 T400 13 V26H0Z"
              fill="currentColor"
            />
          </svg>
        </motion.div>
      </div>
      <div className="centerGift">
        <Gift item={gift} key={gift.id} play={!instant} />
        <strong>{pct.toFixed(2)}%</strong>
      </div>
      <motion.div
        className="pointer"
        animate={{ rotate: angle }}
        transition={{
          duration: instant || reduce || angle === 0 ? 0 : 2.6,
          ease: [0.15, 0.75, 0.16, 1],
        }}
      >
        <i />
      </motion.div>
    </div>
  );
}
export default function UpgraderWheel() {
  const items = useMarket((m) => m.items),
    s = useStore(),
    money = useMoney(),
    reduce = useReducedMotion();
  const [value, bet] = useState(250),
    [mode, tab] = useState(false),
    [slot, pick] = useState(0),
    [query, search] = useState(""),
    [id, target] = useState(""),
    [busy, lock] = useState(false),
    [angle, spin] = useState(0),
    [result, set] = useState(""),
    [secret, next] = useState(""),
    [commit, save] = useState(""),
    [client, input] = useState("player"),
    [proof, record] = useState(""),
    [last, remember] = useState<{
      gift: Item;
      chance: number;
      inventory: Item[];
    }>();
  useEffect(() => {
    next(seed());
  }, []);
  useEffect(() => {
    if (secret) hash(secret).then(save);
  }, [secret]);
  const inventory = busy && last ? last.inventory : s.inventory,
    source = mode ? inventory[slot] : undefined,
    cost = mode ? source?.value || 0 : value,
    available = items.filter((a) => a.value > cost),
    list = available.filter((a) =>
      a.name.toLowerCase().includes(query.trim().toLowerCase()),
    ),
    gift = list.find((x) => x.id === id) || list[0],
    chance = gift?.value ? (0.95 * cost) / gift.value : 0;
  function clear() {
    remember(undefined);
    set("");
    spin(0);
  }
  function preset(ratio: number) {
    clear();
    search("");
    const desired = cost * ratio;
    const nearest = available.reduce(
      (best, a) =>
        Math.abs(a.value - desired) < Math.abs(best.value - desired) ? a : best,
      available[0],
    );
    target(nearest?.id || "");
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(
        ".targets .choices [aria-pressed=true]",
      );
      if (el && el.parentElement)
        el.parentElement.scrollTop = el.offsetTop - el.parentElement.offsetTop;
    });
  }
  async function play() {
    if (!gift || busy || cost < 1 || !commit) return;
    lock(true);
    set("");
    remember({ gift, chance, inventory: s.inventory });
    const r = await roll(secret, client);
    if (source) {
      if (useStore.getState().inventory[slot] !== source) {
        lock(false);
        clear();
        return;
      }
      s.remove(slot);
    } else if (!s.deduct(cost)) {
      lock(false);
      clear();
      return;
    }
    const won = Math.abs(r - 0.5) < chance / 2;
    if (won) s.addItem(gift);
    s.logBet("Апгрейд · " + gift.name, cost, won ? gift.value : 0);
    sound("roll");
    spin((a) => 360 * (Math.ceil(a / 360) + 5 + r));
    setTimeout(
      () => {
        sound(won ? "win" : "lose");
        set(won ? "В инвентаре · " + gift.name : "−" + money(cost));
        record(
          "Хеш " +
            commit +
            " · SHA-256(" +
            secret +
            ":" +
            client +
            ") · первые 13 цифр hex / 2⁵² = " +
            r +
            " · выигрыш при |r − 0,5| < " +
            chance / 2,
        );
        save("");
        next(seed());
        pick(0);
        lock(false);
      },
      s.fast || reduce ? 0 : 2650,
    );
  }
  const shown = last?.gift || gift;
  return (
    <div className="upgrader">
      <div className="between">
        <h1>Апгрейд</h1>
        <Fast />
      </div>
      <div className="upgradeGrid">
        <fieldset className="card source" disabled={busy}>
          <h2>Твоя ставка</h2>
          <div className="row">
            {["Баланс", "Подарок"].map((x, i) => (
              <button
                className="chip"
                key={x}
                aria-pressed={mode === !!i}
                onClick={() => {
                  clear();
                  tab(!!i);
                  pick(0);
                }}
              >
                {x}
              </button>
            ))}
          </div>
          {mode ? (
            <>
              {!inventory.length ? (
                <Link className="underline" href="/">
                  Открыть кейс
                </Link>
              ) : (
                <div className="choices">
                  {inventory.map((x, i) => (
                    <button
                      key={i}
                      aria-pressed={slot === i}
                      onClick={() => {
                        clear();
                        pick(i);
                      }}
                    >
                      <Gift item={x} small />
                      <span>
                        {x.name}
                        <small>{money(x.value)}</small>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <Stake
                key={s.currency}
                value={value}
                change={(n) => {
                  clear();
                  bet(n);
                }}
              />
              <div className="row">
                {[0.25, 0.5, 1].map((x) => (
                  <button
                    className="chip"
                    key={x}
                    onClick={() => {
                      clear();
                      bet(Math.floor(s.balance * x * 100) / 100);
                    }}
                  >
                    {x * 100}%
                  </button>
                ))}
              </div>
              <p>Доступно {money(s.balance)}</p>
            </>
          )}
        </fieldset>
        <div className="middle">
          {shown ? (
            <Wheel
              gift={shown}
              busy={busy}
              chance={last?.chance ?? chance}
              angle={angle}
            />
          ) : (
            <div className="aqua grid place-items-center">
              Выбери другую цель
            </div>
          )}
          <div role="status" className="notice relative">
            {result.startsWith("В инвентаре") && <Gold />}
            {busy ? (
              "Крутим…"
            ) : result ? (
              result.startsWith("−") ? (
                result
              ) : (
                <Link href="/profile">{result}</Link>
              )
            ) : gift ? (
              gift.name + " · " + money(gift.value)
            ) : (
              "Нет подходящих подарков"
            )}
          </div>
          {result ? (
            <button className="btn w-full" onClick={clear}>
              Ещё раз
            </button>
          ) : (
            <button
              className="btn w-full"
              disabled={
                busy ||
                !gift ||
                !commit ||
                cost < 1 ||
                (!mode && s.balance < cost)
              }
              onClick={play}
            >
              {cost < 1
                ? "Выбери ставку"
                : !mode && s.balance < cost
                  ? "Пополните баланс"
                  : "Улучшить · " + money(cost)}
            </button>
          )}
        </div>
        <fieldset className="card targets" disabled={busy}>
          <h2>Цель</h2>
          <div className="row">
            {[1.5, 2, 3, 1.9].map((n) => (
              <button
                className="chip"
                key={n}
                disabled={!cost}
                onClick={() => preset(n)}
              >
                {n === 1.9 ? "50%" : "×" + n}
              </button>
            ))}
          </div>
          <label className="search">
            <Search size={16} />
            <input
              type="search"
              aria-label="Поиск подарков"
              placeholder="Найти подарок"
              value={query}
              onChange={(e) => {
                clear();
                search(e.target.value);
              }}
            />
          </label>
          <div className="choices">
            {list.map((x) => (
              <button
                key={x.id}
                aria-pressed={gift?.id === x.id}
                onClick={() => {
                  clear();
                  target(x.id);
                }}
              >
                <Gift item={x} small />
                <span>
                  {x.name}
                  <small>{money(x.value)}</small>
                </span>
              </button>
            ))}
            {!list.length && <p>Измени поиск или уменьши ставку.</p>}
          </div>
        </fieldset>
      </div>
      <details className="break-all my-5 text-sm">
        <summary>Как считается шанс</summary>
        <p>
          Шанс = 95% × ставка / цена подарка. Кнопки выбирают ближайшую
          доступную цену. Синий сектор симметричен относительно нижней отметки
          0%. При успехе подарок поступит в инвентарь.
        </p>
        <p>Хеш SHA-256 {commit}</p>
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
  );
}
