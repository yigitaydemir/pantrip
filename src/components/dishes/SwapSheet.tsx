"use client";

import { ArrowRightLeft, CircleSlash } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { StarIcon } from "@/components/ui/Star";
import { ingredientName } from "@/data/ingredients";
import type { AppState } from "@/data/types";

interface SwapSheetProps {
  /** The missing ingredient to swap, or null when closed. */
  ingredientId: string | null;
  options: string[]; // substitutes currently in the pantry
  state: AppState;
  onChoose: (substituteId: string) => void;
  onKeepMissing: () => void;
  onClose: () => void;
}

/** F6: "Swap tomato paste – you have:" with the substitutes from the pantry and "Keep as missing". */
export function SwapSheet({ ingredientId, options, state, onChoose, onKeepMissing, onClose }: SwapSheetProps) {
  const name = ingredientId ? ingredientName(ingredientId).toLowerCase() : "";
  const isStarred = (id: string) => state.pantry.some((p) => p.ingredientId === id && p.starred);

  return (
    <BottomSheet
      open={ingredientId !== null}
      onClose={onClose}
      title={`Swap ${name} – you have:`}
      logName={`Swap ${name}`}
    >
      <p className="pb-2 text-base text-muted">Choose a substitute you have at home to take {name} off the missing list.</p>
      <ul className="flex flex-col gap-2 pt-1">
        {options.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onChoose(id)}
              className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-line bg-surface px-4 text-left hover:border-brand-600 hover:bg-brand-50"
            >
              <ArrowRightLeft aria-hidden className="size-5 shrink-0 text-brand-700" />
              <span className="flex-1 text-base font-semibold text-ink">{ingredientName(id)}</span>
              {isStarred(id) && (
                <span className="flex items-center gap-1 text-sm text-muted">
                  <StarIcon className="size-4" /> use first
                </span>
              )}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={onKeepMissing}
            className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 text-left text-muted hover:bg-canvas"
          >
            <CircleSlash aria-hidden className="size-5 shrink-0" />
            <span className="flex-1 text-base">Keep as missing</span>
          </button>
        </li>
      </ul>
    </BottomSheet>
  );
}
