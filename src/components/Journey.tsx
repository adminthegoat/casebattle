"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { CardRow } from "./CardRow";
import Astro from "./Astro";
import { Item, useMarket } from "@/lib/items";
import { useStore } from "@/lib/store";
import { useMoney } from "@/lib/money";
import { sound } from "@/lib/audio";
import Stake from "./Stake";
import { Gold, Burst } from "./Solid";

type Round = {
  stake: number;
  picks: number[];
  traps: number[];
  payout?: number;
  rewards?: (Item | null)[];
};
const lanes = [0, 1, 2, 3, 4, 5],
  deck = Array.from({ length: 9 }, (_, i) => i);
function Road({ round, busy }: { round?: Round; busy: boolean }) {
  const at = round?.picks.length ?? 0,
    hit = round?.payout === 0;
  return (
    <div className="crossing" aria-hidden>
      <div className="curb" />
      {lanes.map((i) => {
        const crash = hit && at === i + 1,
          done = i < at && !crash;
        return (
          <div
            key={i}
            className={"lane " + (done ? "blocked" : crash ? "collision" : "")}
          >
            <span>×{factor(true, i + 1).toFixed(2)}</span>
            <div className="traffic">
              {!done && <i key={crash ? "hit" : "drive"} className="car" />}
              {done && <i className="gate" />}
            </div>
          </div>
        );
      })}
      <div
        className="runner"
        style={{ "--at": ((at + 0.5) * 100) / 7 + "%" } as React.CSSProperties}
      >
        <div
          key={at}
          className={"astro " + (hit ? "flung" : busy ? "hopping" : "resting")}
        >
          <Astro />
        </div>
        {hit && (
          <span className="impact">
            <Burst />
          </span>
        )}
      </div>
    </div>
  );
}
function factor(road: boolean, n: number) {
  if (!n) return 1;
  return road ? 0.97 / 0.8 ** n : (0.97 * 36) / (((9 - n) * (8 - n)) / 2);
}
export default function Journey({ mode }: { mode: "road" | "cards" }) {
  const road = mode === "road",
    title = road ? "Дорога" : "Карточки",
    key = "astra:" + mode;
  const [stake, bet] = useState(20),
    [round, set] = useState<Round>(),
    [busy, lock] = useState(false);
  const items = useMarket((m) => m.items);
  const s = useStore(),
    money = useMoney(),
    reduce = useReducedMotion();
  const picks = round?.picks ?? [],
    n = picks.length,
    active = !!round && round.payout === undefined;
  const value = (level: number) =>
    +((round?.stake ?? stake) * factor(road, level)).toFixed(2);
  useEffect(() => {
    const data = localStorage.getItem(key);
    if (data) {
      const r: Round = JSON.parse(data);
      bet(r.stake);
      set(r);
    }
  }, [key]);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(
      () => {
        lock(false);
        sound(active ? "step" : round?.payout ? "win" : "lose");
      },
      reduce ? 0 : road ? 1050 : 710,
    );
    return () => clearTimeout(timer);
  }, [busy, active, reduce, road, round]);
  function save(r: Round) {
    if (r.payout === undefined) localStorage.setItem(key, JSON.stringify(r));
    else {
      localStorage.removeItem(key);
      const gift = r.rewards?.at(-1);
      if (r.payout && gift && !gift.cash) {
        s.addItem(gift);
        s.addBalance(r.payout - gift.value);
      } else s.addBalance(r.payout);
      s.logBet(title, r.stake, r.payout);
    }
    set(r);
  }
  function start() {
    if (active || busy || stake < 1 || !s.deduct(stake)) return;
    const traps: number[] = [];
    if (!road) {
      const pool = [...deck];
      for (let j = 0; j < 2; j++)
        traps.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
    }
    save({ stake, picks: [], traps });
    sound("roll");
  }
  function choose(i: number) {
    if (!round || busy || !active || picks.includes(i)) return;
    const lost = road ? Math.random() < 0.2 : round.traps.includes(i);
    const rewards = [...(round.rewards ?? Array(n).fill(null))];
    if (!road && !lost) {
      const total = value(n + 1);
      const affordable = items.filter((x) => x.value <= total);
      const options = affordable.slice(-8);
      const prize = options[Math.floor(Math.random() * options.length)] ?? {
        cash: true,
        name: "Баланс",
        tier: 0,
        value: total,
      };
      rewards[n] = prize;
    }
    lock(true);
    save({
      rewards,
      ...round,
      picks: [...picks, i],
      payout: lost ? 0 : n + 1 === (road ? 6 : 7) ? value(n + 1) : undefined,
    });
  }
  const cash = round?.payout;
  const latest = round?.rewards?.[n - 1];
  const gift = latest && !latest.cash && cash !== 0 ? latest : null;
  const rest = gift ? +(value(n) - gift.value).toFixed(2) : 0;
  const prizeText = gift
    ? gift.name + (rest > 0 ? " + " + money(rest) : "")
    : money(value(n));
  return (
    <div className={"game journey " + (road ? "max-w-lg" : "tableGame")}>
      <h1>{title}</h1>
      <div className="panel card">
        <Stake
          key={s.currency}
          value={stake}
          change={bet}
          disabled={active || busy}
        />
        <div className="relative">
          {road ? (
            <Road round={round} busy={busy} />
          ) : (
            <CardRow
              picks={picks}
              traps={round?.traps ?? []}
              rewards={round?.rewards ?? []}
              choose={choose}
              disabled={!active || busy}
            />
          )}
          {!busy && !!cash && <Gold />}
        </div>
        <p className="my-3" role="status">
          {busy
            ? road
              ? "Переход…"
              : "Открываем…"
            : cash !== undefined
              ? cash
                ? gift
                  ? "В инвентаре · " + prizeText
                  : "Зачислено " + money(cash)
                : "Потеряно " + money(round!.stake)
              : road
                ? "Полоса " +
                  n +
                  " / 6 · Далее ×" +
                  factor(true, n + 1).toFixed(2)
                : gift
                  ? prizeText + " · Далее ×" + factor(false, n + 1).toFixed(2)
                  : "Золото " +
                    (7 - n) +
                    " · Ловушки 2 · Далее ×" +
                    factor(false, n + 1).toFixed(2)}
        </p>
        <div className="flex gap-2">
          {active || busy ? (
            <>
              {road && (
                <button
                  className="btn grow"
                  disabled={busy}
                  onClick={() => choose(n)}
                >
                  Шаг
                </button>
              )}
              <button
                className="btn grow"
                disabled={!n || busy}
                onClick={() => {
                  if (round) {
                    save({ ...round, payout: value(n) });
                    sound("win");
                  }
                }}
              >
                {n && !busy
                  ? gift
                    ? "Забрать NFT" + (rest > 0 ? " + " + money(rest) : "")
                    : "Забрать " + money(value(n))
                  : road
                    ? "Забрать"
                    : "Выбери карту"}
              </button>
            </>
          ) : (
            <button
              className="btn w-full"
              onClick={start}
              disabled={stake < 1 || stake > s.balance}
            >
              {stake > s.balance
                ? "Пополните баланс"
                : stake < 1
                  ? "Минимум " + money(1)
                  : "Начать"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
