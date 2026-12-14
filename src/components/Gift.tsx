"use client";
import { useEffect, useRef, useState } from "react";
import { Gift as Icon } from "lucide-react";
import { Item } from "@/lib/items";
import { useReducedMotion } from "framer-motion";
export const api = "https://api.changes.tg";
export default function Gift({
  item,
  play = false,
  model,
  small = false,
}: {
  item: Item;
  play?: boolean;
  model?: string;
  small?: boolean;
}) {
  const [ready, set] = useState(""),
    [image, loaded] = useState(""),
    [bad, fail] = useState(""),
    ref = useRef<HTMLDivElement>(null),
    reduce = useReducedMotion();
  const url = model
    ? api + "/model/" + item.id + "/" + encodeURIComponent(model)
    : api + "/original/" + item.id;
  useEffect(() => {
    if (!play || reduce || !item.id) return;
    let closed = false,
      cleanup = () => {};
    const ctl = new AbortController();
    Promise.all([
      import("lottie-web/build/player/lottie_light"),
      fetch(url + ".json", { signal: ctl.signal }).then((r) => r.json()),
    ])
      .then(([{ default: lottie }, animationData]) => {
        if (closed || !ref.current || !animationData.layers) return;
        const anim = lottie.loadAnimation({
          container: ref.current,
          renderer: "svg",
          loop: false,
          autoplay: true,
          animationData,
        });
        cleanup = () => anim.destroy();
        anim.addEventListener("DOMLoaded", () => {
          if (!closed) set(url);
        });
      })
      .catch(() => {});
    return () => {
      closed = true;
      ctl.abort();
      cleanup();
    };
  }, [play, url, reduce, item.id]);
  return (
    <span className="gift" aria-hidden>
      {image !== url && ready !== url && (
        <Icon className="loading-gift" size={40} />
      )}
      {!item.id || bad === url ? null : (
        <img
          loading={play || !small ? "eager" : "lazy"}
          src={url + ".png?size=128"}
          onLoad={() => loaded(url)}
          alt=""
          onError={() => fail(url)}
        />
      )}
      <div ref={ref} className={play && ready === url ? "playing" : ""} />
    </span>
  );
}
