"use client";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import Catalog from "@/components/CaseCard";
import { useMarket } from "@/lib/items";
import Gift from "@/components/Gift";
export default function Home() {
  const items = useMarket((m) => m.items);
  return (
    <>
      <section className="hero">
        <div className="cover" />
        <div className="copy">
          <h1>
            Astra <em>Battle</em>
          </h1>
          <p>Открывай кейсы с подарками Telegram и собирай свою коллекцию.</p>
          <Link href="/battle" className="btn">
            Создать батл <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <Catalog home />
      <Link className="showcase between card" href="/gifts">
        <div>
          <h2>Подарки Telegram</h2>
          <p>{items.length} коллекций NFT</p>
        </div>
        <div className="flex items-center">
          {items.slice(-5).map((x) => (
            <Gift key={x.id} item={x} small />
          ))}
          <ArrowRight className="ml-2" />
        </div>
      </Link>
    </>
  );
}
