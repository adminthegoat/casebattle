"use client";
import Link from "@/components/FadeLink";
import { ArrowUpRight } from "lucide-react";
import Catalog from "@/components/CaseCard";
import { useMarket } from "@/lib/items";
import { useStore } from "@/lib/store";
import Gift from "@/components/Gift";
export default function Home() {
  const items = useMarket((m) => m.items),
    bright = useStore((s) => s.light);
  return (
    <>
      <section className="hero">
        {bright ? (
          <div className="parade">
            {items.slice(-5).map((x) => (
              <Gift item={x} key={x.id} />
            ))}
          </div>
        ) : (
          <div className="cover" />
        )}
        <div className="copy">
          <h1>
            Astra <em>Battle</em>
          </h1>
          <Link href="/games" className="btn">
            Выбрать игру <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <Catalog home />
    </>
  );
}
