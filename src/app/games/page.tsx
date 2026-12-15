import Link from "@/components/FadeLink";
import { ArrowUpRight } from "lucide-react";
const games = [
  ["Апгрейд", "upgrader"],
  ["Ракетка", "rocket"],
  ["Мины", "mines"],
  ["Башня", "tower"],
  ["Кубик", "dice"],
  ["Монетка", "coin"],
  ["Дорога", "road"],
  ["Карточки", "cards"],
  ["Рыбалка", "fishing"],
];
export default function Page() {
  return (
    <div className="arcade">
      <div className="heading between">
        <h1>Игры</h1>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {games.map(([n, url], i) => (
          <Link
            className={url === "fishing" ? "playcard lakeCard" : "playcard"}
            href={"/" + url}
            key={n}
          >
            <div
              className="gameArt"
              style={
                url === "fishing"
                  ? { background: "none" }
                  : i >= 6
                    ? {
                        background:
                          "url(/casebattle/night.webp) " +
                          (i === 6 ? "left" : "right") +
                          " center/200% 100% no-repeat",
                        mixBlendMode: "normal",
                      }
                    : i === 1
                      ? {
                          background:
                            "url(/casebattle/rocket.webp) center/contain no-repeat",
                          mixBlendMode: "normal",
                        }
                      : {
                          backgroundPosition:
                            (i % 2) * 100 + "% " + Math.floor(i / 2) * 50 + "%",
                        }
              }
            />
            <span>{n}</span>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
    </div>
  );
}
