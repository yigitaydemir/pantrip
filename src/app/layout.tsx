import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { StoreProvider } from "@/state/StoreProvider";
import { UiProvider } from "@/components/ui/UiProvider";
import { ScreenTracker } from "@/components/ScreenTracker";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Pantrip",
  description: "Decide what to cook with what you already have at home.",
  appleWebApp: { capable: true, title: "Pantrip", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // lets us use env(safe-area-inset-*)
  themeColor: "#f7f5ed",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} antialiased`}>
      <body className="font-sans">
        {/* Phone-width column, centred on wider screens */}
        <div className="relative mx-auto flex min-h-dvh max-w-[430px] flex-col bg-canvas shadow-[0_0_40px_rgba(0,0,0,0.06)]">
          <UiProvider>
            <StoreProvider>
              <ScreenTracker />
              {children}
            </StoreProvider>
          </UiProvider>
        </div>
      </body>
    </html>
  );
}
