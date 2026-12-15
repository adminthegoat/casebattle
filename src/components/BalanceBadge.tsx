"use client";
import Pay from "./Pay";
import { useState, useEffect } from "react";
import { Plus, ChevronDown, Check, Star, RussianRuble } from "lucide-react";
import { useBalance } from "@/hooks/useBalance";
import { Currency, useStore } from "@/lib/store";
import { useMarket } from "@/lib/items";
import { format, currencies, amount, units, useMoney } from "@/lib/money";
import Modal from "./Modal";
export function Wallet({ compact = false }: { compact?: boolean }) {
  const { rates, fx } = useMarket(),
    [open, set] = useState(false),
    [raw, edit] = useState(""),
    [paid, done] = useState(0),
    [stage, step] = useState(0),
    [receipt, record] = useState(""),
    s = useStore(),
    money = useMoney(),
    c = s.currency;
  const sum = Math.round(Number(raw.replace(",", ".")) * rates[c] * 100) / 100,
    valid = sum >= 1 && sum <= 100000 && /^\d+(?:[.,]\d{1,5})?$/.test(raw);
  useEffect(() => {
    if (stage !== 2) return;
    const id = setTimeout(() => step(3), 1200);
    return () => clearTimeout(id);
  }, [stage]);
  function change(u: Currency) {
    s.change(u);
    edit(String(amount(500, u)));
  }
  return (
    <>
      <button
        className={compact ? "fund" : "btn"}
        aria-label="Пополнить баланс"
        onClick={() => {
          change(c);
          done(0);
          step(0);
          set(true);
        }}
      >
        <Plus size={19} />
        {!compact && "Пополнить"}
      </button>
      {open && (
        <Modal title="Пополнение" close={() => set(false)}>
          <div
            className="fundSteps"
            role="group"
            aria-label={"Этап " + (stage + 1) + " из 4"}
          >
            {[0, 1, 2, 3].map((i) => (
              <span key={i} data-on={i <= stage} />
            ))}
          </div>
          {stage === 1 ? (
            <section className="receipt">
              <h3>Проверьте пополнение</h3>
              <div>
                <span>Валюта</span>
                <b>
                  <CurrencyIcon c={c} /> {c === "Stars" ? "Звёзды" : c}
                </b>
              </div>
              <div>
                <span>Зачислим</span>
                <b>{money(paid)}</b>
              </div>
              <div>
                <span>Комиссия</span>
                <b>{money(0)}</b>
              </div>
              <div>
                <span>Новый баланс</span>
                <b>{money(s.balance + paid)}</b>
              </div>
              <p>Игровой баланс. Реальных списаний нет.</p>
              <Pay
                confirm={() => {
                  s.award("Пополнение", 0, paid);
                  record(crypto.randomUUID().slice(0, 8).toUpperCase());
                  step(2);
                }}
              />
              <button className="w-full mt-4" onClick={() => step(0)}>
                Изменить сумму
              </button>
            </section>
          ) : stage === 2 ? (
            <div className="text-center py-8" role="status">
              <div className="checking" />
              Обновляем баланс…
            </div>
          ) : stage === 3 ? (
            <div role="status" className="text-center">
              <Check className="mx-auto" size={44} />
              <h2>Зачислено {money(paid)}</h2>
              <p>Баланс {money(s.balance)}</p>
              <p>Операция № {receipt}</p>
              <button className="btn w-full mt-6" onClick={() => set(false)}>
                Готово
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (valid) {
                  step(1);
                  done(sum);
                }
              }}
            >
              <p>Игровой баланс. Без списаний и вывода средств.</p>
              <div className="row">
                {currencies.map((x) => (
                  <button
                    type="button"
                    className="chip"
                    aria-pressed={c === x}
                    key={x}
                    onClick={() => change(x)}
                  >
                    <CurrencyIcon c={x} />
                    {x === "Stars" ? "Звёзды" : x}
                  </button>
                ))}
              </div>
              <label>
                Сумма в {units[c]}
                <input
                  autoComplete="off"
                  inputMode="decimal"
                  value={raw}
                  onChange={(e) => edit(e.target.value)}
                  aria-invalid={!valid}
                  aria-describedby="limit"
                />
              </label>
              <p id="limit">
                {valid
                  ? (fx ? "" : "Резервный курс · ") +
                    "1 TON ≈ " +
                    rates.TON.toFixed(2) +
                    " ₽ ≈ " +
                    (rates.TON / rates.Stars).toFixed(2) +
                    " Stars"
                  : "Введите от " +
                    money(1) +
                    " до " +
                    money(100000) +
                    " (до 5 знаков после запятой)"}
              </p>
              <div className="row">
                {[500, 2500, 10000].map((v) => (
                  <button
                    className="chip"
                    type="button"
                    key={v}
                    onClick={() => edit(String(amount(v, c)))}
                  >
                    {money(v)}
                  </button>
                ))}
              </div>
              <button disabled={!valid} className="btn w-full">
                Продолжить {valid && money(sum)}
              </button>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
function CurrencyIcon({ c }: { c: Currency }) {
  return (
    <span aria-hidden className={"cashIcon " + c}>
      {c === "RUB" ? (
        <RussianRuble size={15} />
      ) : c === "Stars" ? (
        <Star size={16} fill="currentColor" />
      ) : (
        <svg width="16" height="16" viewBox="0 0 20 20">
          <path
            d="M4 3H16Q19 3 17 6L10 17 3 6Q1 3 4 3M10 3V17"
            stroke="white"
            fill="none"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}
export default function BalanceBadge() {
  const [open, set] = useState(false);
  const balance = useBalance(),
    s = useStore(),
    money = useMoney();
  return (
    <div className="balance">
      <button
        className="cashPicker"
        aria-label={"Валюта баланса, " + money(balance)}
        aria-haspopup="dialog"
        onClick={() => set(true)}
      >
        <CurrencyIcon c={s.currency} />
        <span>{money(balance).split("\u00a0" + units[s.currency])[0]}</span>
        <ChevronDown size={15} />
      </button>
      {open && (
        <Modal title="Валюта баланса" close={() => set(false)}>
          {currencies.map((c) => (
            <button
              key={c}
              className="cashOption"
              aria-pressed={s.currency === c}
              onClick={() => {
                s.change(c);
                set(false);
              }}
            >
              <CurrencyIcon c={c} />
              {c === "Stars" ? "Звёзды" : c}
              <span>{format(balance, c)}</span>
              {s.currency === c && <Check size={18} />}
            </button>
          ))}
        </Modal>
      )}
      <Wallet compact />
    </div>
  );
}
