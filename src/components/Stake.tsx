"use client";
import { amount, units } from "@/lib/money";
import { useStore } from "@/lib/store";
import { useMarket } from "@/lib/items";
import { useState } from "react";
export default function Stake({
  value,
  change,
  disabled = false,
}: {
  value: number;
  change: (n: number) => void;
  disabled?: boolean;
}) {
  const c = useStore((s) => s.currency),
    rate = useMarket((m) => m.rates[c]);
  const [raw, set] = useState<string | null>(null);
  return (
    <label>
      Ставка, {units[c]}
      <input
        inputMode="decimal"
        type="number"
        min={1 / rate}
        step="any"
        value={raw ?? amount(value, c)}
        disabled={disabled}
        onBlur={() => set(null)}
        onChange={(e) => {
          set(e.target.value);
          change(Math.round(Number(e.target.value) * rate * 100) / 100);
        }}
      />
    </label>
  );
}
