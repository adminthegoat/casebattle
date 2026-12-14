import { items } from "./items";
export function drop(rates: number[]) {
  let r = Math.random() * 100;
  let t = rates.findIndex((w) => (r -= w) < 0);
  return items[(t < 0 ? 4 : t) * 3 + Math.floor(Math.random() * 3)];
}
export function seed() {
  return crypto.randomUUID();
}
export async function hash(s: string) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    ),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
export async function roll(secret: string, client: string) {
  return (
    parseInt((await hash(secret + ":" + client)).slice(0, 13), 16) / 2 ** 52
  );
}
