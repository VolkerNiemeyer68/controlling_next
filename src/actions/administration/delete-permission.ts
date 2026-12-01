"use server";

import { refresh } from "next/cache";

import { requireModuleAccess } from "@/actions/users/require-module-access";
import { AccessModule } from "@/generated/prisma/enums";
import { isEntraGroupId } from "@/lib/permissions/modules";
import { prisma } from "@/lib/prisma";
import type { PermissionResult } from "@/types/permission";

export async function deletePermission(groupId: string): Promise<PermissionResult> {
  await requireModuleAccess(AccessModule.ADMINISTRATION);
  if (!isEntraGroupId(groupId)) return { ok: false, error: "invalid" };

  try {
    await prisma.permission.delete({ where: { entraGroupId: groupId } });
  } catch (error) {
    console.error("Berechtigung konnte nicht gelöscht werden.", error);
    return { ok: false, error: "failed" };
  }

  refresh();
  return { ok: true };
}
