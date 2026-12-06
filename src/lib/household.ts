import type { Basic, Equipment } from "@/data/types";
import { BASIC_NAMES } from "@/data/ingredients";

// Toast texts for F7 that state the effect of a change on the dish suggestions.

export const EQUIPMENT: { key: Equipment; label: string; article: string }[] = [
  { key: "oven", label: "Oven", article: "an oven" },
  { key: "stove", label: "Stove", article: "a stove" },
  { key: "microwave", label: "Microwave", article: "a microwave" },
];

export const BASICS: Basic[] = ["salt", "oil", "water"];

export function equipmentToast(key: Equipment, available: boolean): string {
  const e = EQUIPMENT.find((x) => x.key === key)!;
  return available
    ? `${e.label} ticked – dishes that need ${e.article} are shown again`
    : `${e.label} unticked – dishes that need ${e.article} are hidden`;
}
export function basicToast(key: Basic, atHome: boolean): string {
  const name = BASIC_NAMES[key];
  return atHome
    ? `${name} ticked – ${key} no longer counts as missing`
    : `${name} unticked – ${key} will count as missing`;
}
