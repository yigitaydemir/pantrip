import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Member } from "@/data/types";

export function AppliedDislikes({ members, from }: { members: Member[]; from: "tonight" | "dishes" }) {
  const membersWithDislikes = members.filter((member) => member.dislikes.length > 0);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3">
      <div className="min-w-0 flex-1 basis-36">
        <p className="text-sm font-semibold text-ink">Dislikes applied</p>
        {membersWithDislikes.length > 0 ? (
          <ul className="text-sm text-muted">
            {membersWithDislikes.map((member) => (
              <li key={member.id} className="wrap-anywhere">{member.name}: {member.dislikes.join(", ")}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{members.length ? "No dislikes for this group." : "Select who’s eating."}</p>
        )}
      </div>
      <Link href={`/household?from=${from}`} className="flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">
        Edit dislikes <ChevronRight aria-hidden className="size-4" />
      </Link>
    </div>
  );
}
