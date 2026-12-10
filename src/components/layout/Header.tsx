"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ArrowLeft, Home } from "lucide-react";

const entryPaths = { home: "/", tonight: "/tonight", dishes: "/dishes" } as const;
type EntryPoint = keyof typeof entryPaths;

interface HeaderProps {
  title?: ReactNode;
  /** Where the back arrow goes. No back arrow when omitted (top-level screens). */
  backHref?: string;
  /** Screen entry points that can override the default back destination. */
  backFrom?: readonly EntryPoint[];
  /** Optional action on the right, e.g. the gear icon on Home. */
  right?: ReactNode;
}

function HeaderFrame({ title, backHref, right }: Omit<HeaderProps, "backFrom">) {
  return (
    <header className="sticky top-0 z-30 bg-canvas/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="flex min-h-14 items-center gap-1 px-2">
        {backHref ? (
          <Link
            href={backHref}
            aria-label="Back"
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-black/5"
          >
            <ArrowLeft aria-hidden className="size-6" />
          </Link>
        ) : (
          <span className="w-2" aria-hidden />
        )}
        <h1 className="min-w-0 flex-1 truncate text-xl font-semibold text-ink">{title}</h1>
        {right ? (
          <div className="flex shrink-0 items-center">{right}</div>
        ) : backHref && backHref !== "/" ? (
          <Link href="/" className="flex min-h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-semibold hover:bg-black/5">
            <Home aria-hidden className="size-4" /> Home
          </Link>
        ) : null}
      </div>
    </header>
  );
}

function EntryHeader({ backFrom, ...props }: HeaderProps) {
  const from = useSearchParams().get("from");
  const entry = backFrom?.find((point) => point === from);
  return <HeaderFrame {...props} backHref={entry ? entryPaths[entry] : props.backHref} />;
}

export function Header({ backFrom, ...props }: HeaderProps) {
  if (!backFrom) return <HeaderFrame {...props} />;

  return (
    <Suspense fallback={<HeaderFrame {...props} />}>
      <EntryHeader {...props} backFrom={backFrom} />
    </Suspense>
  );
}
