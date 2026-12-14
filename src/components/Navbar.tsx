"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  Box,
  Swords,
  ChevronsUp,
  Bomb,
  Sun,
  Moon,
  UserRound,
  House,
} from "lucide-react";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import BalanceBadge from "./BalanceBadge";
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
    <header>
      <div className="wrap flex items-center justify-between flex-wrap">
        <Link className="brand" href="/">
          <Boxes color="#bf73ff" size={32} />
          CASE<span>BATTLE</span>
        </Link>
        <nav>
          {["Home", "Cases", "Battle", "Upgrader", "Mines"].map((n, i) => {
            const Icon = [House, Box, Swords, ChevronsUp, Bomb][i],
              href = i ? "/" + n.toLowerCase() : "/";
            return (
              <Link
                key={n}
                className={
                  (path.replace(/\/$/, "") || "/") === href ? "active" : ""
                }
                href={href}
              >
                <Icon size={17} />
                {n}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3">
          <button aria-label="Toggle theme" onClick={s.toggle}>
            {s.light ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <BalanceBadge />
          <Link aria-label="Profile" href="/profile" className="avatar">
            <UserRound size={20} />
          </Link>
        </div>
      </div>
    </header>
  );
}
