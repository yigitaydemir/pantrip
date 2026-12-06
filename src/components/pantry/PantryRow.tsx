"use client";

import { ChevronRight, Info, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StarToggle } from "@/components/ui/Star";
import { ingredientName } from "@/data/ingredients";
import type { PantryItem } from "@/data/types";

interface PantryRowProps {
  item: PantryItem;
  onOpen: () => void; // opens the row sheet
  onToggleStar: () => void;
  /** I2: show the item highlighted with "Already in your pantry". */
  alreadyInPantry?: boolean;
  onMarkBoughtAgain?: () => void;
  /** Subtle highlight for an item that was just added. */
  justAdded?: boolean;
}

export function AddedTodayTag() {
  return (
    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-sm font-medium whitespace-nowrap text-brand-800">
      Added today
    </span>
  );
}

/** One pantry item: name (tap for options), "Added today" tag and the star toggle. No quantities. */
export function PantryRow({ item, onOpen, onToggleStar, alreadyInPantry, onMarkBoughtAgain, justAdded }: PantryRowProps) {
  const name = ingredientName(item.ingredientId);
  const highlighted = alreadyInPantry || justAdded;

  return (
    <li
      data-ingredient={item.ingredientId}
      className={`scroll-my-24 ${highlighted ? "my-1 rounded-2xl bg-brand-50 ring-2 ring-brand-600" : ""}`}
    >
      <div className="flex items-center">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`${name}: options`}
          className="flex min-h-14 min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 rounded-2xl py-1 pl-3 text-left"
        >
          <span className="text-base text-ink">{name}</span>
          {item.addedToday && <AddedTodayTag />}
          <ChevronRight aria-hidden className="ml-auto size-5 shrink-0 text-muted/60" />
        </button>
        <StarToggle starred={item.starred} itemName={name} onToggle={onToggleStar} showLabel />
      </div>

      {alreadyInPantry && (
        <div className="flex flex-col gap-2 px-3 pb-3">
          <p className="flex items-center gap-2 text-base font-semibold text-brand-800">
            <Info aria-hidden className="size-5 shrink-0" />
            Already in your pantry
          </p>
          {onMarkBoughtAgain && (
            <Button variant="secondary" onClick={onMarkBoughtAgain} icon={<RefreshCw aria-hidden className="size-5" />}>
              Mark as bought again
            </Button>
          )}
        </div>
      )}
    </li>
  );
}
