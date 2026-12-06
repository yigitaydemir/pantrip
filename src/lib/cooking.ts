import type { AppState, Basic, Dish, DishIngredient, Member, RecipeAmount, TimeLimit } from "@/data/types";

export type IngredientStatus =
  | { kind: "available" }
  | { kind: "swapped"; substituteId: string }
  | { kind: "missing"; swapOptions: string[] }; // substitutes currently in the pantry

export function isInPantry(state: AppState, ingredientId: string): boolean {
  return state.pantry.some((p) => p.ingredientId === ingredientId);
}

function isBasicAtHome(state: AppState, ingredientId: string): boolean {
  return ingredientId in state.household.basics && state.household.basics[ingredientId as Basic];
}

/** Whether the household has this ingredient: in the pantry or an "Always at home" basic. */
export function hasIngredient(state: AppState, ingredientId: string): boolean {
  return isInPantry(state, ingredientId) || isBasicAtHome(state, ingredientId);
}

/** Status of one ingredient of a dish, taking swaps into account. */
export function ingredientStatus(state: AppState, dish: Dish, ingredientId: string): IngredientStatus {
  if (hasIngredient(state, ingredientId)) return { kind: "available" };

  const substituteId = state.swaps[dish.id]?.[ingredientId];
  const options = dish.ingredients.find((i) => i.ingredientId === ingredientId)?.substitutes ?? [];
  const swapOptions = options.map((option) => option.ingredientId).filter((id) => hasIngredient(state, id));
  if (substituteId && swapOptions.includes(substituteId)) return { kind: "swapped", substituteId };
  return { kind: "missing", swapOptions };
}

export function recipeAmount(ingredient: DishIngredient, status: IngredientStatus): RecipeAmount {
  if (status.kind !== "swapped") return ingredient;
  return ingredient.substitutes?.find((option) => option.ingredientId === status.substituteId) ?? ingredient;
}

/** Ingredient ids of a dish that are still missing after swaps. */
export function missingIngredientIds(state: AppState, dish: Dish): string[] {
  return dish.ingredients
    .map((i) => i.ingredientId)
    .filter((id) => ingredientStatus(state, dish, id).kind === "missing");
}

/** Ingredient ids actually used when cooking the dish (after swaps). */
export function effectiveIngredientIds(state: AppState, dish: Dish): string[] {
  return dish.ingredients.map((i) => {
    const status = ingredientStatus(state, dish, i.ingredientId);
    return status.kind === "swapped" ? status.substituteId : i.ingredientId;
  });
}

/** Members (among the given ones) who won't eat this dish because of a dislike. */
export function membersWhoWontEat(state: AppState, dish: Dish, members: Member[]): Member[] {
  const used = new Set([...effectiveIngredientIds(state, dish), ...dish.tags]);
  return members.filter((m) => m.dislikes.some((d) => used.has(normaliseDislike(d))));
}

/**
 * Missing ingredients of a dish that "Add all missing to list" would add: still missing after
 * swaps and not yet on the shopping list for this dish.
 */
export function missingNotOnList(state: AppState, dish: Dish): string[] {
  return missingIngredientIds(state, dish).filter(
    (id) => !state.shoppingList.some((item) => item.ingredientId === id && item.dishIds.includes(dish.id)),
  );
}

// ---------- Dish suggestions (F4, F5) ----------

export interface DishEvaluation {
  dish: Dish;
  missingIds: string[];
  wontEat: Member[]; // selected members who won't eat it
  usesStarredIds: string[]; // starred pantry items the dish uses ("Uses: yoghurt ★")
}

/** Members selected on F3 (Tonight). */
export function selectedMembers(state: AppState): Member[] {
  return state.household.members.filter((m) => state.tonight.memberIds.includes(m.id));
}

export function evaluateDish(state: AppState, dish: Dish): DishEvaluation {
  const starred = new Set(state.pantry.filter((p) => p.starred).map((p) => p.ingredientId));
  return {
    dish,
    missingIds: missingIngredientIds(state, dish),
    wontEat: membersWhoWontEat(state, dish, selectedMembers(state)),
    usesStarredIds: effectiveIngredientIds(state, dish).filter((id) => starred.has(id)),
  };
}

/** Whether the kitchen has the equipment the dish needs (F7 checkboxes). */
export function hasEquipmentFor(state: AppState, dish: Dish): boolean {
  return dish.equipment.every((e) => state.household.equipment[e]);
}

/**
 * The F4 list. Rules from CLAUDE.md:
 * - time ≤ chosen limit (no chip selected = any time); "No prep" hides prep dishes;
 *   dishes needing unticked equipment are hidden.
 * - Order: everyone eats before someone won't eat; within each group, fewer missing first
 *   (so "Ready" first). Ties: quicker dish first (not in CLAUDE.md, see DECISIONS.md).
 */
export function dishesForTonight(state: AppState, dishes: Dish[]): DishEvaluation[] {
  const { maxMinutes, noPrep } = state.tonight;
  return dishes
    .filter((d) => maxMinutes === null || d.minutes <= maxMinutes)
    .filter((d) => !(noPrep && d.needsPrep))
    .filter((d) => hasEquipmentFor(state, d))
    .map((d) => evaluateDish(state, d))
    .sort(
      (a, b) =>
        Number(a.wontEat.length > 0) - Number(b.wontEat.length > 0) ||
        a.missingIds.length - b.missingIds.length ||
        a.dish.minutes - b.dish.minutes,
    );
}

/** Time chips on F3, with the labels from the paper prototype. */
export const TIME_CHOICES: { minutes: TimeLimit; label: string }[] = [
  { minutes: 15, label: "15 min" },
  { minutes: 30, label: "30 min" },
  { minutes: 60, label: "60 min" },
];

/** F4 summary line, e.g. "4 people · 30 min · No prep" or "2 people · Any time". */
export function tonightSummary(state: AppState): string {
  const { memberIds, maxMinutes, noPrep } = state.tonight;
  const people = `${memberIds.length} ${memberIds.length === 1 ? "person" : "people"}`;
  const time = TIME_CHOICES.find((t) => t.minutes === maxMinutes)?.label ?? "Any time";
  return [people, time, noPrep ? "No prep" : null].filter(Boolean).join(" · ");
}

/** "Ayşe", "Ayşe and Ali", "Ayşe, Ali and Ahmet" */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** "Spicy", " mushroom " -> "spicy", "mushroom"; "Fresh tomatoes" -> "fresh-tomatoes". */
export function normaliseDislike(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, "-");
}
