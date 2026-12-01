import type { AccessModule } from "@/generated/prisma/enums";

export type PermissionEntry = {
  entraGroupId: string;
  modules: AccessModule[];
};

export type PermissionResult =
  | { ok: true }
  | { ok: false; error: "invalid" | "duplicate" | "failed" };
