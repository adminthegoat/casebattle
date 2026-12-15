"use client";
import { useEffect, useRef, useState } from "react";
import { firstLane, visibleCount, Lane } from "@/lib/road";
import { useMoney } from "@/lib/money";
import Astro from "./Astro";
import Gift from "./Gift";
export type Frame = {
  step: number;
  hit: boolean;
  moving: boolean;
  reduce: boolean;
  level: number;
};
export default function Street({ lanes, ...frame }: Frame & { lanes: Lane[] }) {
  const host = useRef<HTMLDivElement>(null),
    ticker = useRef<HTMLDivElement>(null),
    latest = useRef(frame);
  const [fallback, show] = useState(false),
    [count, size] = useState(3);
  const money = useMoney();
  useEffect(() => {
    latest.current = frame;
  }, [frame]);
  useEffect(() => {
    let mounted = true,
      dispose: (() => void) | undefined;
    const el = host.current!;
    const observe = new ResizeObserver(() =>
      size(visibleCount(el.clientWidth)),
    );
    observe.observe(el);
    import("@/lib/street")
      .then(({ street }) => {
        if (mounted && ticker.current)
          dispose = street(el, () => latest.current, ticker.current);
      })
      .catch(() => show(true));
    return () => {
      mounted = false;
      observe.disconnect();
      dispose?.();
    };
  }, []);
  const start = firstLane(frame.step, count);
  return (
    <div
      className="trackScene"
      style={{ "--columns": count } as React.CSSProperties}
    >
      <div ref={host} className="street" aria-hidden>
        {fallback && (
          <div className="crossing">
            {Array.from({ length: count }, (_, i) => {
              const pos = start + i,
                crash = pos === frame.step && frame.hit,
                done = pos <= frame.step && !crash;
              return (
                <div
                  key={pos}
                  className={
                    pos === 0
                      ? "curb"
                      : "lane " + (done ? "blocked" : crash ? "collision" : "")
                  }
                >
                  <div className="traffic">
                    {pos !== 0 && <i className={done ? "gate" : "car"} />}
                  </div>
                </div>
              );
            })}
            <div
              className="runner"
              style={{ left: ((frame.step - start + 0.5) * 100) / count + "%" }}
            >
              <div
                key={frame.step}
                className={
                  "astro " +
                  (frame.hit ? "flung" : frame.moving ? "hopping" : "resting")
                }
              >
                <Astro />
              </div>
            </div>
          </div>
        )}
      </div>
      <div
        className="laneRail"
        ref={ticker}
        style={
          fallback
            ? { transform: "translateX(" + (-start * 100) / count + "%)" }
            : undefined
        }
      >
        {lanes.map((x, i) => (
          <div
            key={i}
            aria-hidden={i < start || i >= start + count}
            className={
              "laneTag " +
              (i === frame.step
                ? frame.hit
                  ? "failed"
                  : "here"
                : i === frame.step + 1
                  ? "ahead"
                  : "")
            }
          >
            {i === 0 ? (
              <strong>Старт</strong>
            ) : (
              <>
                <span>
                  {i} <b>×{x.multiple.toFixed(2)}</b>
                </span>
                <strong>{money(x.total)}</strong>
                {x.gift && (
                  <small title={x.gift.name}>
                    <Gift item={x.gift} small />
                    <span>NFT · {money(x.gift.value)}</span>
                  </small>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
