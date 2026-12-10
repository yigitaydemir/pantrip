import type { AppState, Dish } from "@/data/types";
import { ingredientStatus, recipeAmount } from "./cooking";

type NutrientValues = readonly [kcal: number, protein: number, fibre: number];

// Values per 100 g. Comments identify the corresponding USDA FoodData Central SR Legacy records.
const reference: Record<string, NutrientValues> = {
  bread: [252, 12.45, 6], // 172688, whole-wheat bread
  chicken: [108, 20.32, 0], // 171509, skinless breast with added solution, raw
  "chilli-flakes": [318, 12.01, 27.2], // 170932, ground red pepper
  courgette: [17, 1.21, 1], // 169291, raw zucchini
  "dried-beans": [333, 23.36, 15.2], // 175202, dry white beans
  eggs: [143, 12.56, 0], // 171287
  "fresh-tomatoes": [18, 0.88, 1.2], // 170457
  garlic: [149, 6.36, 2.1], // 169230
  "green-pepper": [20, 0.86, 1.7], // 170427
  "minced-meat": [215, 18.59, 0], // 171796, ground beef, 85% lean, raw
  oil: [884, 0, 0], // 171413, olive oil
  onion: [40, 1.1, 1.7], // 170000
  pasta: [371, 13.04, 3.2], // 169736, enriched dry pasta
  "pepper-paste": [119, 4.3, 6.1], // Öncü mild pepper paste, reported package values
  potatoes: [77, 2.05, 2.1], // 170026, raw with skin
  "red-lentils": [358, 23.91, 10.8], // 174284, dry pink or red lentils
  rice: [365, 7.13, 1.3], // 169756, dry unenriched long-grain white rice
  salt: [0, 0, 0], // 173468
  "tomato-paste": [82, 4.32, 4.1], // 170459
  "white-cheese": [265, 14.21, 0], // 173420, feta
  yoghurt: [61, 3.47, 0], // 171284, plain whole-milk yoghurt
};

/** Estimate the nutrients in one serving of the complete recipe, including effective swaps. */
export function estimateNutrition(state: AppState, dish: Dish) {
  let kcal = 0;
  let protein = 0;
  let fibre = 0;

  for (const ingredient of dish.ingredients) {
    const status = ingredientStatus(state, dish, ingredient.ingredientId);
    const amount = recipeAmount(ingredient, status);
    const values = reference[amount.ingredientId];
    if (!values) return null;

    const portion = amount.grams / (100 * dish.servings);
    kcal += values[0] * portion;
    protein += values[1] * portion;
    fibre += values[2] * portion;
  }

  return { kcal: Math.round(kcal), protein: Math.round(protein), fibre: Math.round(fibre) };
}
