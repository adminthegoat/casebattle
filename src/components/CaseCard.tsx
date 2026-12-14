"use client";
import { cases } from "@/lib/cases";
import { tiers, colors, Item } from "@/lib/items";
import { drop } from "@/lib/rng";
import { useStore } from "@/lib/store";
import { motion } from "framer-motion";
import { useId, useState } from "react";
import { Coins, X, Flame, ArrowRight } from "lucide-react";
import Link from "next/link";
import ItemRarity from "./ItemRarity";
export function Chest({ index }: { index: number }) {
  const { icon: Icon, color } = cases[index],
    id = useId().replaceAll(":", ""),
    paint = (x: string) => "url(#" + id + x + ")";
  return (
    <svg viewBox="0 0 300 210" style={{ color }} aria-hidden>
      <defs>
        <linearGradient id={id + "a"} x2=".28" y2="1">
          <stop stopColor="white" />
          <stop offset=".08" stopColor="currentColor" />
          <stop offset=".55" stopColor="#171429" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
        <linearGradient id={id + "b"} x2=".2" y2="1">
          <stop stopColor="#767687" />
          <stop offset=".12" stopColor="#343244" />
          <stop offset=".5" stopColor="#141320" />
          <stop offset="1" stopColor="#080915" />
        </linearGradient>
        <radialGradient id={id + "g"}>
          <stop stopColor="currentColor" stopOpacity=".55" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="112" rx="150" ry="104" fill={paint("g")} />
      <g
        transform="translate(14 7) rotate(-8 136 100)"
        strokeLinejoin="round"
        strokeWidth="2"
        stroke="#11101c"
      >
        <path d="M25 67L77 30H241L254 42L203 78Z" fill={paint("a")} />
        <path d="M57 63L88 39H226L190 63Z" fill="#141426" />
        <path
          d="M98 52L114 20H171L182 46H168L162 32H123L113 52Z"
          fill={paint("b")}
        />
        <g transform="translate(204 75) skewY(-32)">
          <rect width="55" height="111" rx="7" fill={paint("b")} />
          <path d="M0 35H55M0 42H55" stroke="currentColor" strokeWidth="4" />
          <rect x="10" y="58" width="36" height="37" rx="3" fill="#070712" />
          {[65, 74, 83].map((y) => (
            <path key={y} d={"M16 " + y + "h23"} stroke="currentColor" />
          ))}
        </g>
        <rect
          x="20"
          y="65"
          width="187"
          height="116"
          rx="10"
          fill={paint("b")}
          stroke="currentColor"
        />
        <rect x="31" y="76" width="165" height="93" rx="5" fill={paint("a")} />
        <path d="M32 117H196V163H32Z" fill="#151423" opacity=".8" />
        <path d="M21 102H207" strokeWidth="13" />
        <path d="M21 102H207" stroke="currentColor" strokeWidth="6" />
        <path d="M21 102H207" stroke="white" />
        {[40, 164].map((x) => (
          <g key={x} transform={"translate(" + x + " 62)"}>
            <rect width="23" height="121" rx="3" fill={paint("b")} />
            <rect
              x="4"
              y="32"
              width="15"
              height="23"
              rx="2"
              fill={paint("a")}
            />
            <circle cx="11" cy="107" r="3" fill="#898498" />
          </g>
        ))}
        <path
          d="M113 79L151 100V140L113 161L75 140V100Z"
          fill="#100e20"
          stroke="currentColor"
          strokeWidth="4"
        />
        <Icon
          x="91"
          y="97"
          size={45}
          style={{ filter: "drop-shadow(0 0 6px currentColor)" }}
        />
      </g>
    </svg>
  );
}
export function Price({ n }: { n: number }) {
  return (
    <span className="price">
      <Coins size={15} />
      {n}
    </span>
  );
}
export default function Catalog({ home = false }) {
  const [i, pick] = useState(-1),
    [item, set] = useState<Item>(),
    s = useStore(),
    c = cases[i];
  function open() {
    if (!s.deduct(c.price)) return;
    const x = drop(c.rates);
    s.addItem(x);
    s.logBet(c.name, c.price, x.value);
    set(x);
  }
  return (
    <>
      <div className="heading">
        <h2>
          <Flame color="#b879ff" />
          {home ? "Featured cases" : "All cases"}
        </h2>
        {home && (
          <Link href="/cases">
            View all <ArrowRight size={16} />
          </Link>
        )}
      </div>
      <div className="catalog">
        {cases.slice(0, home ? 4 : 8).map((a, k) => (
          <motion.button
            whileHover={{ y: -5 }}
            key={a.name}
            className="card chest"
            onClick={() => {
              pick(k);
              set(undefined);
            }}
            style={{
              background:
                "radial-gradient(ellipse at top," +
                a.color +
                "22,transparent 76%),var(--card)",
            }}
          >
            <Chest index={k} />
            <div className="flex items-center justify-between flex-wrap gap-1">
              {a.name}
              <Price n={a.price} />
            </div>
          </motion.button>
        ))}
      </div>
      {c && (
        <div className="overlay">
          <div className="card dialog">
            <button
              className="absolute top-5 right-5"
              aria-label="Close"
              onClick={() => pick(-1)}
            >
              <X />
            </button>
            <h2>{c.name}</h2>
            {item ? (
              <motion.div
                key={s.inventory.length}
                initial={{ y: -70, scale: 0.2 }}
                animate={{ y: 0, scale: 1 }}
                className="my-10"
              >
                <ItemRarity item={item} />
                Added to inventory
              </motion.div>
            ) : (
              <Chest index={i} />
            )}
            {c.rates.map((r, j) => (
              <div
                className="flex justify-between py-1"
                key={j}
                style={{ color: colors[j] }}
              >
                {tiers[j]}
                <span>{r}%</span>
              </div>
            ))}
            {s.balance >= c.price ? (
              <button className="btn w-full mt-5" onClick={open}>
                Open case <Price n={c.price} />
              </button>
            ) : (
              <Link className="btn" href="/profile">
                Add balance
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
