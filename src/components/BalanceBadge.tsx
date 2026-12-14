import { useBalance } from "@/hooks/useBalance";
import { Plus, Coins } from "lucide-react";
import Link from "next/link";
export default function BalanceBadge() {
  return (
    <Link className="badge" href="/profile">
      <Coins size={17} color="#ffca55" />
      {useBalance().toLocaleString("en-US", { minimumFractionDigits: 2 })}
      <Plus size={19} className="plus" />
    </Link>
  );
}
