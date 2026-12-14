"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  Gamepad2,
  UserRound,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Zap,
} from "lucide-react";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { refresh } from "@/lib/items";
import { sound } from "@/lib/audio";
import BalanceBadge from "./BalanceBadge";
export function Fast() {
  const s = useStore();
  return (
    <button
      className="speed"
      aria-pressed={s.fast}
      aria-label="Быстро — пропуск анимаций"
      title="Быстрый режим"
      onClick={s.setFast}
    >
      <Zap size={17} fill={s.fast ? "currentColor" : "none"} />
      <span>Быстро</span>
    </button>
  );
}
export default function Navbar() {
  const path = usePathname().replace(/\/$/, "") || "/",
    s = useStore();
  useEffect(() => {
    useStore.persist.rehydrate();
    refresh();
    const tap = (e: MouseEvent) => {
      if (
        e
          .composedPath()
          .some((node) => node instanceof Element && node.matches("button,a"))
      )
        sound("click");
    };
    document.addEventListener("click", tap);
    return () => document.removeEventListener("click", tap);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("light", s.light);
    document.documentElement.classList.toggle("fast", s.fast);
  }, [s.light, s.fast]);
  const current = ["/", "/cases"].includes(path)
    ? 0
    : path === "/profile" || path === "/gifts"
      ? 2
      : 1;
  return (
    <>
      <header>
        <div className="wrap between">
          <Link className="brand" href="/" aria-label="Astra Battle">
            <img src="/casebattle/mark.svg" alt="" />
            <span>Astra Battle</span>
          </Link>
          <div className="tools">
            <button
              className="icon"
              aria-label="Звуки"
              title="Звуки"
              aria-pressed={s.sound}
              onClick={s.toggleSound}
            >
              {s.sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            <button
              className="icon"
              aria-label="Сменить тему"
              title="Сменить тему"
              onClick={s.toggle}
            >
              {s.light ? <Moon size={19} /> : <Sun size={19} />}
            </button>
            <BalanceBadge />
          </div>
        </div>
      </header>
      <nav aria-label="Разделы">
        {["Главная", "Игры", "Профиль"].map((name, i) => {
          const Icon = [House, Gamepad2, UserRound][i];
          return (
            <Link
              key={name}
              aria-current={i === current ? "page" : undefined}
              href={["/", "/games", "/profile"][i]}
            >
              {current === i && (
                <motion.span
                  className="bubble"
                  layoutId="tab"
                  transition={{ type: "spring", stiffness: 310, damping: 31 }}
                />
              )}
              <Icon size={21} />
              {name}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
