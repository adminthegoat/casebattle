import { Item, colors, tiers } from "@/lib/items";
import { Gem } from "lucide-react";
import { useMoney } from "@/lib/money";
export default function ItemRarity({ item: x }: { item: Item }) {
  const money = useMoney();
  return (
    <div className="text-center py-3">
      <Gem
        className="mx-auto mb-2"
        size={52}
        color={colors[x.tier]}
        style={{ filter: "drop-shadow(0 3px 12px " + colors[x.tier] + "80)" }}
      />
      <p>{tiers[x.tier]}</p>
      <strong>
        {x.name} · {money(x.value)}
      </strong>
    </div>
  );
}
