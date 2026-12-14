"use client";
import { useState } from "react";
import { Plus, ChevronDown, Check } from "lucide-react";
import { useBalance } from "@/hooks/useBalance";
import { Currency, useStore } from "@/lib/store";
import { currencies, amount, rates, units, useMoney } from "@/lib/money";
import Modal from "./Modal";
export function Wallet({ compact = false }: { compact?: boolean }) {
  const [open, set] = useState(false),
    [raw, edit] = useState(""),
    [paid, done] = useState(0),
    s = useStore(),
    money = useMoney(),
    c = s.currency;
  const sum = Number(raw.replace(",", ".")) * rates[c],
    valid =
      sum >= 1 &&
      sum <= 100000 &&
      Math.abs(sum * 100 - Math.round(sum * 100)) < 1e-6;
  function change(u: Currency) {
    s.change(u);
    edit(String(amount(500, u)));
  }
  return (
    <>
      <button
        className={compact ? "fund" : "btn"}
        aria-label="Пополнить демобаланс"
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
        <Modal title="Демопополнение" close={() => set(false)}>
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
              <p>Деньги не списываются. Вывести демобаланс нельзя.</p>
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
                  ? "Демо-курс · 1 TON = 200 ₽ = 100 Stars"
                  : "Введите от " +
                    money(1) +
                    " до " +
                    money(100000) +
                    " с точностью до копейки"}
              </p>
              <div className="row">
                {[100, 500, 1000].map((v) => (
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
          aria-label="Валюта демобаланса"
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
