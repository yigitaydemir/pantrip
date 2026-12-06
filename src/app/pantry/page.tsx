"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Screen } from "@/components/layout/Screen";
import { AddIngredientSheet } from "@/components/pantry/AddIngredientSheet";
import { PantryItemSheet } from "@/components/pantry/PantryItemSheet";
import { PantryRow } from "@/components/pantry/PantryRow";
import { usePantryActions } from "@/components/pantry/usePantryActions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { SearchField } from "@/components/ui/SearchField";
import { useResetWhenHidden } from "@/components/ui/useResetWhenHidden";
import { CATEGORIES, customIngredientId, findIngredientByName, getIngredient, ingredientName, INGREDIENTS } from "@/data/ingredients";
import type { Category, PantryItem } from "@/data/types";
import { isExactMatch, matchesQuery, suggestionMatch } from "@/lib/search";
import { useStore } from "@/state/StoreProvider";

type Highlight = { ingredientId: string; reason: "exists" | "added" } | null;

const byName = (a: PantryItem, b: PantryItem) =>
  ingredientName(a.ingredientId).localeCompare(ingredientName(b.ingredientId));

/** Search result for something not in the pantry yet, with an "Add" button. */
function AddRow({ label, hint, onAdd }: { label: string; hint?: string; onAdd: () => void }) {
  return (
    <li className="flex min-h-14 items-center gap-2 pl-3">
      <span className="flex flex-1 flex-col">
        <span className="text-base">{label}</span>
        {hint && <span className="text-sm text-muted">{hint}</span>}
      </span>
      <Button
        variant="primary"
        fullWidth={false}
        className="min-h-11 px-4"
        onClick={onAdd}
        icon={<Plus aria-hidden className="size-5" />}
        aria-label={`${label.startsWith("Add") ? label : `Add ${label}`} to pantry`}
      >
        Add
      </Button>
    </li>
  );
}

