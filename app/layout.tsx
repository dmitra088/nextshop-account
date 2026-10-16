import type { Metadata } from "next";
import type { ReactNode } from "react";
import RootDocument from "@dmitra088/nextshop-web-kit/ui/root-document";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { template: "%s | NextShop", default: "NextShop" },
  description: "Twelve departments, 5,000+ products, free 30-day returns on everything.",
};

// The <html>/<body>, theme script and skip link come from web-kit, so every zone's document is identical.
export default function RootLayout({ children }: { children: ReactNode }) {
  return <RootDocument fontClassName={fontVariables}>{children}</RootDocument>;
}
