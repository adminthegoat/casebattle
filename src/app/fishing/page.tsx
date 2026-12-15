"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  fish,
  levels,
  pressure,
  tug,
  key,
  levelKey,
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
import { Gold } from "@/components/Solid";

export default function Fishing() {
  const s = useStore(),
    money = useMoney(),
    reduce = !!useReducedMotion();
  const [stake, bet] = useState(20),
    [level, choose] = useState(0),
    [round, set] = useState<Pick<LakeState, "cast" | "outcome" | "ended">>({}),
    [ready, show] = useState(false),
    [fallback, flat] = useState(false),
    [rest, wind] = useState(false),
    [load, meter] = useState(0);
  const host = useRef<HTMLDivElement>(null),
    state = useRef<LakeState>({ reduce });
  const { cast: c, outcome } = round,
    active = !!c && !outcome,
    caught = outcome === "caught",
    fight = active ? c.fight : undefined;
  const species = c ? fish[c.species] : null;
  useEffect(() => {
    state.current = { ...round, reduce };
  }, [round, reduce]);
  useEffect(() => {
    let mounted = true,
      dispose: (() => void) | undefined;
    const data = localStorage.getItem(key),
      saved = localStorage.getItem(levelKey);
    const selected = Number(saved);
    if (levels[selected]) choose(selected);
    if (data) {
      const cast: Cast = JSON.parse(data);
      if (!levels[cast.level]) cast.level = 1;
      bet(cast.stake);
      choose(cast.level);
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
    const id = setTimeout(
      () => {
        if (!localStorage.getItem(key)) return;
        meter(48);
        save({ ...c, fight: { progress: 0, pressure: 48, last: Date.now() } });
        sound("step");
      },
      Math.max(0, c.bite - Date.now()),
    );
    return () => clearTimeout(id);
  }, [c, active]);
  useEffect(() => {
    if (!rest) return;
    const timer = setTimeout(() => wind(false), reduce ? 300 : 850);
    return () => clearTimeout(timer);
  }, [rest, reduce]);
  function play() {
    const now = Date.now();
    if (active && c) {
      if (!fight) return;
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
    save(makeCast(stake, level, useMarket.getState().items));
    sound("roll");
  }
  const label = rest
    ? "…"
    : !ready
      ? "Загрузка…"
      : fight
        ? "Тянуть"
        : active
          ? "Заброс…"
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
        <div className="roadLevels" role="group" aria-label="Сложность">
          {levels.map(({ name }, i) => (
            <button
              key={name}
              aria-pressed={i === level}
              disabled={active || rest}
              onClick={() => {
                choose(i);
                localStorage.setItem(levelKey, String(i));
                set({});
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div
          className="lakeView"
          ref={host}
          onClick={() => {
            if (fight) play();
          }}
        >
          {fallback && <span className="floatFallback" />}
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
                "Готовься тянуть"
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
                levels[level].hint
              )}
            </div>
          )}
        </div>
        <button
          className={"btn w-full " + (fight && danger ? "lineAlert" : "")}
          onClick={play}
          disabled={
            rest ||
            !ready ||
            (active && !fight) ||
            (!active && (stake < 1 || stake > s.balance))
          }
        >
          {label}
        </button>
      </div>
    </div>
  );
}
