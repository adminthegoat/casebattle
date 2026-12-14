"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import Catalog from "@/components/CaseCard";
const slides = [
  [
    "Кейс-батлы",
    "Открой кейс с соперниками. Самый дорогой предмет приносит весь банк.",
    "Создать батл",
    "battle",
  ],
  [
    "Апгрейд",
    "Выбери предмет и цель. Чем выше цена цели, тем меньше шанс на выигрыш.",
    "К апгрейду",
    "upgrader",
  ],
  [
    "Мины",
    "Открывай кристаллы и забирай выигрыш, пока не попалась мина.",
    "Играть в мины",
    "mines",
  ],
];
export default function Page() {
  const [i, set] = useState(0),
    [title, text, action, url] = slides[i];
  return (
    <>
      <section className="hero" aria-label="Режимы игры">
        <div className="cover" />
        <div className="copy" key={i} aria-live="polite">
          <h1>{title}</h1>
          <p>{text}</p>
          <Link className="btn" href={"/" + url}>
            {action}
            <ArrowUpRight size={19} />
          </Link>
        </div>
        <div className="switch">
          <button aria-label="Назад" onClick={() => set((i + 2) % 3)}>
            <ChevronLeft />
          </button>
          <span>0{i + 1} / 03</span>
          <button aria-label="Вперёд" onClick={() => set((i + 1) % 3)}>
            <ChevronRight />
          </button>
        </div>
      </section>
      <Catalog home />
    </>
  );
}
