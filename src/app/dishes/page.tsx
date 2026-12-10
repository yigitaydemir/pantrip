"use client";

import Link from "next/link";
import { ChevronRight, Clock, Snowflake } from "lucide-react";
import { Screen } from "@/components/layout/Screen";
import { DishImage } from "@/components/dishes/DishImage";
import { DishSearch } from "@/components/dishes/DishSearch";
import { DishStatus, UsesStarred } from "@/components/dishes/DishStatus";
import { AppliedDislikes } from "@/components/household/AppliedDislikes";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DISHES } from "@/data/dishes";
import { dishesForTonight, selectedMembers, tonightSummary } from "@/lib/cooking";
import { estimateNutrition } from "@/lib/nutrition";
import { useStore } from "@/state/StoreProvider";

// F4 Dishes (task T2). Filtering and ordering rules live in dishesForTonight().
export default function DishesPage() {
  const { state } = useStore();
  const results = dishesForTonight(state, DISHES);

  const recommendations = (
    <>
      <Link
        href="/tonight"
        className="-mt-1 flex min-h-11 items-center gap-2 rounded-2xl bg-surface px-4 text-base text-ink ring-1 ring-line"
      >
        <span className="flex-1">{tonightSummary(state)}</span>
        <span className="text-sm font-semibold text-brand-700">Change</span>
      </Link>

      <Card className="px-4 py-2">
        <AppliedDislikes members={selectedMembers(state)} from="dishes" />
      </Card>

      {results.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="text-muted">
            No dishes match your choices. Try more time, turn off “No prep”, or check the kitchen equipment in My
            household.
          </p>
          <ButtonLink href="/tonight" variant="secondary" fullWidth={false}>
            Change choices
          </ButtonLink>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {results.map((evaluation) => {
            const { dish } = evaluation;
            const nutrition = estimateNutrition(state, dish);
            return (
              <li key={dish.id}>
                <Link href={`/dishes/${dish.id}`} className="block rounded-3xl">
                  <Card className="flex items-start gap-3 p-3 hover:bg-brand-50/40">
                    <DishImage dishId={dish.id} />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex items-start gap-2">
                        <h2 className="flex-1 text-lg leading-snug font-semibold text-ink">{dish.name}</h2>
                        <ChevronRight aria-hidden className="mt-1 size-5 shrink-0 text-muted/60" />
                      </div>
                      <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
                        <span className="flex items-center gap-1">
                          <Clock aria-hidden className="size-4" /> {dish.minutes} min
                        </span>
                        {nutrition && <span className="text-nutrition-800">≈ {nutrition.kcal} kcal/serving</span>}
                        {dish.needsPrep && (
                          <span className="flex items-center gap-1">
                            <Snowflake aria-hidden className="size-4" /> Needs prep
                          </span>
                        )}
                      </p>
                      <DishStatus evaluation={evaluation} />
                      <UsesStarred ids={evaluation.usesStarredIds} />
                    </div>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );

  return (
    <Screen title="Dishes" backHref="/tonight">
      <DishSearch>{recommendations}</DishSearch>
    </Screen>
  );
}
