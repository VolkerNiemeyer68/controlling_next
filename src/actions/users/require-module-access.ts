import { notFound } from "next/navigation";

import { getModuleAccess } from "@/actions/users/get-module-access";
import { requireAuthenticatedUser } from "@/actions/users/require-authenticated-user";
import type { AccessModule } from "@/generated/prisma/enums";

// Für Seiten: Ohne Freigabe verhält sich die URL wie eine nicht vorhandene Seite.
export async function requireModuleAccessForPage(module: AccessModule): Promise<void> {
  await requireAuthenticatedUser();
  if (!(await getModuleAccess()).includes(module)) notFound();
}

// Für Server Actions: Diese sind öffentlich aufrufbar und prüfen daher selbst.
export async function requireModuleAccess(module: AccessModule): Promise<void> {
  await requireAuthenticatedUser();
  if (!(await getModuleAccess()).includes(module)) {
    throw new Error("Keine Berechtigung für diese Funktion.");
  }
}
