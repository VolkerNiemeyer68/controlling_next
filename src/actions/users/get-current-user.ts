"use server";

import { auth } from "@/auth";
import { getCurrentUserGroups } from "@/actions/users/get-current-user-groups";
import type { EntraGroup } from "@/lib/microsoft-graph/get-user-groups";

export type CurrentUser = {
  entraObjectId: string;
  fullName: string;
  email: string | null;
  groups: EntraGroup[];
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  return {
    entraObjectId: session.user.entraObjectId,
    fullName: session.user.name ?? "",
    email: session.user.email ?? null,
    groups: await getCurrentUserGroups(session.user.entraObjectId),
  };
}
