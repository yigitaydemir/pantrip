"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowRightLeft, BookOpen, Check, Clock, ShoppingCart, Snowflake, Undo2, Utensils, X } from "lucide-react";
import { Screen } from "@/components/layout/Screen";
import { DishImage } from "@/components/dishes/DishImage";
import { DishStatus, UsesStarred } from "@/components/dishes/DishStatus";
import { SwapSheet } from "@/components/dishes/SwapSheet";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useUi } from "@/components/ui/UiProvider";
import { getDish } from "@/data/dishes";
import { BASIC_NAMES, ingredientName } from "@/data/ingredients";
import { evaluateDish, ingredientStatus, missingNotOnList, recipeAmount } from "@/lib/cooking";
import { estimateNutrition } from "@/lib/nutrition";
import { useStore } from "@/state/StoreProvider";

const iconCircle = "flex size-7 shrink-0 items-center justify-center rounded-full";

// F5 Dish detail (tasks T2 and T3; swap sheet F6 and revision I3)
export function DishDetail({ dishId }: { dishId: string }) {
  const { state, addMissingToList, setSwap, undoSwap, logEvent } = useStore();
  const { showToast } = useUi();
  const [swapFor, setSwapFor] = useState<string | null>(null); // ingredient shown in the swap sheet
  const [recipeOpen, setRecipeOpen] = useState(false);
  const dish = getDish(dishId);

  if (!dish) {
    return (
      <Screen title="Dish not found" backHref="/dishes">
        <ButtonLink href="/dishes">Back to dishes</ButtonLink>
      </Screen>
    );
  }

  const evaluation = evaluateDish(state, dish);
  const nutrition = estimateNutrition(state, dish);
  const missingCount = evaluation.missingIds.length;
  // Only still-missing items that are not on the list yet can be added (I3).
  const toAdd = missingNotOnList(state, dish);

  const swapStatus = swapFor ? ingredientStatus(state, dish, swapFor) : null;
  const swapOptions = swapStatus?.kind === "missing" ? swapStatus.swapOptions : [];
  const substitutions = dish.ingredients.flatMap(({ ingredientId }) => {
    const status = ingredientStatus(state, dish, ingredientId);
    return status.kind === "swapped" ? [{ ingredientId, substituteId: status.substituteId }] : [];
  });

  const addMissing = () => {
    const added = addMissingToList(dish.id);
    showToast(`Added to your list: ${added.join(", ")}`, { label: "View list", href: "/list" });
  };

  const chooseSwap = (substituteId: string) => {
    if (!swapFor) return;
    setSwap(dish.id, swapFor, substituteId);
    showToast(`Swapped: ${ingredientName(swapFor)} → ${ingredientName(substituteId)}`);
    setSwapFor(null);
  };

  const keepMissing = () => {
    if (!swapFor) return;
    logEvent("action", `Kept ${ingredientName(swapFor)} as missing (${dish.name})`);
    showToast(`${ingredientName(swapFor)} kept as missing`);
    setSwapFor(null);
  };

  const undo = (ingredientId: string) => {
    undoSwap(dish.id, ingredientId);
    showToast(`Swap undone – ${ingredientName(ingredientId)} is missing again`);
  };

  return (
    <Screen title={dish.name} backHref="/dishes" backFrom={["home"]}>
      <DishImage dishId={dish.id} size="hero" />

      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-3 text-base text-muted">
          <span className="flex items-center gap-1">
            <Clock aria-hidden className="size-4" /> {dish.minutes} min
          </span>
          <span className="flex items-center gap-1">
            <Utensils aria-hidden className="size-4" /> {dish.servings} servings
          </span>
        </p>
        <DishStatus evaluation={evaluation} />
        <UsesStarred ids={evaluation.usesStarredIds} />
        {dish.needsPrep && dish.prepNote && (
          <p className="flex items-center gap-1.5 text-base text-muted">
            <Snowflake aria-hidden className="size-4 shrink-0" /> {dish.prepNote}
          </p>
        )}
      </div>

      {nutrition && (
        <section aria-labelledby="nutrition-title" className="rounded-3xl bg-nutrition-50 px-4 py-3">
          <h2 id="nutrition-title" className="text-base font-semibold text-ink">Estimated nutrition per serving</h2>
          <dl className="mt-2 grid grid-cols-3 gap-2 text-nutrition-800">
            <div className="flex flex-col-reverse gap-0.5">
              <dt className="text-sm">Calories</dt>
              <dd className="text-xl font-semibold tabular-nums">{nutrition.kcal} <span className="text-sm font-medium">kcal</span></dd>
            </div>
            <div className="flex flex-col-reverse gap-0.5 border-l border-nutrition-800/20 pl-3">
              <dt className="text-sm">Protein</dt>
              <dd className="text-xl font-semibold tabular-nums">{nutrition.protein} <span className="text-sm font-medium">g</span></dd>
            </div>
            <div className="flex flex-col-reverse gap-0.5 border-l border-nutrition-800/20 pl-3">
              <dt className="text-sm">Fibre</dt>
              <dd className="text-xl font-semibold tabular-nums">{nutrition.fibre} <span className="text-sm font-medium">g</span></dd>
            </div>
          </dl>
        </section>
      )}

      <Card className="p-2">
        <h2 className="px-2 pt-1 text-lg font-semibold">Ingredients</h2>
        <p className="px-2 pb-2 text-sm text-muted">Sample amounts for {dish.servings} servings, before cooking</p>
        <ul className="divide-y divide-line">
          {dish.ingredients.map((ingredient) => {
            const { ingredientId } = ingredient;
            const status = ingredientStatus(state, dish, ingredientId);
            const name = ingredientName(ingredientId);
            const amount = recipeAmount(ingredient, status);

            if (status.kind === "missing") {
              return (
                <li key={ingredientId} className="flex min-h-13 items-center gap-3 px-2">
                  <span className={`${iconCircle} bg-red-50 text-wont-eat`}>
                    <X aria-hidden className="size-4" strokeWidth={3} />
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="text-base text-ink">{name}</span>
                    <span className="text-sm text-missing">
                      {status.swapOptions.length > 0 ? "Missing · substitutes available" : "Missing"} · {amount.grams} g
                    </span>
                  </span>
                  {status.swapOptions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSwapFor(ingredientId)}
                      aria-label={`Swap ${name.toLowerCase()}`}
                      className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand-50 px-3 text-base font-semibold text-brand-800 hover:bg-brand-100"
                    >
                      <ArrowRightLeft aria-hidden className="size-4" />
                      Swap
                    </button>
                  )}
                </li>
              );
            }

            if (status.kind === "swapped") {
              // I3: "Tomato paste → Fresh tomatoes" with a tick, and the swap can be undone.
              return (
                <li key={ingredientId} className="flex min-h-13 items-center gap-3 px-2">
                  <span className={`${iconCircle} bg-brand-50 text-ready`}>
                    <Check aria-hidden className="size-4" strokeWidth={3} />
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="flex flex-wrap items-center gap-x-1 text-base text-ink">
                      {name} <ArrowRight aria-label="swapped for" className="size-4" />{" "}
                      <span className="font-semibold">{ingredientName(status.substituteId)}</span>
                    </span>
                    <span className="text-sm text-muted">{amount.grams} g</span>
                    <button
                      type="button"
                      onClick={() => undo(ingredientId)}
                      className="-ml-2 flex min-h-11 w-fit items-center gap-1 rounded-xl px-2 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink"
                    >
                      <Undo2 aria-hidden className="size-4" /> Undo swap
                    </button>
                  </span>
                </li>
              );
            }

            return (
              <li key={ingredientId} className="flex min-h-13 items-center gap-3 px-2">
                <span className={`${iconCircle} bg-brand-50 text-ready`}>
                  <Check aria-hidden className="size-4" strokeWidth={3} />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-base text-ink">{name}</span>
                  <span className="text-sm text-muted">
                    {amount.grams} g{ingredientId in BASIC_NAMES ? " · Always at home" : ""}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="sticky bottom-0 -mx-4 mt-auto flex flex-col gap-2 bg-canvas/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur">
        {missingCount > 0 &&
          (toAdd.length > 0 ? (
            <Button onClick={addMissing} icon={<ShoppingCart aria-hidden className="size-5" />}>
              Add all missing to list ({toAdd.length})
            </Button>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <Button disabled icon={<Check aria-hidden className="size-5" />}>
                All missing items are on your list
              </Button>
              <Link href="/list" className="flex min-h-11 items-center px-3 text-base font-semibold text-brand-700">
                View list
              </Link>
            </div>
          ))}
        <Button variant="secondary" onClick={() => setRecipeOpen(true)} icon={<BookOpen aria-hidden className="size-5" />}>
          See recipe
        </Button>
      </div>

      <SwapSheet
        ingredientId={swapFor}
        options={swapOptions}
        state={state}
        onChoose={chooseSwap}
        onKeepMissing={keepMissing}
        onClose={() => setSwapFor(null)}
      />
      <BottomSheet open={recipeOpen} onClose={() => setRecipeOpen(false)} title={`Recipe for ${dish.name}`} logName={`Recipe for ${dish.name}`}>
        {substitutions.length > 0 && (
          <ul className="mb-3 space-y-1 rounded-2xl bg-brand-50 p-3 text-base text-brand-800" aria-label="Chosen substitutions">
            {substitutions.map(({ ingredientId, substituteId }) => (
              <li key={ingredientId}>Use <strong>{ingredientName(substituteId).toLowerCase()}</strong> instead of {ingredientName(ingredientId).toLowerCase()}.</li>
            ))}
          </ul>
        )}
        <ol className="list-decimal space-y-3 pl-5 text-base marker:font-semibold marker:text-brand-800">
          {dish.recipeSteps.map((step) => <li key={step} className="pl-1">{step}</li>)}
        </ol>
      </BottomSheet>
    </Screen>
  );
}
