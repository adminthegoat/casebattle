"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useMoney } from "@/lib/money";
import { useReducedMotion } from "framer-motion";
import { sound } from "@/lib/audio";
import Stake from "./Stake";
import { Fast } from "./Navbar";
import { Gem, X } from "lucide-react";
const widths = [5, 4, 3, 4, 5, 4, 3, 4, 5];
const multipliers = widths.map((_, i) =>
  widths.slice(0, i + 1).reduce((s, n) => (s * n) / (n - 1), 0.97),
);
export default function Arcade({ kind }: { kind: "tower" | "dice" | "coin" }) {
  const tower = kind === "tower",
    dice = kind === "dice",
    title = tower ? "Башня" : dice ? "Кости" : "Монетка",
    s = useStore(),
    money = useMoney(),
    reduce = useReducedMotion();
  const [stake, bet] = useState(20),
    [active, lock] = useState(false),
    [steps, set] = useState<number[]>([]),
    [traps, hide] = useState<number[]>([]),
    [choice, select] = useState(0),
    [status, message] = useState(""),
    [draw, roll] = useState<number[]>([]);
  const options = dice ? ["2–6", "7", "8–12"] : ["Орёл", "Решка"];
  const mult = dice ? (choice === 1 ? 5.82 : 2.328) : 1.94;
  const pay = (x: number) => Math.round(x * stake * 100) / 100;
  useEffect(() => {
    if (!tower) return;
    const data = localStorage.getItem("astra:tower");
    if (data) {
      const r = JSON.parse(data);
      bet(r.stake);
      hide(r.traps);
      set(r.steps);
      lock(true);
    }
  }, [tower]);
  useEffect(() => {
    if (active && tower)
      localStorage.setItem(
        "astra:tower",
        JSON.stringify({ stake, traps, steps }),
      );
  }, [active, tower, stake, traps, steps]);
  function finish(value: number, detail = "") {
    localStorage.removeItem("astra:tower");
    s.addBalance(value);
    s.logBet(title, stake, value);
    lock(false);
    sound(value ? "win" : "lose");
    message(
      detail +
        (value ? "Зачислено " + money(value) : "Потеряно " + money(stake)),
    );
  }
  function play() {
    if (active || stake < 1 || !s.deduct(stake)) return;
    lock(true);
    message("");
    set([]);
    sound("roll");
    if (tower) {
      hide(widths.map((n) => Math.floor(Math.random() * n)));
      return;
    }
    const a = dice
      ? [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]
      : [Math.floor(Math.random() * 2)];
    const total = a.reduce((sum, n) => sum + n, 0),
      out = dice ? Math.sign(total - 7) + 1 : total,
      value = out === choice ? pay(mult) : 0;
    s.addBalance(value);
    s.logBet(title, stake, value);
    setTimeout(
      () => {
        roll(a);
        lock(false);
        sound(value ? "win" : "lose");
        message(
          (dice ? "Сумма " + total : options[out]) +
            " · " +
            (value ? "Зачислено " + money(value) : "Потеряно " + money(stake)),
        );
      },
      s.fast || reduce ? 0 : 1050,
    );
  }
  function climb(k: number) {
    const row = steps.length;
    if (!active || !tower) return;
    set([...steps, k]);
    if (k === traps[row]) finish(0, "Ловушка · ");
    else if (row === 8) finish(pay(multipliers[8]), "Вершина · ");
    else sound("step");
  }
  return (
    <div className="game max-w-lg">
      <div className="between">
        <h1>{title}</h1>
        {!tower && <Fast />}
      </div>
      <p>
        {tower
          ? "Поднимайся снизу вверх. На каждом уровне одна ловушка."
          : dice
            ? "Выбери сумму двух кубиков."
            : "Выбери сторону монеты."}
      </p>
      <div className="panel card">
        <Stake key={s.currency} value={stake} change={bet} disabled={active} />
        {tower ? (
          <div className="tower">
            {widths.map((n, j) => (
              <div
                key={j}
                className={
                  active && j === steps.length ? "floor current" : "floor"
                }
              >
                <small>×{multipliers[j].toFixed(2)}</small>
                <div>
                  {Array.from({ length: n }, (_, k) => (
                    <button
                      key={k}
                      aria-label={"Уровень " + (j + 1) + ", слот " + (k + 1)}
                      disabled={!active || steps.length !== j}
                      onClick={() => climb(k)}
                    >
                      {!active && traps[j] === k ? (
                        <X />
                      ) : steps[j] === k ? (
                        <Gem />
                      ) : (
                        "·"
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className={"throw " + (active ? "throwing" : "")}>
              {!draw.length ? (
                <div
                  className="gameArt"
                  style={{
                    backgroundPosition: (dice ? "0" : "100") + "% 100%",
                  }}
                />
              ) : dice ? (
                draw.map((n, i) => (
                  <div className="die" key={i}>
                    {Array.from({ length: 9 }, (_, j) => (
                      <i
                        key={j}
                        style={{
                          opacity: [
                            [4],
                            [0, 8],
                            [0, 4, 8],
                            [0, 2, 6, 8],
                            [0, 2, 4, 6, 8],
                            [0, 2, 3, 5, 6, 8],
                          ][n - 1].includes(j)
                            ? 1
                            : 0,
                        }}
                      />
                    ))}
                  </div>
                ))
              ) : (
                <div className="coin">{options[draw[0]]}</div>
              )}
            </div>
            <div className="row">
              {options.map((v, k) => (
                <button
                  key={v}
                  className="chip"
                  disabled={active}
                  aria-pressed={choice === k}
                  onClick={() => select(k)}
                >
                  {v}
                </button>
              ))}
            </div>
            <p>Множитель ×{mult}</p>
          </>
        )}
        <p role="status" className="my-3">
          {active
            ? tower
              ? "Уровень " + (steps.length + 1)
              : "Бросок…"
            : status}
        </p>
        {active && tower ? (
          <button
            className="btn w-full"
            disabled={!steps.length}
            onClick={() => finish(pay(multipliers[steps.length - 1]))}
          >
            {steps.length
              ? "Забрать " + money(pay(multipliers[steps.length - 1]))
              : "Выбери слот"}
          </button>
        ) : (
          <button
            className="btn w-full"
            disabled={active || stake < 1 || stake > s.balance}
            onClick={play}
          >
            {stake < 1
              ? "Минимум " + money(1)
              : stake > s.balance
                ? "Пополните баланс"
                : tower
                  ? "Начать подъём"
                  : dice
                    ? "Бросить кости"
                    : "Подбросить"}
          </button>
        )}
      </div>
    </div>
  );
}
