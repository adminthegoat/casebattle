"use client";
import Link from "next/link";
import Catalog, { Chest } from "@/components/CaseCard";
import { Swords, ChevronsUp, Bomb, ArrowRight, Zap } from "lucide-react";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="relative z-10">
          <small>
            <Zap size={15} fill="currentColor" /> CASEBATTLE ARCADE
          </small>
          <h1>
            Open cases.
            <br />
            <span>Own the battle.</span>
          </h1>
          <Link className="btn" href="/battle">
            <Swords size={19} />
            Start battle <ArrowRight size={18} />
          </Link>
        </div>
        <div className="art">
          <Chest index={0} />
        </div>
      </section>
      <div className="modes">
        {["Battle", "Upgrader", "Mines"].map((m, i) => {
          const Icon = [Swords, ChevronsUp, Bomb][i];
          return (
            <Link key={m} className="card mode" href={"/" + m.toLowerCase()}>
              <Icon size={42} color={["#be80ff", "#ff67aa", "#37d7bd"][i]} />
              <div>
                {m}
                <p>{["2–4 players", "Boost your items", "Find the gems"][i]}</p>
              </div>
              <ArrowRight className="ml-auto" size={18} />
            </Link>
          );
        })}
      </div>
      <Catalog home />
    </>
  );
}
