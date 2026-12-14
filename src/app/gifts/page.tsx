"use client";
import { useState, useEffect } from "react";
import { useMarket } from "@/lib/items";
import { useMoney } from "@/lib/money";
import Gift, { api } from "@/components/Gift";
import Modal from "@/components/Modal";
type Model = { name: string; rarity: number };
export default function Gifts() {
  const { items, date, fresh } = useMarket(),
    money = useMoney(),
    [q, search] = useState(""),
    [id, open] = useState(""),
    [models, load] = useState<Model[]>(),
    [model, choose] = useState(""),
    [rev, sort] = useState(false),
    [key, replay] = useState(0);
  const item = items.find((x) => x.id === id),
    list = items.filter((x) =>
      x.name.toLowerCase().includes(q.toLowerCase().trim()),
    );
  useEffect(() => {
    if (!id) return;
    const ctl = new AbortController();
    fetch(api + "/models/" + id, { signal: ctl.signal })
      .then((r) => r.json())
      .then((x) => load(Array.isArray(x) ? x : []))
      .catch(() => {
        if (!ctl.signal.aborted) load([]);
      });
    return () => ctl.abort();
  }, [id, key]);
  return (
    <>
      <h1>Подарки Telegram</h1>
      <p>
        Минимум по коллекции на {date} ·{" "}
        {fresh ? "Fragment" : "Сохранённые цены"}. Включены аукционы. Цена
        конкретной модели может отличаться.
      </p>
      <div className="filters">
        <input
          type="search"
          aria-label="Поиск подарка"
          placeholder="Найти подарок"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <button className="chip" onClick={() => sort(!rev)}>
          {rev ? "Сначала дорогие" : "Сначала дешёвые"}
        </button>
      </div>
      <p className="mb-3">Коллекций · {list.length}</p>
      <div className="catalog gifts">
        {(rev ? list.reverse() : list).map((x) => (
          <button
            key={x.id}
            className="card"
            onClick={() => {
              load(undefined);
              choose("");
              open(x.id);
            }}
          >
            <Gift item={x} small />
            <strong>{x.name}</strong>
            <p>{money(x.value)}</p>
          </button>
        ))}
      </div>
      {item && (
        <Modal title={item.name} close={() => open("")}>
          <div className="text-center">
            <Gift key={model + key} item={item} play model={model} />
            <h3>От {item.ton} TON</h3>
            <p>{money(item.value)} · минимум коллекции</p>
            {models?.length ? (
              <label>
                Модель
                <select value={model} onChange={(e) => choose(e.target.value)}>
                  <option value="">Оригинал</option>
                  {models.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name} · {m.rarity}%
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <p>
                {models
                  ? "Модели недоступны. Повтори загрузку."
                  : "Загружаем модели…"}
              </p>
            )}
            <button className="btn mt-5" onClick={() => replay(key + 1)}>
              Повторить
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
