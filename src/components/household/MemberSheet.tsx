"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Chip, RemovableChip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { useBackGesture } from "@/components/ui/useBackGesture";
import { DISLIKE_SUGGESTIONS } from "@/data/seed";
import type { Member } from "@/data/types";
import { useStore } from "@/state/StoreProvider";

/**
 * I1: member sheet with the member's dislikes as removable chips and "+ Add" with suggestions.
 * Changes are a draft until "Save". Closing with unsaved changes asks "Save changes?".
 * Mount with key={member.id} so the draft starts from the saved dislikes.
 */
export function MemberSheet({ member, onClose, onSave }: { member: Member; onClose: () => void; onSave: (changed: boolean) => void }) {
  const { setMemberDislikes } = useStore();
  const [draft, setDraft] = useState<string[]>(member.dislikes);
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const dirty = draft.length !== member.dislikes.length || draft.some((d) => !member.dislikes.includes(d));

  const add = (value: string) => {
    const dislike = value.trim().replace(/\s+/g, " ").toLowerCase();
    if (!dislike) return;
    if (!draft.includes(dislike)) setDraft([...draft, dislike]);
    setText("");
  };

  const save = () => {
    setMemberDislikes(member.id, draft);
    onSave(dirty);
    setConfirmOpen(false);
    onClose();
  };

  const discard = () => {
    setConfirmOpen(false);
    onClose();
  };

  /** Backdrop, close button, Escape or back gesture. Returns true when the sheet closes. */
  const requestClose = () => {
    if (dirty) {
      setConfirmOpen(true);
      return false;
    }
    onClose();
    return true;
  };

  useBackGesture(true, requestClose);

  const typed = text.trim().toLowerCase();
  const suggestions = DISLIKE_SUGGESTIONS.filter((s) => !draft.includes(s) && s.includes(typed));

  return (
    <>
      <BottomSheet
        open
        logName={`Member ${member.name}`}
        onClose={requestClose}
        onHide={onClose}
        title={
          <span className="flex flex-col">
            {member.name}
            <span className="text-sm font-normal text-muted capitalize">{member.role}</span>
          </span>
        }
        footer={<Button onClick={save}>Save</Button>}
      >
        <h3 className="pt-1 pb-2 text-base font-semibold text-ink">Won&apos;t eat</h3>
        {draft.length === 0 ? (
          <p className="pb-2 text-base text-muted">No dislikes yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-2 pb-2">
            {draft.map((d) => (
              <li key={d}>
                <RemovableChip label={d} onRemove={() => setDraft(draft.filter((x) => x !== d))} />
              </li>
            ))}
          </ul>
        )}

        {!adding ? (
          <Button
            variant="secondary"
            fullWidth={false}
            className="mt-2"
            onClick={() => setAdding(true)}
            icon={<Plus aria-hidden className="size-5" />}
          >
            Add
          </Button>
        ) : (
          <div className="mt-2 flex flex-col gap-3 rounded-2xl bg-canvas p-3">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                add(text);
              }}
            >
              <input
                type="text"
                name="dislike"
                value={text}
                onChange={(e) => setText(e.target.value)}
                autoFocus
                enterKeyHint="done"
                autoComplete="off"
                aria-label={`Food ${member.name} won't eat`}
                placeholder="e.g. spicy, mushroom…"
                className="min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 text-base text-ink placeholder:text-muted focus:border-brand-600 focus:outline-2 focus:outline-brand-600/30"
              />
              <Button type="submit" fullWidth={false} disabled={!typed}>
                Add
              </Button>
            </form>
            {suggestions.length > 0 && (
              <div>
                <p className="pb-2 text-sm text-muted">Suggestions</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((s) => (
                    <Chip key={s} onClick={() => add(s)}>
                      <Plus aria-hidden className="size-4" /> {s}
                    </Chip>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </BottomSheet>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Save changes?"
        actions={
          <>
            <Button onClick={save}>Save</Button>
            <Button variant="secondary" onClick={discard}>
              Discard
            </Button>
          </>
        }
      >
        You changed what {member.name} won&apos;t eat.
      </Modal>
    </>
  );
}
