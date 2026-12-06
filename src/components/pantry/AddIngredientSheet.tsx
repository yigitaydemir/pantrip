"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { SearchField } from "@/components/ui/SearchField";
import { CATEGORIES, customIngredientId, findIngredientByName, ingredientName, INGREDIENTS } from "@/data/ingredients";
import { suggestionMatch } from "@/lib/search";

interface AddIngredientSheetProps {
  open: boolean;
  onClose: () => void;
  pantryIds: Set<string>;
  /** Called with the chosen catalogue ingredient (the page decides: add, or I2 "already in pantry"). */
  onPick: (ingredientId: string) => void;
}

/** "+ Add ingredient": the catalogue grouped by category, with its own search. */
export function AddIngredientSheet({ open, onClose, pantryIds, onPick }: AddIngredientSheetProps) {
  const [query, setQuery] = useState("");

  const close = () => {
    setQuery("");
    onClose();
  };
  const pick = (id: string) => {
    setQuery("");
    onPick(id);
  };

  const typed = query.trim();
  const exact = findIngredientByName(typed);
  const visible = typed ? INGREDIENTS.filter((i) => i === exact || suggestionMatch(i.name, typed)) : INGREDIENTS;
  const groups = CATEGORIES.filter((c) => c.id !== "all")
    .map((c) => ({ ...c, items: visible.filter((i) => i.category === c.id) }))
    .filter((g) => g.items.length > 0);
  // Custom ingredient when the typed text is not exactly a catalogue name or a custom item already in the pantry.
  const customId = customIngredientId(typed);
  const offerCustom = typed.length > 0 && !exact;
  const customInPantry = pantryIds.has(customId);

  return (
    <BottomSheet open={open} onClose={close} title="Add ingredient" logName="Add ingredient">
      <div className="sticky top-0 z-10 bg-surface pt-1 pb-3">
        <SearchField
          value={query}
          onChange={setQuery}
          onEnter={() => {
            if (!typed) return;
            pick(exact ? exact.id : customId);
          }}
          placeholder="Search ingredients…"
          label="Search ingredients to add"
        />
      </div>

      {offerCustom && (
        <button
          type="button"
          onClick={() => pick(customId)}
          className="mb-3 flex min-h-14 w-full items-center gap-2 rounded-2xl border border-dashed border-brand-600 px-3 text-left"
        >
          <span className="flex flex-1 flex-col">
            <span className="text-base text-ink">{customInPantry ? ingredientName(customId) : `Add “${typed}”`}</span>
            <span className="text-sm text-muted">
              {customInPantry ? "Already in your pantry" : "New ingredient (Other)"}
            </span>
          </span>
          {customInPantry ? (
            <span className="flex items-center gap-1 text-sm text-muted">
              <Check aria-hidden className="size-4" /> In pantry
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-800">
              <Plus aria-hidden className="size-4" /> Add
            </span>
          )}
        </button>
      )}

      {groups.length > 0 && typed && <h3 className="pb-1 text-sm text-muted">Suggestions</h3>}

      {groups.map((group) => (
        <section key={group.id} className="mb-3">
          <h3 className="py-1 text-sm font-semibold tracking-wide text-muted uppercase">{group.label}</h3>
          <ul className="divide-y divide-line">
            {group.items.map((ingredient) => {
              const inPantry = pantryIds.has(ingredient.id);
              return (
                <li key={ingredient.id}>
                  <button
                    type="button"
                    onClick={() => pick(ingredient.id)}
                    className="flex min-h-13 w-full items-center gap-2 text-left text-base text-ink"
                  >
                    <span className="flex-1">{ingredient.name}</span>
                    {inPantry ? (
                      <span className="flex items-center gap-1 text-sm text-muted">
                        <Check aria-hidden className="size-4" /> In pantry
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-800">
                        <Plus aria-hidden className="size-4" /> Add
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </BottomSheet>
  );
}
