import type { ComponentProps, ReactNode } from "react";
import { Header } from "./Header";
import { TabBar } from "./TabBar";

interface ScreenProps {
  title?: ReactNode;
  backHref?: string;
  backFrom?: ComponentProps<typeof Header>["backFrom"];
  headerRight?: ReactNode;
  /** Show the bottom tab bar (top-level screens only). */
  tabBar?: boolean;
  children: ReactNode;
}

/** Page frame used by every screen: header, scrollable content and optional tab bar. */
export function Screen({ title, backHref, backFrom, headerRight, tabBar = false, children }: ScreenProps) {
  return (
    <>
      <Header title={title} backHref={backHref} backFrom={backFrom} right={headerRight} />
      <main
        className={`flex flex-1 flex-col gap-4 px-4 pt-2 ${
          tabBar ? "pb-[calc(96px+env(safe-area-inset-bottom))]" : "pb-[calc(24px+env(safe-area-inset-bottom))]"
        }`}
      >
        {children}
      </main>
      {tabBar && <TabBar />}
    </>
  );
}
