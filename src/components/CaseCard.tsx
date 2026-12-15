"use client";
import { Box, sections, useCases } from "@/lib/cases";
import { Item } from "@/lib/items";
import { drop } from "@/lib/rng";
import { useStore } from "@/lib/store";
import { useMoney } from "@/lib/money";
import { useState, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import Link from "@/components/FadeLink";
import Gift from "./Gift";
import Modal from "./Modal";
import { Wallet } from "./BalanceBadge";
import Quick from "./Quick";
import { Gold } from "./Solid";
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

  const [count, choose] = useState(1);
  const [round, set] = useState<{
    strips: Item[][];
    duration: number;
    id: number;
    rolling: boolean;
  } | null>(null);
  const rolling = !!round?.rolling,
    cost = c.price * count;
  useEffect(() => {
    if (!round?.rolling) return;
    const ticks = [
      65, 136, 214, 301, 398, 510, 647, 810, 1018, 1280, 1640, 2100,
    ].map((t) => setTimeout(() => sound("tick"), (t * round.duration) / 2500));
    const timer = setTimeout(() => {
      set({ ...round, rolling: false });
      sound("win");
    }, round.duration + 20);
    return () => {
      clearTimeout(timer);
      ticks.forEach(clearTimeout);
    };
  }, [round]);
  const idle = Array.from({ length: count }, (_, i) =>
    Array.from(
      { length: 7 },
      (_, j) => c.pool[(c.index + 3 * i + 7 * j) % c.pool.length],
    ),
  );
  function open() {
    if (rolling || s.balance < cost) return;
    const prizes = idle.map(() => drop(c));
    if (!s.openBatch(c.name, c.price, prizes)) return;
    const strips = prizes.map((prize, i) => [
      ...idle[i].slice(0, 6),
      ...Array.from({ length: 14 }, () => drop(c)),
      prize,
      ...idle[i].slice(-4),
    ]);
    set({
      strips,
      duration: s.caseQuick ? 2500 : 5000,
      id: (round?.id ?? 0) + 1,
      rolling: !reduce,
    });
    sound(reduce ? "win" : "roll");
  }
  const results =
    round && !rolling ? round.strips.map((strip) => strip[20]) : [];
  return (
    <Modal title={c.name} close={close}>
      <div className="caseRoom">
        <div
          className={"reels " + (count > 2 ? "compactReels" : "")}
          style={
            {
              "--time": (round?.duration ?? 5000) + "ms",
            } as React.CSSProperties
          }
        >
          {(round?.strips ?? idle).map((strip, i) => (
            <div className="window" key={i} aria-hidden>
              <div
                key={round?.id}
                className={
                  "strip " + (rolling ? "running" : round ? "stopped" : "")
                }
              >
                {strip.map((x, j) => (
                  <div key={j}>
                    <Gift item={x} play={!!results.length && j === 20} />
                    <b>{money(x.value)}</b>
                  </div>
                ))}
              </div>
              <ChevronDown size={23} />
            </div>
          ))}
          {!!results.length && <Gold key={round?.id} />}
        </div>
        <div className="notice" role="status">
          {rolling
            ? "Открываем…"
            : results.length > 0 && (
                <Link href="/profile">
                  {results
                    .map((x) => (x.cash ? "+" + money(x.value) : x.name))
                    .join(" · ")}
                </Link>
              )}
        </div>
        <div className="caseCount" role="group" aria-label="Количество кейсов">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              disabled={rolling}
              aria-pressed={count === n}
              onClick={() => {
                choose(n);
                set(null);
              }}
            >
              ×{n}
            </button>
          ))}
        </div>
        <div className="spinControls">
          {rolling || s.balance >= cost ? (
            <button className="btn" disabled={rolling} onClick={open}>
              Крутить · {money(cost)}
            </button>
          ) : (
            <Wallet />
          )}
          <Quick on={s.caseQuick} change={s.toggleQuick} disabled={rolling} />
        </div>
        {!rolling && s.balance < cost && (
          <p>Не хватает {money(cost - s.balance)}</p>
        )}
        <h3>Содержимое</h3>
        <div className="prizes">
          {c.pool.map((x, j) => (
            <div key={j}>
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
