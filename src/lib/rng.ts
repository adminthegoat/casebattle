import type { Box } from "./cases";
export function drop({ pool, odds: rates }: Box) {
  let r = Math.random() * 100;
  let t = rates.findIndex((w) => (r -= w) < 0);
  return pool[t < 0 ? pool.length - 1 : t];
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
