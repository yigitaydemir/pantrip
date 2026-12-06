"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { DishImage } from "@/components/dishes/DishImage";
import { Card } from "@/components/ui/Card";
import { SearchField } from "@/components/ui/SearchField";
import { DISHES } from "@/data/dishes";
import { matchesQuery } from "@/lib/search";
import { estimateNutrition } from "@/lib/nutrition";
import { useStore } from "@/state/StoreProvider";

export function DishSearch({ fromHome = false, children }: { fromHome?: boolean; children?: ReactNode }) {
  const router = useRouter();
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const matches = DISHES.filter((dish) => matchesQuery(dish.name, query));
  const dishHref = (id: string) => `/dishes/${id}${fromHome ? "?from=home" : ""}`;

  return (
    <>
      <SearchField
        value={query}
        onChange={setQuery}
        onEnter={() => {
          if (matches.length === 1) router.push(dishHref(matches[0].id));
        }}
        label="Search dishes"
        placeholder="Search dishes…"
      />
      {!searching && children}
      {searching && (
        <Card className="px-4 py-2">
          {matches.length === 0 ? (
            <p className="py-3 text-muted" role="status">No dishes match “{query.trim()}”.</p>
          ) : (
            <ul className="divide-y divide-line" aria-label="Matching dishes">
              {matches.map((dish) => {
                const nutrition = estimateNutrition(state, dish);
                return (
                  <li key={dish.id}>
                    <Link href={dishHref(dish.id)} className="flex min-h-14 items-center gap-3 rounded-xl py-2 hover:bg-canvas">
                      <DishImage dishId={dish.id} size="small" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="font-semibold text-ink">{dish.name}</span>
                        <span className="flex flex-wrap gap-x-2 text-sm text-muted">
                          <span>{dish.minutes} min</span>
                          {nutrition && <span className="text-nutrition-800">≈ {nutrition.kcal} kcal/serving</span>}
                        </span>
                      </span>
                      <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}
    </>
  );
}
