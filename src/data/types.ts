// Shared data types for the Pantrip prototype.
// All data is hard-coded seed data; there is no backend.

export type Category = "veg" | "meat" | "dairy" | "dry" | "freezer" | "other"; // "other" = custom items

export interface Ingredient {
  id: string; // lowercase, e.g. "fresh-tomatoes"
  name: string; // display name, e.g. "Fresh tomatoes"
  category: Category;
}

export interface PantryItem {
  ingredientId: string;
  starred: boolean; // "use first" ★
  addedToday: boolean; // shows the "Added today" tag
}

export interface Member {
  id: string;
  name: string;
  role: string; // e.g. "partner", "daughter"
  dislikes: string[]; // ingredient ids or dish tags, e.g. "courgette", "spicy"
}

export type Equipment = "oven" | "stove" | "microwave";
export type Basic = "salt" | "oil" | "water";

export interface Household {
  members: Member[];
  equipment: Record<Equipment, boolean>;
  basics: Record<Basic, boolean>; // "Always at home" – never count as missing
}

export interface RecipeAmount {
  ingredientId: string;
  grams: number;
}

export interface DishIngredient extends RecipeAmount {
  substitutes?: readonly RecipeAmount[];
}

export interface Dish {
  id: string;
  name: string;
  minutes: number;
  servings: number;
  ingredients: DishIngredient[];
  recipeSteps: readonly string[];
  needsPrep: boolean; // needs thawing or soaking
  prepNote?: string;
  tags: string[]; // e.g. "spicy"
  equipment: Equipment[];
}

export interface ShoppingItem {
  id: string;
  name: string;
  ingredientId?: string;
  dishIds: string[]; // dishes the item is needed for (empty = added without a dish, e.g. Milk)
  checked: boolean;
}

export type TimeLimit = 15 | 30 | 60;

export interface TonightChoices {
  memberIds: string[]; // who's eating
  maxMinutes: TimeLimit | null; // null = no time chip selected ("Any time")
  noPrep: boolean;
}

// Swaps chosen on the dish detail screen: dishId -> (missing ingredientId -> substitute ingredientId)
export type Swaps = Record<string, Record<string, string>>;

export interface LogEntry {
  id: string;
  time: string; // ISO timestamp
  kind: "visit" | "action" | "start"; // "start" = Reset everything or a task start state
  screen: string; // e.g. "F2 Pantry", the screen the participant was on
  text: string;
}

export interface AppState {
  version: 1;
  pantry: PantryItem[];
  household: Household;
  shoppingList: ShoppingItem[];
  tonight: TonightChoices;
  swaps: Swaps;
  log: LogEntry[];
}
