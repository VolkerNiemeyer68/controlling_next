"use client";

import type { CurrentUser } from "@/actions/users/get-current-user";
import { useLanguage } from "@/components/layout/language-provider";

export function UserWelcome({ user }: { user: CurrentUser }) {
  const { messages } = useLanguage();

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 text-center sm:items-start sm:text-left">
      <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
        {messages.greeting} {user.fullName}
      </h1>

      <div id="gruppen" className="w-full scroll-mt-6">
        <h2 className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
          {messages.yourGroups}
        </h2>
        {user.groups.length === 0 ? (
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            {messages.noGroups}
          </p>
        ) : (
          <ul className="mt-2 flex flex-col gap-1">
            {user.groups.map((group) => (
              <li
                key={group.id}
                className="rounded bg-black/[.04] px-3 py-2 text-sm text-zinc-800 dark:bg-white/[.06] dark:text-zinc-200"
              >
                {group.displayName}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
