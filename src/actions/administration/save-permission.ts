"use server";

import { refresh } from "next/cache";

import { requireModuleAccess } from "@/actions/users/require-module-access";
import { Prisma } from "@/generated/prisma/client";
import { AccessModule } from "@/generated/prisma/enums";
import { getGroup } from "@/lib/microsoft-graph/list-groups";
import { prisma } from "@/lib/prisma";
import { isAccessModule, isEntraGroupId } from "@/lib/permissions/modules";
import type { PermissionEntry, PermissionResult } from "@/types/permission";

export async function savePermission(
  input: PermissionEntry,
  mode: "create" | "update",
): Promise<PermissionResult> {
  await requireModuleAccess(AccessModule.ADMINISTRATION);

  const isValid =
    (mode === "create" || mode === "update") &&
    isEntraGroupId(input?.entraGroupId) &&
    Array.isArray(input.modules) &&
    input.modules.length > 0 &&
    input.modules.every(isAccessModule);
  if (!isValid) return { ok: false, error: "invalid" };

  const functions = [...new Set(input.modules)].map((module) => ({ entraGroupId: input.entraGroupId, module }));

  try {
    if (mode === "create") {
      // Die Prüfung gegen Graph verhindert Berechtigungen für nicht existierende Gruppen.
      const group = await getGroup(input.entraGroupId);
      await prisma.permission.create({ data: { entraGroupId: group.id, functions: { create: functions.map(({ module }) => ({ module })) } } });
    } else {
      await prisma.$transaction([
        prisma.permissionFunction.deleteMany({ where: { entraGroupId: input.entraGroupId } }),
        prisma.permissionFunction.createMany({ data: functions }),
      ]);
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, error: "duplicate" };
    }
    console.error("Berechtigung konnte nicht gespeichert werden.", error);
    return { ok: false, error: "failed" };
  }

  refresh();
  return { ok: true };
}
