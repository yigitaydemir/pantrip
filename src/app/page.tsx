"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSecretTaps } from "@/components/useSecretTaps";
import { ArrowRight, BellRing, ChevronRight, Settings } from "lucide-react";
import { DishImage } from "@/components/dishes/DishImage";
import { DishSearch } from "@/components/dishes/DishSearch";
import { Screen } from "@/components/layout/Screen";
import { usePantryActions } from "@/components/pantry/usePantryActions";
import { Card } from "@/components/ui/Card";
import { StarIcon, StarToggle } from "@/components/ui/Star";
import { useUi } from "@/components/ui/UiProvider";
import { ingredientName } from "@/data/ingredients";
import { useStore } from "@/state/StoreProvider";

// F1 Home (revision I5: "Use soon" lists exactly the starred pantry items)
export default function HomePage() {
  const { state } = useStore();
  const pantry = usePantryActions();
  const { showUnderDevelopment } = useUi();
  const router = useRouter();
  const openFacilitator = useSecretTaps(() => router.push("/facilitator"));

  const starred = state.pantry
    .filter((p) => p.starred)
    .sort((a, b) => ingredientName(a.ingredientId).localeCompare(ingredientName(b.ingredientId)));

  return (
    <Screen
      title={
        // Hidden facilitator access: 5 taps within 2 s on the greeting. Deliberately no
        // button role, cursor, highlight or text selection, so participants notice nothing.
        <span onClick={openFacilitator} className="select-none">
          Good evening
        </span>
      }
      tabBar
      headerRight={
        // Revision: visible text label next to the gear (one participant looked for it elsewhere).
        <Link
          href="/household"
          className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-base font-semibold text-ink hover:bg-black/5"
        >
          <Settings aria-hidden className="size-6" />
          Household
        </Link>
      }
    >
      <DishSearch fromHome />

      <Link
        href="/tonight"
        className="relative isolate flex min-h-32 items-center overflow-hidden rounded-3xl bg-brand-800 px-5 py-4 text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        <span
          className="absolute inset-y-0 right-0 -z-10 w-[55%]"
          style={{ maskImage: "linear-gradient(to right, transparent, black 62%)" }}
          aria-hidden
        >
          <DishImage dishId="menemen" size="feature" />
        </span>
        <span className="flex max-w-[54%] flex-col gap-2 text-xl leading-tight font-semibold">
          What can I cook tonight?
          <ArrowRight aria-hidden className="size-5 text-brand-300" />
        </span>
      </Link>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <StarIcon /> Use soon
          </h2>
          <Link href="/pantry" className="-mr-2 flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">
            Open pantry <ChevronRight aria-hidden className="size-4" />
          </Link>
        </div>
        {starred.length === 0 ? (
          <p className="py-2 text-base text-muted">Mark ingredients as “Use first” in your pantry to see them here.</p>
        ) : (
          <ul className="divide-y divide-line">
            {starred.map((p) => {
              const name = ingredientName(p.ingredientId);
              return (
                <li key={p.ingredientId} className="flex min-h-12 items-center gap-2">
                  <span className="flex-1 text-base text-ink">{name}</span>
                  <StarToggle starred itemName={name} onToggle={() => pantry.toggleStar(p.ingredientId)} />
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <button
        type="button"
        onClick={() => showUnderDevelopment("Reminder card")}
        className="flex min-h-16 items-center gap-3 rounded-3xl border border-line bg-surface p-4 text-left shadow-sm hover:bg-canvas"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <BellRing aria-hidden className="size-5" />
        </span>
        <span className="flex-1 text-base text-ink">Reminder set: 21:00 – take out mince</span>
        <ChevronRight aria-hidden className="size-5 text-muted" />
      </button>
    </Screen>
  );
}
