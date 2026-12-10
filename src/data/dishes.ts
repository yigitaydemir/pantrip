import type { Dish } from "./types";

// Seed dishes from CLAUDE.md. Do not change without checking the four test tasks.
// "oil" and "salt" are "Always at home" basics, so they never count as missing while ticked on F7.
export const DISHES: Dish[] = [
  {
    id: "menemen",
    name: "Menemen",
    minutes: 15,
    servings: 4,
    ingredients: [
      { ingredientId: "eggs", grams: 300 },
      { ingredientId: "fresh-tomatoes", grams: 400 },
      { ingredientId: "green-pepper", grams: 160 },
      { ingredientId: "onion", grams: 100 },
      { ingredientId: "oil", grams: 20 },
      { ingredientId: "salt", grams: 2 },
    ],
    recipeSteps: [
      "Dice the onion, green pepper and tomatoes. Soften the onion and pepper in oil in a frying pan.",
      "Stir in the tomatoes and a little salt. Simmer until the tomatoes have broken down.",
      "Add the beaten eggs and stir gently over low heat until the eggs are set.",
    ],
    needsPrep: false,
    tags: [],
    equipment: ["stove"],
  },
  {
    id: "chicken-saute",
    name: "Chicken sauté",
    minutes: 25,
    servings: 4,
    ingredients: [
      { ingredientId: "chicken", grams: 600 },
      { ingredientId: "yoghurt", grams: 200 },
      {
        ingredientId: "tomato-paste",
        grams: 30,
        substitutes: [
          { ingredientId: "fresh-tomatoes", grams: 200 },
          { ingredientId: "pepper-paste", grams: 30 },
        ],
      },
      { ingredientId: "bread", grams: 200 },
      { ingredientId: "onion", grams: 120 },
      { ingredientId: "oil", grams: 20 },
    ],
    recipeSteps: [
      "Dice the chicken and onion. Soften the onion in oil, then add the chicken and sauté it.",
      "Stir in the tomato paste or the substitute shown in your ingredients. Simmer until the sauce thickens and the chicken reaches 74°C (165°F) on a food thermometer.",
      "Serve with yoghurt and bread.",
    ],
    needsPrep: false,
    tags: [],
    equipment: ["stove"],
  },
  {
    id: "stuffed-courgette",
    name: "Stuffed courgette",
    minutes: 30,
    servings: 4,
    ingredients: [
      { ingredientId: "courgette", grams: 720 },
      { ingredientId: "rice", grams: 180 },
      { ingredientId: "onion", grams: 120 },
      { ingredientId: "fresh-tomatoes", grams: 250 },
    ],
    recipeSteps: [
      "Heat the oven to 200°C (400°F). Halve the courgettes lengthwise and scoop out the centres.",
      "Mix cooked rice with diced onion, tomatoes and the scooped-out courgette. Fill the halves with the mixture.",
      "Place in a baking dish with a little water at the bottom. Bake until the courgettes are tender.",
    ],
    needsPrep: false,
    tags: [],
    equipment: ["oven"],
  },
  {
    id: "spicy-lentil-soup",
    name: "Spicy lentil soup",
    minutes: 30,
    servings: 4,
    ingredients: [
      { ingredientId: "red-lentils", grams: 240 },
      { ingredientId: "onion", grams: 120 },
      { ingredientId: "chilli-flakes", grams: 3 },
    ],
    recipeSteps: [
      "Rinse the lentils. Put them in a pot with chopped onion and enough water to cover generously.",
      "Bring to a boil, then simmer until the lentils are soft. Stir in the chilli flakes to taste.",
      "Blend for a smooth soup or serve it as it is.",
    ],
    needsPrep: false,
    tags: ["spicy"],
    equipment: ["stove"],
  },
  {
    id: "potato-omelette",
    name: "Potato omelette",
    minutes: 20,
    servings: 4,
    ingredients: [
      { ingredientId: "potatoes", grams: 440 },
      { ingredientId: "eggs", grams: 300 },
      { ingredientId: "onion", grams: 100 },
      { ingredientId: "white-cheese", grams: 100 },
      { ingredientId: "oil", grams: 20 },
      { ingredientId: "salt", grams: 2 },
    ],
    recipeSteps: [
      "Dice the potatoes and onion. Cook them in oil in a frying pan until the potatoes are tender.",
      "Beat the eggs with a little salt. Pour them into the pan and crumble the white cheese over the top.",
      "Cook over low heat until the eggs are set throughout.",
    ],
    needsPrep: false,
    tags: [],
    equipment: ["stove"],
  },
  {
    id: "pasta-with-yoghurt",
    name: "Pasta with yoghurt",
    minutes: 20,
    servings: 4,
    ingredients: [
      { ingredientId: "pasta", grams: 360 },
      { ingredientId: "yoghurt", grams: 300 },
      { ingredientId: "garlic", grams: 10 },
    ],
    recipeSteps: [
      "Cook the pasta according to the packet and drain it.",
      "Crush the garlic and stir it into the yoghurt.",
      "Spoon the garlic yoghurt over the pasta and serve.",
    ],
    needsPrep: false,
    tags: [],
    equipment: ["stove"],
  },
  {
    id: "kofte-with-rice",
    name: "Köfte with rice",
    minutes: 40,
    servings: 4,
    ingredients: [
      { ingredientId: "minced-meat", grams: 550 },
      { ingredientId: "onion", grams: 100 },
      { ingredientId: "rice", grams: 240 },
      { ingredientId: "bread", grams: 70 },
    ],
    recipeSteps: [
      "Thaw the mince in the fridge. Cook the rice according to the packet.",
      "Mix the mince with finely grated onion and crumbled bread. Shape the mixture into small patties.",
      "Pan-cook the patties, turning them once. Check the centre with a food thermometer. Use 71°C (160°F) for ground beef or lamb and 74°C (165°F) for ground poultry. Serve with the rice.",
    ],
    needsPrep: true,
    prepNote: "Mince is frozen and needs thawing",
    tags: [],
    equipment: ["stove"],
  },
  {
    id: "bean-stew",
    name: "Bean stew",
    minutes: 60,
    servings: 4,
    ingredients: [
      { ingredientId: "dried-beans", grams: 260 },
      { ingredientId: "onion", grams: 140 },
      { ingredientId: "pepper-paste", grams: 60 },
      { ingredientId: "rice", grams: 200 },
    ],
    recipeSteps: [
      "Soak and cook the dried beans according to the packet, including any boiling instructions.",
      "Simmer the cooked beans with chopped onion, pepper paste and enough fresh water to make a stew.",
      "Cook the rice separately according to the packet and serve it with the stew.",
    ],
    needsPrep: true,
    prepNote: "Beans need soaking",
    tags: [],
    equipment: ["stove"],
  },
];

export function getDish(id: string): Dish | undefined {
  return DISHES.find((d) => d.id === id);
}
