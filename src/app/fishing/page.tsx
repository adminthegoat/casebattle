"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import {
  fish,
  rods,
  baits,
  deadline,
  pressure,
  tug,
  key,
  gearKey,
  makeCast,
  type Cast,
  type LakeState,
} from "@/lib/fishing";
import { useStore } from "@/lib/store";
import { useMarket } from "@/lib/items";
import { useMoney } from "@/lib/money";
import { sound } from "@/lib/audio";
import { describe } from "@/lib/reward";
import Gift from "@/components/Gift";
import Stake from "@/components/Stake";
import Modal from "@/components/Modal";
import { Gold } from "@/components/Solid";

type Gear = "rod" | "bait";
function GearIcon({ type, index }: { type: Gear; index: number }) {
  const color = "#" + rods[index].color.toString(16);
  return (
    <svg
      className="gearIcon"
      aria-hidden
      viewBox="0 0 40 40"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      {type === "rod" ? (
        <>
          <path
            d="M5 36L31 5Q35 3 36 10V24"
            stroke="#8193aa"
            strokeWidth="1.6"
          />
          <path d="M5 36L31 5" stroke={color} strokeWidth="3" />
          <path d="M5 36L12 28" stroke="#b88656" strokeWidth="5" />
          <circle
            cx="17"
            cy="29"
            r="5"
            stroke={color}
            strokeWidth="3"
            fill="#213346"
          />
          <path d="M36 23v5" stroke="#ff6844" strokeWidth="4" />
        </>
      ) : index === 0 ? (
        <>
          <path
            d="M9 5v19a10 10 0 1 0 20 0l-3 4"
            stroke="#94a6bd"
            strokeWidth="3"
          />
          <path
            d="M31 11C17 0 22 23 11 16S6 31 16 30"
            stroke="#ff8870"
            strokeWidth="7"
          />
          <circle cx="31" cy="10" r="1" fill="#251422" />
        </>
      ) : index === 1 ? (
        <>
          <path d="M18 27Q22 39 29 31L28 28" stroke="#889aae" strokeWidth="2" />
          <ellipse
            cx="19"
            cy="17"
            rx="8"
            ry="15"
            fill="#ffc15e"
            transform="rotate(32 19 17)"
          />
          <path d="M21 9L14 20" stroke="#fff2c0" strokeWidth="4" />
          <circle cx="25" cy="8" r="2" fill="#c26911" />
        </>
      ) : (
        <>
          <circle cx="20" cy="21" r="14" fill="#9683e6" />
          <circle cx="18" cy="18" r="11" fill="#cdc5ff" />
          <circle cx="14" cy="15" r="5" fill="white" />
          <path d="M32 3v10m-5-5h10" stroke="#f6bf47" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}
export default function Fishing() {
  const s = useStore(),
    money = useMoney(),
    reduce = !!useReducedMotion();
  const [stake, bet] = useState(20),
    [gear, equip] = useState({ rod: 0, bait: 0 }),
    [menu, open] = useState<Gear>(),
    [round, set] = useState<Pick<LakeState, "cast" | "outcome" | "ended">>({}),
    [bite, signal] = useState(false),
    [ready, show] = useState(false),
    [fallback, flat] = useState(false),
    [rest, wind] = useState(false),
    [load, meter] = useState(0);
  const host = useRef<HTMLDivElement>(null),
    state = useRef<LakeState>({ reduce, rod: 0 });
  const { cast: c, outcome } = round,
    active = !!c && !outcome,
    caught = outcome === "caught",
    fight = active ? c.fight : undefined;
  const species = c ? fish[c.species] : null;
  useEffect(() => {
    state.current = { ...round, reduce, rod: gear.rod };
  }, [round, reduce, gear]);
  useEffect(() => {
    let mounted = true,
      dispose: (() => void) | undefined;
    const data = localStorage.getItem(key),
      saved = localStorage.getItem(gearKey);
    if (saved) equip(JSON.parse(saved));
    if (data) {
      const cast: Cast = { rod: 1, bait: 0, ...JSON.parse(data) };
      bet(cast.stake);
      equip({ rod: cast.rod, bait: cast.bait });
      set({ cast });
    }
    import("@/lib/lake")
      .then(({ lake }) => {
        if (mounted && host.current) {
          dispose = lake(host.current, () => state.current);
          show(true);
        }
      })
      .catch(() => {
        flat(true);
        show(true);
      });
    return () => {
      mounted = false;
      dispose?.();
    };
  }, []);
  function save(cast: Cast) {
    localStorage.setItem(key, JSON.stringify(cast));
    set({ cast });
  }
  function finish(cast: Cast, landed: boolean) {
    const saved = localStorage.getItem(key);
    if (!saved || JSON.parse(saved).start !== cast.start) return;
    localStorage.removeItem(key);
    const prize = landed ? cast.prize : { total: 0, gift: undefined };
    useStore.getState().award("Рыбалка", cast.stake, prize.total, prize.gift);
    signal(false);
    wind(true);
    set({ cast, outcome: landed ? "caught" : "miss", ended: Date.now() });
    sound(prize.total ? "win" : "lose");
  }
  useEffect(() => {
    if (!c || !active) return;
    if (c.fight) {
      const update = () => {
        const level = pressure(c, Date.now());
        meter(Math.ceil(level));
        if (level <= 0) finish(c, false);
      };
      update();
      const id = setInterval(update, 40);
      return () => clearInterval(id);
    }
    const now = Date.now();
    if (now >= deadline(c)) {
      finish(c, false);
      return;
    }
    const id = setTimeout(
      () => {
        signal(true);
        sound("step");
      },
      Math.max(0, c.bite - now),
    );
    const end = setTimeout(() => finish(c, false), deadline(c) - now);
    return () => {
      clearTimeout(id);
      clearTimeout(end);
    };
  }, [c, active]);
  useEffect(() => {
    if (!rest) return;
    const timer = setTimeout(() => wind(false), reduce ? 300 : 850);
    return () => clearTimeout(timer);
  }, [rest, reduce]);
  function play() {
    const now = Date.now();
    if (active && c) {
      if (!fight) {
        if (now < c.bite || now >= deadline(c)) {
          finish(c, false);
          return;
        }
        signal(false);
        meter(54);
        save({ ...c, fight: { progress: 0, pressure: 54, last: now } });
        sound("step");
        return;
      }
      if (pressure(c, now) <= 0) {
        finish(c, false);
        return;
      }
      const next = tug(c, now);
      if (next.pressure >= 100) {
        finish(c, false);
        return;
      }
      const updated = { ...c, fight: next };
      if (next.progress >= 100) {
        finish(updated, true);
        return;
      }
      save(updated);
      sound("tick");
      return;
    }
    if (rest || !ready || stake < 1 || !s.deduct(stake)) return;
    save(makeCast(stake, gear.rod, gear.bait, useMarket.getState().items));
    sound("roll");
  }
  const label = rest
    ? "…"
    : !ready
      ? "Загрузка…"
      : fight
        ? "Тянуть"
        : active
          ? "Подсечь"
          : stake > s.balance
            ? "Пополните баланс"
            : stake < 1
              ? "Минимум " + money(1)
              : "Забросить · " + money(stake);
  const danger = load > 76 || load < 20;
  return (
    <div className="game journey fishing">
      <h1>Рыбалка</h1>
      <div className="panel card">
        <Stake
          key={s.currency}
          value={stake}
          change={bet}
          disabled={active || rest}
        />
        <div className="rig">
          {(["rod", "bait"] as const).map((type) => (
            <button
              key={type}
              disabled={active || rest}
              onClick={() => open(type)}
              aria-haspopup="dialog"
            >
              <GearIcon type={type} index={gear[type]} />
              <span>
                <small>{type === "rod" ? "Удочка" : "Наживка"}</small>
                {(type === "rod" ? rods : baits)[gear[type]].name}
              </span>
              <ChevronDown size={15} />
            </button>
          ))}
        </div>
        <div
          className={"lakeView " + (bite ? "biting" : "")}
          ref={host}
          onClick={() => {
            if (fight || bite) play();
          }}
        >
          {fallback && <span className="floatFallback" />}
          {bite && c && (
            <div
              className="biteBar"
              style={{
                animationDuration: Math.max(0, deadline(c) - Date.now()) + "ms",
              }}
            />
          )}
          {fight && (
            <div className="catchDistance">
              До берега · {Math.ceil(100 - fight.progress)}%
            </div>
          )}
          {caught && c && c.prize.total > 0 && <Gold />}
        </div>
        <div className="fishInfo">
          {fight ? (
            <div className="lineMeter">
              <div>
                <b>Натяжение · {load}%</b>
                <span>
                  {load > 76
                    ? "Дай слабину"
                    : load < 20
                      ? "Тяни быстрее"
                      : "Тяни с паузами"}
                </span>
              </div>
              <div
                role="meter"
                aria-label="Натяжение лески"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={load}
                className="lineScale"
              >
                <span style={{ left: load + "%" }} />
              </div>
              <progress aria-label="Улов" max="100" value={fight.progress} />
            </div>
          ) : (
            <div role="status" className="catchLabel">
              {active ? (
                bite ? (
                  "Клюёт · подсекай"
                ) : (
                  "Следи за поплавком"
                )
              ) : c && outcome ? (
                <>
                  {caught && c.prize.gift && <Gift item={c.prize.gift} />}
                  <div>
                    {caught && (
                      <b>
                        {species?.kind === "gift" && c.prize.gift
                          ? "NFT · " + money(c.prize.gift.value)
                          : species?.name}
                        {species?.mult ? " · ×" + species.mult : ""}
                      </b>
                    )}
                    <span>
                      {caught && c.prize.total
                        ? describe(c.prize, money)
                        : "−" + money(c.stake)}
                    </span>
                  </div>
                </>
              ) : (
                "После подсечки нажимай «Тянуть» с паузами"
              )}
            </div>
          )}
        </div>
        <button
          className={
            "btn w-full " +
            (bite ? "catchNow" : fight && danger ? "lineAlert" : "")
          }
          onClick={play}
          disabled={
            rest || !ready || (!active && (stake < 1 || stake > s.balance))
          }
        >
          {label}
        </button>
      </div>
      {menu && (
        <Modal
          title={menu === "rod" ? "Удочка" : "Наживка"}
          close={() => open(undefined)}
        >
          {(menu === "rod" ? rods : baits).map((v, i) => (
            <button
              key={v.name}
              className="gearOption"
              aria-pressed={gear[menu] === i}
              onClick={() => {
                const next = { ...gear, [menu]: i };
                equip(next);
                localStorage.setItem(gearKey, JSON.stringify(next));
                open(undefined);
              }}
            >
              <GearIcon type={menu} index={i} />
              <span>
                <b>{v.name}</b>
                <small>{v.info}</small>
              </span>
              {gear[menu] === i && <Check size={20} />}
            </button>
          ))}
        </Modal>
      )}
    </div>
  );
}
