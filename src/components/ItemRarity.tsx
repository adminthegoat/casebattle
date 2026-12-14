import { Item, tiers } from "@/lib/items";
import { useMoney } from "@/lib/money";
import Gift from "./Gift";
export default function ItemRarity({
  item: x,
  play = false,
}: {
  item: Item;
  play?: boolean;
}) {
  const money = useMoney();
  return (
    <div className="text-center py-3">
      <Gift item={x} play={play} />
      <p>{x.cash ? "Начисление" : tiers[x.tier]}</p>
      <strong>
        {x.name} · {money(x.value)}
      </strong>
    </div>
  );
}
