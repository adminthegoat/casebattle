"use client";
import { useStore } from "@/lib/store";
import { useMoney } from "@/lib/money";
import { Wallet } from "@/components/BalanceBadge";
import { Avatar, useProfile } from "@/components/Identity";
import ItemRarity from "@/components/ItemRarity";
import Link from "next/link";
export default function Page() {
  const s = useStore(),
    u = useProfile(),
    money = useMoney();
  return (
    <>
      <div className="between">
        <h1>Профиль</h1>
        <Link className="underline" href="/gifts">
          Каталог NFT
        </Link>
      </div>
      <div className="profile between card">
        <div className="flex items-center gap-4">
          <Avatar />
          <div>
            <h2>{u ? [u.first_name, u.last_name].join(" ") : "Гость"}</h2>
            <p>
              {u
                ? "Telegram " + (u.username ? "@" + u.username : "")
                : "Telegram пока не подключён. Прогресс хранится в браузере."}
            </p>
          </div>
        </div>
        <div>
          <p>Баланс</p>
          <h2>{money(s.balance)}</h2>
        </div>
        <Wallet />
      </div>
      <h2>Инвентарь · {s.inventory.length}</h2>
      <div className="catalog my-6">
        {s.inventory.map((x, i) => (
          <div key={i} className="card p-4 text-center">
            <ItemRarity item={x} />
            <button
              className="chip"
              onClick={() => {
                if (
                  confirm("Продать " + x.name + " за " + money(x.value) + "?")
                ) {
                  s.remove(i);
                  s.addBalance(x.value);
                  s.logBet("Продажа " + x.name, 0, x.value);
                }
              }}
            >
              Продать
            </button>
          </div>
        ))}
        {!s.inventory.length && (
          <Link className="underline" href="/cases">
            Открыть первый кейс
          </Link>
        )}
      </div>
      <h2>История</h2>
      {!s.history.length ? (
        <p>Здесь появятся игры и пополнения.</p>
      ) : (
        <div className="card mt-5">
          <table>
            <thead>
              <tr>
                {["Операция", "Ставка", "Результат"].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.history.map((b, i) => (
                <tr key={i}>
                  <td>
                    {b.game}
                    <p>{b.time}</p>
                  </td>
                  <td>{b.stake ? money(b.stake) : "—"}</td>
                  <td>
                    {b.game.startsWith("Апгрейд ·") && b.payout > 0
                      ? "NFT · "
                      : ""}
                    {money(b.payout)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
