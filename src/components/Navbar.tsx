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
  LayoutGrid,
} from "lucide-react";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import BalanceBadge from "./BalanceBadge";
import { Avatar } from "./Identity";
export default function Navbar() {
  const path = usePathname(),
    s = useStore();
  useEffect(() => {
    useStore.persist.rehydrate();
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("light", s.light);
  }, [s.light]);
  return (
    <header className="nav">
      <div className="wrap between">
        <Link aria-label="CaseBattle" className="brand" href="/">
          <img src="/casebattle/mark.svg" alt="" />
          CASEBATTLE
        </Link>
        <nav>
          {["Главная", "Кейсы", "Батлы", "Апгрейд", "Мины"].map((n, i) => {
            const Icon = [LayoutGrid, Box, Swords, ChevronsUp, Bomb][i],
              href = ["/", "/cases", "/battle", "/upgrader", "/mines"][i];
            return (
              <Link
                key={n}
                aria-current={
                  (path.replace(/\/$/, "") || "/") === href ? "page" : undefined
                }
                href={href}
              >
                <Icon size={18} />
                {n}
              </Link>
            );
          })}
        </nav>
        <div className="tools">
          <button aria-label="Сменить тему" className="icon" onClick={s.toggle}>
            {s.light ? <Moon size={19} /> : <Sun size={19} />}
          </button>
          <span className="demo">ДЕМО</span>
          <BalanceBadge />
          <Link aria-label="Профиль" href="/profile">
            <Avatar />
          </Link>
        </div>
      </div>
    </header>
  );
}
