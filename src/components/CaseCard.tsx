"use client";
import { useCases, groups } from "@/lib/cases";
import { Item } from "@/lib/items";
import { drop } from "@/lib/rng";
import { useStore } from "@/lib/store";
import { useMoney } from "@/lib/money";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpDown } from "lucide-react";
import Link from "next/link";
import Gift from "./Gift";
import Modal from "./Modal";
import ItemRarity from "./ItemRarity";
import { Wallet } from "./BalanceBadge";
export function Chest({ index }: { index: number }) {
  return (
    <div
      className="caseArt"
      key={index}
      style={{
        backgroundPosition:
          ((index % 4) * 100) / 3 + "% " + Math.floor(index / 4) * 50 + "%",
      }}
    />
  );
}
export default function Catalog({ home = false }) {
  const cases = useCases(),
    [group, filter] = useState("Все"),
    [i, pick] = useState(-1),
    [item, set] = useState<Item>(),
    [reel, spin] = useState<Item[]>([]),
    [reverse, sort] = useState(false),
    s = useStore(),
    c = cases[i],
    money = useMoney(),
    Heading = home ? "h2" : "h1",
    reduce = useReducedMotion();
  function open() {
    if (reel.length || !s.deduct(c.price)) return;
    const x = drop(c);
    s.addItem(x);
    s.logBet(c.name, c.price, x.value);
    set(x);
    if (!s.fast && !reduce)
      spin([
        ...Array.from(
          { length: 15 },
          () => c.pool[Math.floor(Math.random() * c.pool.length)],
        ),
        x,
        ...c.pool.slice(0, 3),
      ]);
  }
  const list =
    home && group === "Все"
      ? [cases[0], cases[1], cases[5], cases[8]]
      : cases.filter((x) => group === "Все" || x.group === group);
  return (
    <>
      <div className="heading between">
        <Heading>{home ? "Кейсы" : "Все кейсы"}</Heading>
        {home ? (
          <Link href="/cases">
            Все кейсы <ArrowRight size={17} />
          </Link>
        ) : (
          <button onClick={() => sort(!reverse)}>
            <ArrowUpDown size={16} />
            {reverse ? "Сначала дорогие" : "Сначала дешёвые"}
          </button>
        )}
      </div>
      <div className="categories">
        {groups.map((g) => (
          <button
            key={home && g === "Все" ? "Выбор" : g}
            aria-pressed={g === group}
            onClick={() => filter(g)}
          >
            {home && g === "Все" ? "Выбор" : g}
          </button>
        ))}
      </div>
      <div className="catalog">
        {(reverse ? list.reverse() : list).slice(0, home ? 4 : 12).map((a) => (
          <button
            key={a.name}
            className="chest"
            onClick={() => {
              pick(a.index);
              set(undefined);
              spin([]);
            }}
          >
            <Chest index={a.index} />
            <span>{a.name}</span>
            <b>{money(a.price)}</b>
          </button>
        ))}
      </div>
      {c && (
        <Modal title={c.name} close={() => pick(-1)}>
          {reel.length ? (
            <div className="roll" role="status" aria-label="Открываем кейс">
              <motion.div
                initial={{ x: -50 }}
                animate={{ x: -1550 }}
                transition={{ duration: 1.85, ease: [0.15, 0.63, 0.16, 1] }}
                onAnimationComplete={() => spin([])}
              >
                {reel.map((a, k) => (
                  <Gift key={k} item={a} />
                ))}
              </motion.div>
            </div>
          ) : item ? (
            <div className="reward" role="status" key={s.inventory.length}>
              <ItemRarity play={!s.fast} item={item} />
              <Link className="underline" href="/profile">
                В инвентаре
              </Link>
            </div>
          ) : (
            <Chest index={i} />
          )}
          {reel.length || s.balance >= c.price ? (
            <button
              className="btn w-full my-4"
              disabled={!!reel.length}
              onClick={open}
            >
              {reel.length
                ? "Открываем…"
                : "Открыть " + (item ? "ещё " : "") + "за " + money(c.price)}
            </button>
          ) : (
            <div className="row">
              <p>Не хватает {money(c.price - s.balance)}</p>
              <Wallet />
            </div>
          )}
          <details>
            <summary>Содержимое и шансы · {c.pool.length}</summary>
            {c.pool.map((x, j) => (
              <div className="between odds" key={x.id}>
                <Gift item={x} small />
                <span>
                  {x.name}
                  <p>{money(x.value)}</p>
                </span>
                <b>{c.odds[j].toFixed(2)}%</b>
              </div>
            ))}
          </details>
        </Modal>
      )}
    </>
  );
}
