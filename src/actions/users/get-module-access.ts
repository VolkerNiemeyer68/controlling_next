import { cache } from "react";

import { getCurrentUser } from "@/actions/users/get-current-user";
import { AccessModule } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

// Gruppen werden bewusst live aus Graph geladen, damit ein Gruppenaustritt sofort wirkt.
// Die Entra-Gruppe aus AUTH_MICROSOFT_ENTRA_ADMIN_GROUP behält immer Zugang zur Administration.
export const getModuleAccess = cache(async function getModuleAccess(): Promise<AccessModule[]> {
  const currentUser = await getCurrentUser();
  if (!currentUser) return [];

  const groupIds = currentUser.groups.map((group) => group.id);
  const permissionFunctions = await prisma.permissionFunction.findMany({
    where: { entraGroupId: { in: groupIds } },
    select: { module: true },
  });

  const modules = new Set(permissionFunctions.map((permissionFunction) => permissionFunction.module));
  const adminGroupId = process.env.AUTH_MICROSOFT_ENTRA_ADMIN_GROUP;
  if (adminGroupId && groupIds.includes(adminGroupId)) modules.add(AccessModule.ADMINISTRATION);

  return [...modules];
});
