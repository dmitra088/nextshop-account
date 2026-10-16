import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@dmitra088/nextshop-web-kit/auth/server";

export const metadata: Metadata = { title: "Not found" };

type MissingPageProps = { params: Promise<{ missing: string[] }> };

// Any other path under /account: a 404 inside the account chrome (app/account/not-found.tsx) rather than the bare root
// one. Signed-out visitors are sent to sign in first, like on every account page.
export default async function MissingAccountPage({ params }: MissingPageProps) {
  const { missing } = await params;
  await requireUser(`/account/${missing.map(encodeURIComponent).join("/")}`);
  notFound();
}