// F2 Pantry (task T1; revisions I2 and I5)
export default function PantryPage() {
  const { state } = useStore();
  const pantry = usePantryActions();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [highlight, setHighlight] = useState<Highlight>(null);
  const [sheetId, setSheetId] = useState<string | null>(null); // row sheet
  const [addOpen, setAddOpen] = useState(false); // "+ Add ingredient" sheet

  // Start clean when the participant comes back to this tab.
  useResetWhenHidden(() => {
    setQuery("");
    setCategory("all");
    setHighlight(null);
  });

  // Scroll a highlighted item into view (e.g. after adding it or picking an existing one).
  useEffect(() => {
    if (!highlight) return;
    document
      .querySelector(`[data-ingredient="${highlight.ingredientId}"]`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [highlight]);

  const items = [...state.pantry].sort(byName);
  const pantryIds = new Set(items.map((p) => p.ingredientId));
  const sheetItem = items.find((p) => p.ingredientId === sheetId) ?? null;

  /** Adds an ingredient, or (I2) shows the existing item instead of creating a duplicate. */
  const addOrShowExisting = (ingredientId: string) => {
    setQuery("");
    setCategory("all");
    const result = pantry.add(ingredientId);
    setHighlight({ ingredientId, reason: result });
  };

  const markBoughtAgain = (ingredientId: string) => {
    pantry.markBoughtAgain(ingredientId);
    setQuery("");
    setHighlight({ ingredientId, reason: "added" });
  };

  const renderRow = (item: PantryItem, alreadyInPantry = false) => (
    <PantryRow
      key={item.ingredientId}
      item={item}
      onOpen={() => setSheetId(item.ingredientId)}
      onToggleStar={() => pantry.toggleStar(item.ingredientId)}
      alreadyInPantry={alreadyInPantry}
      onMarkBoughtAgain={() => markBoughtAgain(item.ingredientId)}
      justAdded={highlight?.ingredientId === item.ingredientId && highlight.reason === "added"}
    />
  );

  // ----- Search results -----
  const typed = query.trim();
  const searching = typed.length > 0;
  const nameOf = (p: PantryItem) => ingredientName(p.ingredientId);
  const catalogueExact = findIngredientByName(typed);
  const pantryExact = items.find((p) => p.ingredientId === catalogueExact?.id || isExactMatch(nameOf(p), typed));
  const pantryMatches = items.filter((p) => p === pantryExact || suggestionMatch(nameOf(p), typed));
  // I2: the item the participant is looking for (exact name, or the only item containing the
  // typed text) gets the "Already in your pantry" card.
  const containing = items.filter((p) => matchesQuery(nameOf(p), typed));
  const existingMatch = pantryExact ?? (containing.length === 1 ? containing[0] : undefined);
  const catalogueMatches = INGREDIENTS.filter((i) => !pantryIds.has(i.id) && (i === catalogueExact || suggestionMatch(i.name, typed)));
  // Custom ingredient: offered whenever the typed text is not exactly a known name.
  const offerCustom = searching && !pantryExact && !catalogueExact;

  const onSearchEnter = () => {
    if (!searching || pantryExact) return; // existing item is already shown as "Already in your pantry"
    addOrShowExisting(catalogueExact ? catalogueExact.id : customIngredientId(typed));
  };

  // ----- Normal list -----
  const hasOther = items.some((p) => getIngredient(p.ingredientId)?.category === "other");
  const chips = CATEGORIES.filter((c) => c.id !== "other" || hasOther);
  const visibleItems =
    category === "all" ? items : items.filter((p) => getIngredient(p.ingredientId)?.category === category);

  return (
    <Screen
      title="Pantry"
      tabBar
      headerRight={
        <Button
          variant="ghost"
          fullWidth={false}
          className="px-3"
          onClick={() => setAddOpen(true)}
          icon={<Plus aria-hidden className="size-5" />}
        >
          Add ingredient
        </Button>
      }
    >
      <SearchField
        value={query}
        onChange={(value) => {
          setQuery(value);
          setCategory("all"); // search always covers all categories
          setHighlight(null);
        }}
        onEnter={onSearchEnter}
        placeholder="Search ingredients…"
        label="Search ingredients"
      />

      {!searching && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none" role="group" aria-label="Categories">
          {chips.map((c) => (
            <Chip
              key={c.id}
              selected={category === c.id}
              onClick={() => {
                setCategory(c.id);
                setHighlight(null);
              }}
            >
              {c.label}
            </Chip>
          ))}
        </div>
      )}

      {searching ? (
        <>
          {pantryMatches.length > 0 && (
            <section aria-label="In your pantry">
              <h2 className="mb-1 px-1 text-sm font-semibold tracking-wide text-muted uppercase">In your pantry</h2>
              <Card className="p-1.5">
                <ul className="divide-y divide-line">
                  {pantryMatches.map((item) => renderRow(item, item === existingMatch))}
                </ul>
              </Card>
            </section>
          )}

          {(catalogueMatches.length > 0 || offerCustom) && (
            <section aria-label="Not in your pantry yet">
              <h2 className="mb-1 px-1 text-sm font-semibold tracking-wide text-muted uppercase">
                Not in your pantry yet
              </h2>
              <Card className="p-1.5">
                <ul className="divide-y divide-line">
                  {catalogueMatches.map((ingredient) => (
                    <AddRow
                      key={ingredient.id}
                      label={ingredient.name}
                      onAdd={() => addOrShowExisting(ingredient.id)}
                    />
                  ))}
                  {offerCustom && (
                    <AddRow
                      label={`Add “${typed}”`}
                      hint="New ingredient (Other)"
                      onAdd={() => addOrShowExisting(customIngredientId(typed))}
                    />
                  )}
                </ul>
              </Card>
            </section>
          )}
        </>
      ) : (
        <>
          {visibleItems.length > 0 ? (
            <Card className="p-1.5">
              <ul className="divide-y divide-line">
                {visibleItems.map((item) =>
                  renderRow(item, highlight?.ingredientId === item.ingredientId && highlight.reason === "exists"),
                )}
              </ul>
            </Card>
          ) : (
            <Card className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-muted">
                {items.length === 0
                  ? "Your pantry is empty. Add the ingredients you have at home."
                  : `Nothing in ${CATEGORIES.find((c) => c.id === category)?.label} yet.`}
              </p>
              <Button
                variant="secondary"
                fullWidth={false}
                onClick={() => setAddOpen(true)}
                icon={<Plus aria-hidden className="size-5" />}
              >
                Add ingredient
              </Button>
            </Card>
          )}
        </>
      )}

      <PantryItemSheet item={sheetItem} onClose={() => setSheetId(null)} />
      <AddIngredientSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        pantryIds={pantryIds}
        onPick={(id) => {
          setAddOpen(false);
          addOrShowExisting(id);
        }}
      />
    </Screen>
  );
}
