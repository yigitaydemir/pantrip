"use client";

import { useRouter } from "next/navigation";
import { Check, Clock, Plus, Users } from "lucide-react";
import { AppliedDislikes } from "@/components/household/AppliedDislikes";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { Chip } from "@/components/ui/Chip";
import { useUi } from "@/components/ui/UiProvider";
import { selectedMembers, TIME_CHOICES, tonightSummary } from "@/lib/cooking";
import { useStore } from "@/state/StoreProvider";

const avatarBase = "relative flex size-14 items-center justify-center rounded-full text-xl font-semibold transition-colors";

// F3 Tonight (task T2). Choices are saved in the store so F4 and a reload keep them.
export default function TonightPage() {
  const { state, toggleTonightMember, setTonight, logEvent } = useStore();
  const { showUnderDevelopment } = useUi();
  const router = useRouter();
  const { memberIds, maxMinutes, noPrep } = state.tonight;
  const nobodySelected = memberIds.length === 0;

  return (
    <Screen title="Tonight" backHref="/">
      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <Users aria-hidden className="size-5 text-muted" /> Who&apos;s eating?
        </h2>
        <ul className="flex flex-wrap gap-x-2.5 gap-y-3">
          {state.household.members.map((m) => {
            const selected = memberIds.includes(m.id);
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => toggleTonightMember(m.id)}
                  aria-pressed={selected}
                  aria-label={m.name}
                  className="flex w-14 flex-col items-center gap-1"
                >
                  <span
                    className={`${avatarBase} ${
                      selected ? "bg-brand-700 text-white" : "border-2 border-line bg-surface text-muted"
                    }`}
                  >
                    {m.name.charAt(0)}
                    {selected && (
                      <span className="absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border-2 border-surface bg-brand-600 text-white">
                        <Check aria-hidden className="size-3.5" strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className={`text-base ${selected ? "font-semibold text-ink" : "text-muted"}`}>{m.name}</span>
                </button>
              </li>
            );
          })}
          <li>
            <button type="button" onClick={() => showUnderDevelopment("+ Add (Who's eating)")} className="flex w-14 flex-col items-center gap-1">
              <span className={`${avatarBase} border-2 border-dashed border-muted/50 text-muted`}>
                <Plus aria-hidden className="size-6" />
              </span>
              <span className="text-base text-muted">Add</span>
            </button>
          </li>
        </ul>
        <div className="mt-4 border-t border-line pt-2">
          <AppliedDislikes members={selectedMembers(state)} from="tonight" />
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <Clock aria-hidden className="size-5 text-muted" /> How much time do you have?
        </h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Cooking time">
          {TIME_CHOICES.map((t) => (
            <Chip
              key={t.minutes}
              selected={maxMinutes === t.minutes}
              // Single choice; tapping the selected chip again unselects it ("Any time").
              onClick={() => setTonight({ maxMinutes: maxMinutes === t.minutes ? null : t.minutes })}
            >
              {t.label}
            </Chip>
          ))}
        </div>
        <div className="mt-3 border-t border-line pt-2">
          <Checkbox
            checked={noPrep}
            onChange={(checked) => setTonight({ noPrep: checked })}
            label="No prep (no thawing or soaking)"
          />
        </div>
      </Card>

      <Button
        size="lg"
        className="mt-2"
        disabled={nobodySelected}
        onClick={() => {
          logEvent("action", `Show dishes: ${tonightSummary(state)}`);
          router.push("/dishes");
        }}
      >
        Show dishes
      </Button>
    </Screen>
  );
}
