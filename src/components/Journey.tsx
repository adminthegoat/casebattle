"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import { ListOrdered } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMarket } from "@/lib/items";
import { useMoney } from "@/lib/money";
import { sound } from "@/lib/audio";
import { describe } from "@/lib/reward";
import { key, finish, levels, route, Trip } from "@/lib/road";
import Gift from "./Gift";
import Stake from "./Stake";
import Modal from "./Modal";
import { Gold, Burst } from "./Solid";
import Street from "./Street";

export default function Journey() {
  const home = useRef<(done: () => void) => void>((done) => done());
  const [returning, back] = useState(false);
  const [trip, set] = useState<Trip>(),
    [stake, bet] = useState(20),
    [busy, lock] = useState(false),
    [level, choose] = useState(1),
    [show, expand] = useState(false);
  const s = useStore(),
    items = useMarket((m) => m.items),
    money = useMoney(),
    reduce = useReducedMotion();
  const active = !!trip && !trip.end,
    n = trip?.step ?? 0,
    hit = trip?.end === "hit",
    paid = trip?.end === "paid";
  const preview = useMemo(
    () => route(items, Number.isFinite(stake) ? stake : 0, level),
    [items, stake, level],
  );
  const lanes = trip?.lanes ?? preview,
    prize = lanes[n],
    next = lanes[n + 1];
  useEffect(() => {
    const saved = localStorage.getItem(key);
    if (!saved) return;
    const old = JSON.parse(saved);
    const step = old.step ?? old.picks.length;
    if (!old.lanes && step >= finish) {
      localStorage.removeItem(key);
      useStore
        .getState()
        .award("Дорога", old.stake, old.prize.total, old.prize.gift);
      return;
    }
    const current: Trip = old.lanes
      ? old
      : {
          stake: old.stake,
          step,
          level: 0,
          lanes: route(useMarket.getState().items, old.stake, 0, {
            step,
            prize: old.prize ?? { total: (old.stake * 0.97) / 0.8 ** step },
          }),
        };
    localStorage.setItem(key, JSON.stringify(current));
    set(current);
    bet(current.stake);
    choose(current.level);
  }, []);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(
      () => {
        lock(false);
        sound(hit ? "lose" : paid ? "win" : "step");
      },
      reduce ? 0 : hit ? 1250 : 850,
    );
    return () => clearTimeout(timer);
  }, [busy, hit, paid, reduce]);
  function save(t: Trip) {
    if (t.end) {
      localStorage.removeItem(key);
      const win =
        t.end === "hit" ? { total: 0, gift: undefined } : t.lanes[t.step];
      s.award("Дорога", t.stake, win.total, win.gift);
    } else localStorage.setItem(key, JSON.stringify(t));
    set(t);
  }
  function step() {
    if (!active || busy || returning || !trip || n >= finish) return;
    back(true);
    home.current(() => {
      back(false);
      lock(true);
      save({
        ...trip,
        step: n + 1,
        end:
          Math.random() < levels[level].risk / 100
            ? "hit"
            : n + 1 === finish
              ? "paid"
              : undefined,
      });
    });
  }
  return (
    <div className="game journey avenue">
      <div className="between">
        <h1>Дорога</h1>
        <button className="allRoad" onClick={() => expand(true)}>
          <ListOrdered size={17} />
          Все шаги
        </button>
      </div>
      <div className="panel card">
        <Stake
          key={s.currency}
          value={stake}
          change={(x) => {
            set(undefined);
            bet(x);
          }}
          disabled={active || busy}
        />
        <div className="roadLevels" role="group" aria-label="Сложность">
          {levels.map((v, i) => (
            <button
              key={v.name}
              disabled={active || busy}
              aria-pressed={level === i}
              onClick={() => {
                choose(i);
                set(undefined);
              }}
            >
              {v.name}
            </button>
          ))}
        </div>
        <div className="roadStats">
          <b>
            Шаг {n} / {finish}
          </b>
          <span>Риск на шаг · {levels[level].risk}%</span>
        </div>
        <div className="boulevard">
          <Street
            home={home}
            step={n}
            hit={hit}
            moving={busy}
            reduce={!!reduce}
            lanes={lanes}
            level={level}
          />
          {!busy && paid && <Gold />}
          {busy && hit && (
            <span className="impact">
              <Burst />
            </span>
          )}
        </div>
        <div className="roadReward" role="status">
          {!busy && !hit && prize.gift && <Gift item={prize.gift} />}
          <div>
            <b>
              {returning
                ? "Возвращаемся…"
                : busy
                  ? "Переход…"
                  : hit
                    ? "Потеряно " + money(stake)
                    : n
                      ? (paid ? "Получено · " : "") + describe(prize, money)
                      : "Первый шаг · " + money(next.total)}
            </b>
            {!busy && !hit && n > 0 && (
              <small>
                {prize.gift
                  ? "Цена NFT · " + money(prize.gift.value) + " · "
                  : ""}
                Всего {money(prize.total)}
              </small>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {active || busy ? (
            <>
              <button
                disabled={busy || returning}
                className="btn grow"
                onClick={step}
              >
                Шаг
              </button>
              <button
                className="btn grow"
                disabled={busy || returning || !n}
                onClick={() => {
                  if (active && trip) {
                    save({ ...trip, end: "paid" });
                    sound("win");
                  }
                }}
              >
                Забрать {n > 0 && !busy ? money(prize.total) : ""}
              </button>
            </>
          ) : (
            <button
              className="btn w-full"
              disabled={stake < 1 || stake > s.balance}
              onClick={() => {
                if (s.deduct(stake)) {
                  save({ stake, step: 0, level, lanes: preview });
                  sound("roll");
                }
              }}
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
      {show && (
        <Modal title="Все шаги" close={() => expand(false)}>
          <div className="laneList">
            {lanes.map(
              (x, i) =>
                i > 0 && (
                  <div key={i} aria-current={i === n ? "step" : undefined}>
                    <b>{i}</b>
                    <span>×{x.multiple.toFixed(2)}</span>
                    <strong>{money(x.total)}</strong>
                    {x.gift && (
                      <small>
                        <Gift item={x.gift} small />
                        {x.gift.name} · {money(x.gift.value)}
                      </small>
                    )}
                  </div>
                ),
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
