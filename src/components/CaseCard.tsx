"use client";
import { cases } from "@/lib/cases";
import { tiers, colors, Item } from "@/lib/items";
import { drop } from "@/lib/rng";
import { useStore } from "@/lib/store";
import { useMoney } from "@/lib/money";
import { useState } from "react";
import { ArrowRight, ArrowUpDown } from "lucide-react";
import Link from "next/link";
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
          ((index % 4) * 100) / 3 + "% " + (index < 4 ? 0 : 100) + "%",
      }}
    />
  );
}
export default function Catalog({ home = false }) {
  const [i, pick] = useState(-1),
    [item, set] = useState<Item>(),
    [reverse, sort] = useState(false),
    s = useStore(),
    c = cases[i],
    money = useMoney(),
    Heading = home ? "h2" : "h1";
  function open() {
    if (!s.deduct(c.price)) return;
    const x = drop(c.rates);
    s.addItem(x);
    s.logBet(c.name, c.price, x.value);
    set(x);
  }
  return (
    <>
      <div className="heading between">
        <Heading>{home ? "Подборка кейсов" : "Все кейсы"}</Heading>
        {home ? (
          <Link href="/cases">
            Все кейсы <ArrowRight size={18} />
          </Link>
        ) : (
          <button onClick={() => sort(!reverse)}>
            <ArrowUpDown size={16} />
            {reverse ? "Сначала дорогие" : "Сначала дешёвые"}
          </button>
        )}
      </div>
      <div className="catalog">
        {cases.slice(0, home ? 4 : 8).map((_, j) => {
          const k = reverse ? 7 - j : j,
            a = cases[k];
          return (
            <button
              key={a.name}
              className="chest"
              onClick={() => {
                pick(k);
                set(undefined);
              }}
              style={{ "--tint": a.color } as React.CSSProperties}
            >
              <span className="serial">CB / 0{k + 1}</span>
              <Chest index={k} />
              <span className="between">
                {a.name}
                <b>{money(a.price)}</b>
              </span>
            </button>
          );
        })}
      </div>
      {c && (
        <Modal title={c.name} close={() => pick(-1)}>
          {item ? (
            <div className="reward" role="status" key={s.inventory.length}>
              <ItemRarity item={item} />
              <Link className="underline" href="/profile">
                В инвентаре
              </Link>
            </div>
          ) : (
            <Chest index={i} />
          )}
          {c.rates.map((r, j) => (
            <div className="between py-1" key={j}>
              <span>
                <i style={{ background: colors[j] }} />
                {tiers[j]}
              </span>
              <span>{r}%</span>
            </div>
          ))}
          {s.balance >= c.price ? (
            <button className="btn w-full mt-5" onClick={open}>
              Открыть {item ? "ещё " : ""}за {money(c.price)}
            </button>
          ) : (
            <div className="row">
              <p>Не хватает {money(c.price - s.balance)}</p>
              <Wallet />
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
