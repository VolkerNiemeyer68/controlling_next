"use client";

import { signOutAction } from "@/actions/auth/sign-out";
import { useLanguage } from "@/components/layout/language-provider";

export function SignOutButton() {
  const { messages } = useLanguage();

  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="block w-full rounded px-4 py-2 text-left text-sm text-zinc-700 transition-colors hover:bg-brand-20/40 dark:text-zinc-200"
      >
        {messages.signOut}
      </button>
    </form>
  );
}
