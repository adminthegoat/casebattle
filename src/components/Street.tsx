"use client";
import { MutableRefObject, useEffect, useRef, useState } from "react";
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
export default function Street({
  home,
  lanes,
  ...frame
}: Frame & {
  home: MutableRefObject<(done: () => void) => void>;
  lanes: Lane[];
}) {
  const host = useRef<HTMLDivElement>(null),
    ticker = useRef<HTMLDivElement>(null),
    latest = useRef(frame);
  const [fallback, show] = useState(false),
    [count, size] = useState(3);
  const [start, position] = useState(0);
  const drag = useRef<{ x: number; left: number }>();
  const pending = useRef<(() => void) | null>(null),
    anim = useRef(0),
    locked = useRef(false);
  const money = useMoney();
  useEffect(() => {
    const pan = ticker.current!;
    const target = (firstLane(frame.step, count) * pan.clientWidth) / count;
    function slide(ms: number, done = () => {}) {
      cancelAnimationFrame(anim.current);
      drag.current = undefined;
      const from = pan.scrollLeft,
        begin = performance.now();
      if (Math.abs(target - from) < 1 || frame.reduce || ms === 0) {
        pan.scrollLeft = target;
        done();
        return;
      }
      locked.current = true;
      pan.style.scrollSnapType = "none";
      pan.style.overflowX = "hidden";
      function tick(now: number) {
        const t = Math.max(0, Math.min(1, (now - begin) / ms));
        pan.scrollLeft =
          from + (target - from) * (0.5 - 0.5 * Math.cos(Math.PI * t));
        if (t < 1) anim.current = requestAnimationFrame(tick);
        else {
          locked.current = false;
          pan.style.overflowX = "";
          pan.style.scrollSnapType = "";
          done();
        }
      }
      anim.current = requestAnimationFrame(tick);
    }
    function complete() {
      const action = pending.current;
      pending.current = null;
      action?.();
    }
    home.current = (done) => {
      pending.current = done;
      slide(
        Math.min(700, 290 + Math.abs(pan.scrollLeft - target) * 0.16),
        complete,
      );
    };
    slide(frame.moving ? 810 : 0, complete);
    return () => {
      cancelAnimationFrame(anim.current);
      locked.current = false;
      pan.style.overflowX = "";
      pan.style.scrollSnapType = "";
    };
  }, [frame.step, count, frame.reduce, home]);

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

  return (
    <div
      className="trackScene"
      style={
        { "--columns": count, "--lanes": lanes.length } as React.CSSProperties
      }
    >
      <div ref={host} className="street" aria-hidden />
      <div
        className="panRoad"
        tabIndex={0}
        aria-label="Обзор дороги и наград"
        role="region"
        ref={ticker}
        onScroll={(e) =>
          position(
            Math.round(
              (e.currentTarget.scrollLeft * count) /
                e.currentTarget.clientWidth,
            ),
          )
        }
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button === 0 && !locked.current) {
            e.currentTarget.style.scrollSnapType = "none";
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
          }
        }}
        onPointerMove={(e) => {
          if (drag.current)
            e.currentTarget.scrollLeft =
              drag.current.left + drag.current.x - e.clientX;
        }}
        onLostPointerCapture={(e) => {
          drag.current = undefined;
          if (!locked.current) e.currentTarget.style.scrollSnapType = "";
        }}
        onKeyDown={(e) => {
          if (["Home", "End"].includes(e.key) && !locked.current) {
            e.preventDefault();
            e.currentTarget.scrollTo({
              left: e.key === "Home" ? 0 : e.currentTarget.scrollWidth,
              behavior: frame.reduce ? "instant" : "smooth",
            });
            return;
          }
          if (["ArrowLeft", "ArrowRight"].includes(e.key) && !locked.current) {
            e.preventDefault();
            e.currentTarget.scrollBy({
              left:
                ((e.key === "ArrowRight" ? 1 : -1) *
                  e.currentTarget.clientWidth) /
                count,
              behavior: frame.reduce ? "instant" : "smooth",
            });
          }
        }}
      >
        <div className="panSpace" aria-hidden>
          {fallback && (
            <div className="crossing">
              {Array.from({ length: lanes.length }, (_, i) => {
                const pos = i,
                  crash = pos === frame.step && frame.hit,
                  done = pos <= frame.step && !crash;
                return (
                  <div
                    key={pos}
                    className={
                      pos === 0
                        ? "curb"
                        : "lane " +
                          (done ? "blocked" : crash ? "collision" : "")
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
                style={{
                  left: ((frame.step + 0.5) * 100) / lanes.length + "%",
                }}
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
        <div className="laneRail">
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
    </div>
  );
}
