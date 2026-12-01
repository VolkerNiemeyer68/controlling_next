"use client";

import type { CurrentUser } from "@/actions/users/get-current-user";
import { useLanguage } from "@/components/layout/language-provider";

export function UserWelcome({ user }: { user: CurrentUser }) {
  const { messages } = useLanguage();

  return (
    <h1 className="text-3xl font-semibold tracking-tight text-brand">
      {messages.greeting} {user.fullName}
    </h1>
  );
}
