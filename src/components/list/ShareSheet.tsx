"use client";

import { useState } from "react";
import { ArrowLeft, ChevronRight, List, MessageCircle, Send, UtensilsCrossed } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { useUi } from "@/components/ui/UiProvider";
import type { Member } from "@/data/types";
import { shareMessage, shareOptions, type ShareOption } from "@/lib/share";
import { useStore } from "@/state/StoreProvider";

type Step = { name: "what" } | { name: "who"; option: ShareOption } | { name: "preview"; option: ShareOption; to: string };

const choiceRow =
  "flex min-h-14 w-full items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2 text-left hover:border-brand-600 hover:bg-brand-50";

function recipientLabel({ name, role }: Member) {
  return `${name}, ${role}`;
}

/**
 * I4: Share… → what to send → to whom (household members except "Me") → simulated
 * message preview → Send. Nothing is really sent; the share is written to the event log.
 */
export function ShareSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, logEvent } = useStore();
  const { showToast } = useUi();
  const [step, setStep] = useState<Step>({ name: "what" });

  const close = () => {
    setStep({ name: "what" });
    onClose();
  };

  const recipients = state.household.members.filter((m) => m.id !== "me");
  const options = shareOptions(state);

  const send = (option: ShareOption, recipient: Member) => {
    const name = recipientLabel(recipient);
    logEvent(
      "action",
      `Shared "${option.label}" with ${name} via WhatsApp (simulated): ${option.items.map((i) => i.name).join(", ")}`,
    );
    showToast(`Simulated send to ${name}`);
    close();
  };

  const back = step.name === "who" ? () => setStep({ name: "what" }) : step.name === "preview" ? () => setStep({ name: "who", option: step.option }) : null;
  const stepNumber = { what: 1, who: 2, preview: 3 }[step.name];
  const titles = { what: "What do you want to send?", who: "Send to whom?", preview: "Check your message" };

  return (
    <BottomSheet
      open={open}
      onClose={close}
      logName="Share list"
      title={
        <span className="flex items-center gap-1">
          {back && (
            <button
              type="button"
              onClick={back}
              aria-label="Back"
              className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-canvas"
            >
              <ArrowLeft aria-hidden className="size-5" />
            </button>
          )}
          <span className="flex flex-col">
            <span className="text-sm font-normal text-muted">Share · step {stepNumber} of 3</span>
            {titles[step.name]}
          </span>
        </span>
      }
    >
      {step.name === "what" && (
        <ul className="flex flex-col gap-2 pt-1">
          {options.map((option) => (
            <li key={option.id}>
              <button type="button" onClick={() => {
                  logEvent("action", `Share step 1: chose "${option.label}"`);
                  setStep({ name: "who", option });
                }} className={choiceRow}>
                {option.dishId ? (
                  <UtensilsCrossed aria-hidden className="size-5 shrink-0 text-brand-700" />
                ) : (
                  <List aria-hidden className="size-5 shrink-0 text-brand-700" />
                )}
                <span className="flex flex-1 flex-col">
                  <span className="text-base font-semibold text-ink">{option.label}</span>
                  <span className="text-sm text-muted">{option.items.map((i) => i.name).join(", ")}</span>
                </span>
                <ChevronRight aria-hidden className="size-5 text-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {step.name === "who" && (
        <ul className="flex flex-col gap-2 pt-1">
          {recipients.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => {
                  logEvent("action", `Share step 2: chose ${m.name}`);
                  setStep({ name: "preview", option: step.option, to: m.id });
                }}
                className={choiceRow}
              >
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-lg font-semibold text-white">
                  {m.name.charAt(0)}
                </span>
                <span className="flex-1 text-base font-semibold text-ink">{recipientLabel(m)}</span>
                <ChevronRight aria-hidden className="size-5 text-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {step.name === "preview" &&
        (() => {
          const recipient = recipients.find((m) => m.id === step.to);
          if (!recipient) return <p role="status">This recipient is unavailable. Go back to choose someone else.</p>;
          const message = shareMessage(step.option);
          return (
            <div className="flex flex-col gap-4 pt-1">
              <p className="flex items-center gap-2 text-base text-ink">
                <MessageCircle aria-hidden className="size-5 shrink-0 text-muted" />
                <span>
                  Sending to <strong>{recipientLabel(recipient)}</strong> via WhatsApp
                </span>
              </p>
              <button type="button" onClick={back ?? undefined} className="min-h-11 self-start rounded-xl px-3 font-semibold text-brand-700 hover:bg-brand-50">
                Change recipient
              </button>
              <div className="rounded-3xl bg-canvas p-4">
                <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand-100 px-4 py-3 text-base text-ink shadow-sm">
                  <p className="font-semibold">{message.heading}</p>
                  <ul className="mt-1">
                    {message.lines.map((line) => (
                      <li key={line}>• {line}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="text-sm text-muted">This is a prototype: nothing is really sent.</p>
              <Button onClick={() => send(step.option, recipient)} icon={<Send aria-hidden className="size-5" />}>
                Simulate send
              </Button>
            </div>
          );
        })()}
    </BottomSheet>
  );
}
