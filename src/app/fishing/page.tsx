"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Fish, Timer } from "lucide-react";
import { fish, biteWindow, key, Cast, LakeState } from "@/lib/fishing";
import { useStore } from "@/lib/store";
import { useMarket } from "@/lib/items";
import { useMoney } from "@/lib/money";
import { sound } from "@/lib/audio";
import { describe, reward } from "@/lib/reward";
import Gift from "@/components/Gift";
import Stake from "@/components/Stake";
import { Gold } from "@/components/Solid";

export default function Fishing() {
  const s = useStore(),
    money = useMoney(),
    reduce = !!useReducedMotion();
  const [reeling, wind] = useState(false);
  const [stake, bet] = useState(20),
    [round, set] = useState<Omit<LakeState, "reduce">>({}),
    [bite, signal] = useState(false),
    [ready, show] = useState(false),
    [fallback, flat] = useState(false);
  const host = useRef<HTMLDivElement>(null),
    state = useRef<LakeState>({ reduce });
  const { cast, outcome } = round,
    active = !!cast && !outcome,
    won = outcome === "caught";
  useEffect(() => {
    state.current = { ...round, reduce };
  }, [round, reduce]);
  useEffect(() => {
    let mounted = true,
      dispose: (() => void) | undefined;
    const data = localStorage.getItem(key);
    if (data) {
      const c: Cast = JSON.parse(data);
      bet(c.stake);
      set({ cast: c });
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
  function finish(c: Cast) {
    const stored = localStorage.getItem(key);
    if (!stored || JSON.parse(stored).start !== c.start) return;
    const now = Date.now(),
      result =
        now < c.bite ? "early" : now >= c.bite + biteWindow ? "late" : "caught";
    localStorage.removeItem(key);
    useStore
      .getState()
      .award(
        "Рыбалка",
        c.stake,
        result === "caught" ? c.prize.total : 0,
        result === "caught" ? c.prize.gift : undefined,
      );
    wind(true);
    signal(false);
    set({ cast: c, outcome: result, ended: now });
    sound(result === "caught" ? "win" : "lose");
  }
  useEffect(() => {
    if (!cast || !active) return;
    const delay = cast.bite - Date.now();
    if (delay + biteWindow <= 0) {
      finish(cast);
      return;
    }
    const id = setTimeout(
      () => {
        signal(true);
        sound("step");
      },
      Math.max(0, delay),
    );
    const end = setTimeout(() => finish(cast), delay + biteWindow);
    return () => {
      clearTimeout(id);
      clearTimeout(end);
    };
  }, [active, cast]);
  useEffect(() => {
    if (!reeling) return;
    const id = setTimeout(() => wind(false), reduce ? 350 : 900);
    return () => clearTimeout(id);
  }, [reeling, reduce]);
  function play() {
    if (active && cast) {
      finish(cast);
      return;
    }
    if (reeling || !ready || stake < 1 || !s.deduct(stake)) return;
    const start = Date.now(),
      r = Math.random(),
      species = r < 0.55 ? 0 : r < 0.84 ? 1 : r < 0.97 ? 2 : 3;
    const next = {
      start,
      stake,
      bite: start + 2200 + Math.random() * 2700,
      species,
      prize: reward(useMarket.getState().items, stake * fish[species].mult),
    };
    localStorage.setItem(key, JSON.stringify(next));
    set({ cast: next });
    sound("roll");
  }
  const label = reeling
    ? "Вытягиваем…"
    : !ready
      ? "Загрузка…"
      : active
        ? "Подсечь"
        : stake > s.balance
          ? "Пополните баланс"
          : stake < 1
            ? "Минимум " + money(1)
            : "Забросить · " + money(stake);
  return (
    <div className="game journey fishing">
      <h1>Рыбалка</h1>
      <div className="panel card">
        <Stake key={s.currency} value={stake} change={bet} disabled={active} />
        <div className={"lakeView " + (bite ? "biting" : "")} ref={host}>
          {fallback && <span className="floatFallback" />}
          <div className="lakeBadge">
            <Fish size={16} />
            {won && cast
              ? fish[cast.species].name
              : active
                ? bite
                  ? "Клюёт!"
                  : "Ждём поклёвку"
                : "Тихая бухта"}
          </div>
          {bite && (
            <div
              className="biteBar"
              style={{
                animationDuration:
                  Math.min(
                    biteWindow,
                    Math.max(0, (cast?.bite ?? 0) + biteWindow - Date.now()),
                  ) + "ms",
              }}
            />
          )}
          {won && <Gold />}
        </div>
        <div role="status" className="roadReward">
          {won && cast?.prize.gift && <Gift item={cast.prize.gift} />}
          {active ? (
            bite ? (
              <b>Клюёт! Подсекай!</b>
            ) : (
              "Следи за поплавком…"
            )
          ) : won && cast ? (
            <b>
              ×{fish[cast.species].mult} · {describe(cast.prize, money)}
            </b>
          ) : outcome && cast ? (
            (outcome === "early" ? "Рано!" : "Рыба ушла.") +
            " −" +
            money(cast.stake)
          ) : (
            <>
              <Timer size={16} />
              Подсекай, когда поплавок нырнёт
            </>
          )}
        </div>
        <button
          className={"btn w-full " + (bite ? "catchNow" : "")}
          onClick={play}
          disabled={
            reeling || !ready || (!active && (stake < 1 || stake > s.balance))
          }
        >
          {label}
        </button>
        <div className="species">
          {fish.map((f) => (
            <div key={f.name}>
              <Fish color={"#" + f.color.toString(16)} size={22} />
              <span>{f.name}</span>
              <b>×{f.mult}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
