"use client";

import { useState } from "react";
import { ChevronRight, CookingPot, Plus, Users, Wheat } from "lucide-react";
import { Screen } from "@/components/layout/Screen";
import { MemberSheet } from "@/components/household/MemberSheet";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { useUi } from "@/components/ui/UiProvider";
import { useResetWhenHidden } from "@/components/ui/useResetWhenHidden";
import { BASIC_NAMES } from "@/data/ingredients";
import { basicToast, BASICS, EQUIPMENT, equipmentToast } from "@/lib/household";
import { useStore } from "@/state/StoreProvider";

// F7 My household (task T4; revision I1). Checkboxes apply immediately; dislikes are saved in the member sheet.
export default function HouseholdPage() {
  const { state, setEquipment, setBasic } = useStore();
  const { showToast, showUnderDevelopment } = useUi();
  const [memberId, setMemberId] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<{ memberId: string; changed: boolean } | null>(null);
  const { members, equipment, basics } = state.household;
  const openMember = members.find((m) => m.id === memberId);
  useResetWhenHidden(() => setSaveFeedback(null));

  return (
    <Screen title="My household" backHref="/" backFrom={["tonight", "dishes"]}>
      <Card className="p-2">
        <h2 className="flex items-center gap-2 px-2 pt-1 pb-1 text-lg font-semibold">
          <Users aria-hidden className="size-5 text-muted" /> Who lives here?
        </h2>
        <ul className="divide-y divide-line">
          {members.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => {
                  setSaveFeedback(null);
                  setMemberId(m.id);
                }}
                className="flex min-h-16 w-full items-center gap-3 rounded-2xl px-2 py-2 text-left hover:bg-canvas"
              >
                <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-lg font-semibold text-brand-800">
                  {m.name.charAt(0)}
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-base font-semibold text-ink">{m.name}</span>
                  <span className={`text-sm ${m.dislikes.length > 0 ? "text-wont-eat" : "text-muted"}`}>
                    {m.dislikes.length > 0 ? `won't eat: ${m.dislikes.join(", ")}` : "No dislikes"}
                  </span>
                </span>
                <ChevronRight aria-hidden className="size-5 text-muted/60" />
              </button>
              {saveFeedback?.memberId === m.id && (
                <p role="status" className="mx-2 mb-2 rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-800">
                  {saveFeedback.changed
                    ? `Saved for ${m.name}. These dislikes apply when ${m.name} is selected for dinner.`
                    : "No changes to save."}
                </p>
              )}
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => showUnderDevelopment("+ Add member")}
              className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-2 text-left text-base font-semibold text-brand-700 hover:bg-brand-50"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-brand-600/50">
                <Plus aria-hidden className="size-5" />
              </span>
              Add member
            </button>
          </li>
        </ul>
      </Card>

      <Card>
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <CookingPot aria-hidden className="size-5 text-muted" /> Kitchen equipment
        </h2>
        {EQUIPMENT.map((e) => (
          <Checkbox
            key={e.key}
            checked={equipment[e.key]}
            onChange={(checked) => {
              setEquipment(e.key, checked);
              showToast(equipmentToast(e.key, checked));
            }}
            label={e.label}
          />
        ))}
      </Card>

      <Card>
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Wheat aria-hidden className="size-5 text-muted" /> Always at home
        </h2>
        <p className="text-sm text-muted">Ticked items never count as missing.</p>
        {BASICS.map((key) => (
          <Checkbox
            key={key}
            checked={basics[key]}
            onChange={(checked) => {
              setBasic(key, checked);
              showToast(basicToast(key, checked));
            }}
            label={BASIC_NAMES[key]}
          />
        ))}
      </Card>

      {openMember && (
        <MemberSheet
          key={openMember.id}
          member={openMember}
          onClose={() => setMemberId(null)}
          onSave={(changed) => setSaveFeedback({ memberId: openMember.id, changed })}
        />
      )}
    </Screen>
  );
}
