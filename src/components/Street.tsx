"use client";
import { useEffect, useRef, useState } from "react";
import Astro from "./Astro";
export type Frame = {
  step: number;
  hit: boolean;
  moving: boolean;
  reduce: boolean;
};
export default function Street(frame: Frame) {
  const host = useRef<HTMLDivElement>(null),
    latest = useRef(frame);
  const [fallback, show] = useState(false);
  useEffect(() => {
    latest.current = frame;
  }, [frame]);
  useEffect(() => {
    let mounted = true,
      dispose: (() => void) | undefined;
    import("@/lib/street")
      .then(({ street }) => {
        if (mounted && host.current)
          dispose = street(host.current, () => latest.current);
      })
      .catch(() => show(true));
    return () => {
      mounted = false;
      dispose?.();
    };
  }, []);
  return (
    <div ref={host} className="street" aria-hidden>
      {fallback && (
        <div className="crossing">
          <div className="curb" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={
                "lane " +
                (i === 0 && frame.step
                  ? frame.hit
                    ? "collision"
                    : "blocked"
                  : "")
              }
            >
              <span>{frame.step + i}</span>
              <div className="traffic">
                <i
                  className={
                    i === 0 && frame.step && !frame.hit ? "gate" : "car"
                  }
                />
              </div>
            </div>
          ))}
          <div className="runner" style={{ left: frame.step ? "21%" : "7%" }}>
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
  );
}
