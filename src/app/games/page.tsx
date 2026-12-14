import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
const games = [
  ["Апгрейд", "upgrader"],
  ["Батлы", "battle"],
  ["Мины", "mines"],
  ["Башня", "tower"],
  ["Кости", "dice"],
  ["Монетка", "coin"],
];
export default function Page() {
  return (
    <div className="arcade">
      <div className="heading between">
        <h1>Игры</h1>
        <Link href="/gifts">
          Каталог NFT <ArrowUpRight size={18} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {games.map(([n, url], i) => (
          <Link className="playcard" href={"/" + url} key={n}>
            <div
              className="gameArt"
              style={{
                backgroundPosition:
                  (i % 2) * 100 + "% " + Math.floor(i / 2) * 50 + "%",
              }}
            />
            <span>{n}</span>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
    </div>
  );
}
