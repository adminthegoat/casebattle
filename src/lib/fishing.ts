import { Reward } from "./reward";
export const fish = [
  { name: "Карась", mult: 1.2, color: 0xf4ad42 },
  { name: "Форель", mult: 1.6, color: 0x60c8f9 },
  { name: "Золотой карп", mult: 2.5, color: 0xff6533 },
  { name: "Лунный осётр", mult: 4, color: 0xb596ff },
];
export const biteWindow = 1650;
export type Cast = {
  start: number;
  bite: number;
  stake: number;
  species: number;
  prize: Reward;
};
export type LakeState = {
  cast?: Cast;
  outcome?: "caught" | "early" | "late";
  ended?: number;
  reduce: boolean;
};
export const key = "astra:fishing";
