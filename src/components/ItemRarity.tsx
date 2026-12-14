import { Item, colors, tiers } from "@/lib/items";
import { Gem } from "lucide-react";
export default function ItemRarity({ item: x }: { item: Item }) {
  return (
    <div className="text-center p-3" style={{ color: colors[x.tier] }}>
      <Gem
        className="mx-auto mb-2"
        size={44}
        style={{ filter: "drop-shadow(0 0 12px currentColor)" }}
      />
      <small>{tiers[x.tier]}</small>
      <div>
        {x.name} · {x.value}
      </div>
    </div>
  );
}
