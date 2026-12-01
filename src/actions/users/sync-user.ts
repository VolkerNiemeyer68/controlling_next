"use server";

import { prisma } from "@/lib/prisma";

type SyncUserInput = {
  entraObjectId: string;
  fullName: string;
  email: string | null;
};

// Wird beim Login aufgerufen, damit die lokale Benutzertabelle mit Entra ID synchron bleibt.
export async function syncUser({ entraObjectId, fullName, email }: SyncUserInput) {
  await prisma.user.upsert({
    where: { entraObjectId },
    update: { fullName, email },
    create: { entraObjectId, fullName, email },
  });
}
