import type { Category, Ingredient } from "./types";

export const CATEGORIES: { id: Category | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "veg", label: "Veg" },
  { id: "meat", label: "Meat" },
  { id: "dairy", label: "Dairy" },
  { id: "dry", label: "Dry goods" },
  { id: "freezer", label: "Freezer" },
  { id: "other", label: "Other" }, // custom items; the chip only shows when there are some
];

// Catalogue used for searching and adding ingredients (about 40 items).
export const INGREDIENTS: Ingredient[] = [
  // Veg
  { id: "fresh-tomatoes", name: "Fresh tomatoes", category: "veg" },
  { id: "green-pepper", name: "Green pepper", category: "veg" },
  { id: "onion", name: "Onion", category: "veg" },
  { id: "garlic", name: "Garlic", category: "veg" },
  { id: "potatoes", name: "Potatoes", category: "veg" },
  { id: "courgette", name: "Courgette", category: "veg" },
  { id: "aubergine", name: "Aubergine", category: "veg" },
  { id: "carrot", name: "Carrot", category: "veg" },
  { id: "cucumber", name: "Cucumber", category: "veg" },
  { id: "lettuce", name: "Lettuce", category: "veg" },
  { id: "spinach", name: "Spinach", category: "veg" },
  { id: "mushroom", name: "Mushrooms", category: "veg" },
  { id: "lemon", name: "Lemon", category: "veg" },
  { id: "parsley", name: "Parsley", category: "veg" },
  // Meat & fish
  { id: "chicken", name: "Chicken", category: "meat" },
  { id: "beef", name: "Beef", category: "meat" },
  { id: "fish", name: "Fish", category: "meat" },
  { id: "sausage", name: "Sausage", category: "meat" },
  // Dairy & eggs
  { id: "eggs", name: "Eggs", category: "dairy" },
  { id: "yoghurt", name: "Yoghurt", category: "dairy" },
  { id: "milk", name: "Milk", category: "dairy" },
  { id: "butter", name: "Butter", category: "dairy" },
  { id: "white-cheese", name: "White cheese", category: "dairy" },
  { id: "cheddar", name: "Cheddar", category: "dairy" },
  { id: "cream", name: "Cream", category: "dairy" },
  // Dry goods
  { id: "rice", name: "Rice", category: "dry" },
  { id: "pasta", name: "Pasta", category: "dry" },
  { id: "red-lentils", name: "Red lentils", category: "dry" },
  { id: "dried-beans", name: "Dried beans", category: "dry" },
  { id: "chickpeas", name: "Chickpeas", category: "dry" },
  { id: "bulgur", name: "Bulgur", category: "dry" },
  { id: "flour", name: "Flour", category: "dry" },
  { id: "oats", name: "Oats", category: "dry" },
  { id: "bread", name: "Bread", category: "dry" },
  { id: "tomato-paste", name: "Tomato paste", category: "dry" },
  { id: "pepper-paste", name: "Pepper paste", category: "dry" },
  { id: "chilli-flakes", name: "Chilli flakes", category: "dry" },
  // Freezer
  { id: "minced-meat", name: "Minced meat", category: "freezer" },
  { id: "frozen-peas", name: "Frozen peas", category: "freezer" },
  { id: "frozen-spinach", name: "Frozen spinach", category: "freezer" },
];

// "Always at home" basics (F7). Not in the catalogue: they are never added to the pantry.
export const BASIC_NAMES: Record<string, string> = { salt: "Salt", oil: "Oil", water: "Water" };

const byId = new Map(INGREDIENTS.map((i) => [i.id, i]));

const aliases = new Map([["yogurt", "yoghurt"]]);

// Custom ingredients (typed by the participant, not in the catalogue) are stored in the pantry
// with an id that contains their name in lower case, e.g. "custom:chicken breast".
// The same name in any letter case gives the same id, so it can never be added twice.
const CUSTOM_PREFIX = "custom:";

export function customIngredientId(typedText: string): string {
  return CUSTOM_PREFIX + typedText.trim().replace(/\s+/g, " ").toLowerCase();
}

function customIngredient(id: string): Ingredient | undefined {
  if (!id.startsWith(CUSTOM_PREFIX)) return undefined;
  const text = id.slice(CUSTOM_PREFIX.length);
  return { id, name: text.charAt(0).toUpperCase() + text.slice(1), category: "other" };
}

export function getIngredient(id: string): Ingredient | undefined {
  return byId.get(id) ?? customIngredient(id);
}

export function ingredientName(id: string): string {
  return getIngredient(id)?.name ?? BASIC_NAMES[id] ?? id;
}

/** Finds a catalogue ingredient by its name or a recognised spelling. */
export function findIngredientByName(name: string): Ingredient | undefined {
  const q = name.trim().replace(/\s+/g, " ").toLowerCase();
  const alias = aliases.get(q);
  return alias ? byId.get(alias) : INGREDIENTS.find((i) => i.name.toLowerCase() === q);
}
