"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight, Coins, Sparkle, X } from "lucide-react";
import { Item } from "@/lib/items";
import { useMoney } from "@/lib/money";
import Gift from "./Gift";

export function CardRow({
  picks,
  traps,
  rewards,
  disabled,
  choose,
}: {
  picks: number[];
  traps: number[];
  rewards: (Item | null)[];
  disabled: boolean;
  choose: (index: number) => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const money = useMoney();
  const scroll = (dir: number) =>
    row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8 });
  return (
    <>
      <div className="rowTools">
        <button aria-label="Предыдущие карты" onClick={() => scroll(-1)}>
          <ChevronLeft />
        </button>
        <span>Открыто {picks.length} из 9</span>
        <button aria-label="Следующие карты" onClick={() => scroll(1)}>
          <ChevronRight />
        </button>
      </div>
      <div
        className="deck"
        ref={row}
        role="group"
        aria-label="Ряд карт"
        tabIndex={0}
      >
        {Array.from({ length: 9 }, (_, i) => {
          const index = picks.indexOf(i),
            open = index >= 0,
            bad = traps.includes(i),
            reward = rewards[index];
          const label = bad
            ? "Ловушка"
            : reward?.cash
              ? money(reward.value)
              : (reward?.name ?? "Золото");
          return (
            <button
              key={i}
              disabled={disabled || open}
              aria-label={(open ? label + ", " : "") + "Карта " + (i + 1)}
              onClick={(e) => {
                e.currentTarget.scrollIntoView({
                  block: "nearest",
                  inline: "nearest",
                });
                choose(i);
              }}
            >
              <span className={"turnCard " + (open ? "revealed" : "")}>
                <span aria-hidden={open} className="back">
                  <small aria-hidden data-index={i + 1} />
                  <Sparkle fill="currentColor" />
                  <small aria-hidden data-index={i + 1} />
                </span>
                <span className={"obverse " + (bad ? "trap" : "")}>
                  {open &&
                    (bad ? (
                      <X />
                    ) : (
                      <>
                        {reward && !reward.cash ? (
                          <Gift item={reward} small />
                        ) : (
                          <Coins />
                        )}
                        <b>{label}</b>
                      </>
                    ))}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
