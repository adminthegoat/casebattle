"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Box,
  Swords,
  ChevronsUp,
  Bomb,
  Sun,
  Moon,
  House,
  Gift,
  Zap,
} from "lucide-react";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { refresh } from "@/lib/items";
import BalanceBadge from "./BalanceBadge";
import { Avatar } from "./Identity";
export default function Navbar() {
  const path = usePathname(),
    s = useStore();
  useEffect(() => {
    useStore.persist.rehydrate();
    refresh();
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("light", s.light);
    document.documentElement.classList.toggle("fast", s.fast);
  }, [s.light, s.fast]);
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
              className="speed"
              aria-pressed={s.fast}
              aria-label="Быстро — пропуск анимаций"
              title="Быстрый режим"
              onClick={s.setFast}
            >
              <Zap size={17} fill={s.fast ? "currentColor" : "none"} />
              <span>Быстро</span>
            </button>
            <button
              className="icon"
              aria-label="Сменить тему"
              onClick={s.toggle}
            >
              {s.light ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <BalanceBadge />
            <Link aria-label="Профиль" href="/profile">
              <Avatar />
            </Link>
          </div>
        </div>
      </header>
      <nav aria-label="Разделы">
        {["Главная", "Кейсы", "Батлы", "Апгрейд", "Мины", "NFT"].map((n, i) => {
          const Icon = [House, Box, Swords, ChevronsUp, Bomb, Gift][i],
            href = ["/", "/cases", "/battle", "/upgrader", "/mines", "/gifts"][
              i
            ],
            active = (path.replace(/\/$/, "") || "/") === href;
          return (
            <Link
              key={n}
              aria-current={active ? "page" : undefined}
              href={href}
            >
              {active && (
                <motion.span
                  layoutId="tab"
                  className="bubble"
                  transition={{ type: "spring", stiffness: 450, damping: 33 }}
                />
              )}
              <Icon size={20} />
              {n}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
