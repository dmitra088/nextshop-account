import type { Metadata } from "next";
import { requireUser } from "@dmitra088/nextshop-web-kit/auth/server";
import Breadcrumbs from "@dmitra088/nextshop-web-kit/ui/breadcrumbs";
import SignOutButton from "@/components/sign-out-button";
import { accountCrumb } from "@/lib/account";
import ProfileForm from "./profile-form";

export const metadata: Metadata = { title: "Profile & security" };

export default async function ProfilePage() {
  const { user } = await requireUser("/account/profile");

  return (
    <>
      <Breadcrumbs parents={[accountCrumb]} current="Profile & security" />
      <h1 className="mb-6 text-[28px] font-semibold tracking-[-0.02em]">Profile &amp; security</h1>

      <ProfileForm name={user.name} email={user.email} />

      <section aria-labelledby="sign-out-title" className="border-line-1 mt-10 max-w-[480px] border-t pt-6">
        <h2 id="sign-out-title" className="text-[16px] font-semibold">
          Sign out
        </h2>
        <p className="text-muted mt-1 text-[14px]">Signing out also clears checkout progress on this device.</p>
        <SignOutButton className="btn btn-secondary btn-sm mt-3 font-medium disabled:opacity-70" />
      </section>
    </>
  );
}
