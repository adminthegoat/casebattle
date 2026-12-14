"use client";
import { useStore } from "@/lib/store";
import ItemRarity from "@/components/ItemRarity";
export default function Page() {
  const s = useStore();
  return (
    <>
      <div className="heading">
        <h2>Balance · {s.balance}</h2>
        <button className="btn" onClick={() => s.addBalance(500)}>
          Add balance +500
        </button>
      </div>
      <h2>Inventory</h2>
      <div className="catalog my-6">
        {s.inventory.map((x, i) => (
          <button
            key={i}
            className="card p-4"
            onClick={() => {
              s.remove(i);
              s.addBalance(x.value);
            }}
          >
            <ItemRarity item={x} />
            Sell · {x.value}
          </button>
        ))}
        {!s.inventory.length && <p>No items yet</p>}
      </div>
      <h2>Bet history</h2>
      <div className="card overflow-auto mt-5">
        <table>
          <thead>
            <tr>
              {["Time", "Game", "Stake", "Payout"].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.history.map((b, i) => (
              <tr key={i}>
                <td>{b.time}</td>
                <td>{b.game}</td>
                <td>{b.stake}</td>
                <td>{b.payout}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
