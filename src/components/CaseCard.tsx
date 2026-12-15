"use client";
import { Box, sections, useCases } from "@/lib/cases";
import { Item } from "@/lib/items";
import { drop } from "@/lib/rng";
import { useStore } from "@/lib/store";
import { useMoney } from "@/lib/money";
import { useState, useMemo, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import Gift from "./Gift";
import Modal from "./Modal";
import { Wallet } from "./BalanceBadge";
import { Fast } from "./Navbar";
import { sound } from "@/lib/audio";
export function Chest({ index }: { index: number }) {
  const classic = index >= 15,
    n = classic ? index - 15 : index,
    cols = classic ? 4 : 3;
  return (
    <div
      className={"caseArt " + (classic ? "classic" : "themed")}
      data-case={index}
      key={index}
      style={{
        backgroundPosition:
          ((n % cols) * 100) / (cols - 1) +
          "% " +
          Math.floor(n / cols) * (classic ? 100 / 3 : 25) +
          "%",
      }}
    />
  );
}
function Room({ box: c, close }: { box: Box; close: () => void }) {
  const s = useStore(),
    money = useMoney(),
    reduce = useReducedMotion();
  const [round, set] = useState<{
    prize: Item;
    strip: Item[];
    rolling: boolean;
    number: number;
  } | null>(null);
  const idle = useMemo(() => [...c.pool.slice(-2), ...c.pool, ...c.pool], [c]);
  const rolling = !!round?.rolling;
  useEffect(() => {
    if (!rolling) return;
    const ticks = [
      65, 136, 214, 301, 398, 510, 647, 810, 1018, 1280, 1640, 2100,
    ].map((t) => setTimeout(() => sound("tick"), t));
    const timer = setTimeout(() => {
      set((r) => r && { ...r, rolling: false });
      sound("win");
    }, 2520);
    return () => {
      clearTimeout(timer);
      ticks.forEach(clearTimeout);
    };
  }, [rolling]);
  function open() {
    if (rolling || !s.deduct(c.price)) return;
    const prize = drop(c);
    if (prize.cash) s.addBalance(prize.value);
    else s.addItem(prize);
    s.logBet(c.name, c.price, prize.value);
    const instant = s.fast || reduce;
    const strip = [
      ...idle.slice(0, 6),
      ...Array.from({ length: 14 }, () => drop(c)),
      prize,
      ...c.pool.slice(0, 4),
    ];
    set({ prize, strip, rolling: !instant, number: (round?.number ?? 0) + 1 });
    sound(instant ? "win" : "roll");
  }
  const result = round?.prize;
  return (
    <Modal title={c.name} close={close}>
      <div className="caseRoom">
        <div className="window" aria-hidden>
          <div
            key={round?.number}
            className={
              "strip " + (rolling ? "running" : round ? "stopped" : "")
            }
          >
            {(round?.strip || idle).map((x, j) => (
              <div key={j}>
                <Gift item={x} />
                <b>{x.cash ? money(x.value) : x.name}</b>
              </div>
            ))}
          </div>
          <ChevronDown size={28} />
        </div>
        <div className="notice" role="status">
          {rolling ? (
            "Открываем…"
          ) : result ? (
            result.cash ? (
              "На баланс +" + money(result.value)
            ) : (
              <Link className="underline" href="/profile">
                {result.name} · В инвентаре
              </Link>
            )
          ) : (
            "Под указателем появится твой выигрыш"
          )}
        </div>
        <div className="spinControls">
          {rolling || s.balance >= c.price ? (
            <button className="btn" disabled={rolling} onClick={open}>
              Крутить · {money(c.price)}
            </button>
          ) : (
            <Wallet />
          )}
          <Fast />
        </div>
        {!rolling && s.balance < c.price && (
          <p>Не хватает {money(c.price - s.balance)}</p>
        )}
        <h3>Что может выпасть</h3>
        <div className="prizes">
          {c.pool.map((x, j) => (
            <div key={j}>
              <small>{Number(c.odds[j].toFixed(2))}%</small>
              <Gift item={x} small />
              <b>{x.name}</b>
              <p>{money(x.value)}</p>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
export default function Catalog({ home = false }) {
  const cases = useCases(),
    [box, pick] = useState<Box>(),
    money = useMoney(),
    Heading = home ? "h2" : "h1";
  return (
    <div className="shelves">
      <Heading>Кейсы</Heading>
      {sections.map(([group]) => (
        <section key={group}>
          <h3>{group}</h3>
          <div className="shelf">
            {cases
              .filter((c) => c.group === group)
              .map((c) => (
                <button key={c.name} className="chest" onClick={() => pick(c)}>
                  <Chest index={c.index} />
                  <span>{c.name}</span>
                  <b>{money(c.price)}</b>
                </button>
              ))}
          </div>
        </section>
      ))}
      {box && <Room box={box} close={() => pick(undefined)} />}
    </div>
  );
}
