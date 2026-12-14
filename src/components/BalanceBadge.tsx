"use client";
import { useState } from "react";
import { Plus, ChevronDown, Check } from "lucide-react";
import { useBalance } from "@/hooks/useBalance";
import { Currency, useStore } from "@/lib/store";
import { useMarket } from "@/lib/items";
import { currencies, amount, units, useMoney } from "@/lib/money";
import Modal from "./Modal";
export function Wallet({ compact = false }: { compact?: boolean }) {
  const { rates, fx } = useMarket(),
    [open, set] = useState(false),
    [raw, edit] = useState(""),
    [paid, done] = useState(0),
    s = useStore(),
    money = useMoney(),
    c = s.currency;
  const sum = Math.round(Number(raw.replace(",", ".")) * rates[c] * 100) / 100,
    valid = sum >= 1 && sum <= 100000 && /^\d+(?:[.,]\d{1,5})?$/.test(raw);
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
          set(true);
        }}
      >
        <Plus size={19} />
        {!compact && "Пополнить"}
      </button>
      {open && (
        <Modal title="Пополнение" close={() => set(false)}>
          {paid ? (
            <div role="status" className="text-center">
              <Check className="mx-auto" size={44} />
              <h2>Зачислено {money(paid)}</h2>
              <p>Баланс {money(s.balance)}</p>
              <button className="btn w-full mt-6" onClick={() => set(false)}>
                Готово
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (valid) {
                  s.addBalance(sum);
                  s.logBet("Пополнение", 0, sum);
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
                Зачислить {valid && money(sum)}
              </button>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
export default function BalanceBadge() {
  const balance = useBalance(),
    s = useStore(),
    money = useMoney();
  return (
    <div className="balance">
      <label className="picker">
        <select
          aria-label="Валюта баланса"
          value={s.currency}
          onChange={(e) => s.change(e.target.value as Currency)}
        >
          {currencies.map((c) => (
            <option key={c} value={c}>
              {c === s.currency ? money(balance) : c === "Stars" ? "Звёзды" : c}
            </option>
          ))}
        </select>
        <ChevronDown size={15} />
      </label>
      <Wallet compact />
    </div>
  );
}
