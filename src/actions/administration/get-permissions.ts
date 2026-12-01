"use server";

import { requireModuleAccess } from "@/actions/users/require-module-access";
import { AccessModule } from "@/generated/prisma/enums";
import { listGroups } from "@/lib/microsoft-graph/list-groups";
import { prisma } from "@/lib/prisma";
import type { PermissionEntry } from "@/types/permission";

export async function getPermissions() {
  await requireModuleAccess(AccessModule.ADMINISTRATION);

  const [groups, permissions] = await Promise.all([
    listGroups(),
    prisma.permission.findMany({ include: { functions: true }, orderBy: { entraGroupId: "asc" } }),
  ]);

  const entries: PermissionEntry[] = permissions.map((permission) => ({
    entraGroupId: permission.entraGroupId,
    modules: permission.functions.map((permissionFunction) => permissionFunction.module),
  }));

  return { groups, entries };
}
