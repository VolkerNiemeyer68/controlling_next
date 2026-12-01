import { AccessModule } from "@/generated/prisma/enums";
import { ROUTES } from "@/lib/routes";
import type { Messages } from "@/lib/translations";

export const ACCESS_MODULES = [
  { module: AccessModule.PROVISIONEN, href: ROUTES.PROVISIONEN, label: "provisionen" },
  { module: AccessModule.ADMINISTRATION, href: ROUTES.ADMINISTRATION, label: "administration" },
] as const satisfies readonly { module: AccessModule; href: string; label: keyof Messages }[];

export function isAccessModule(module: unknown): module is AccessModule {
  return typeof module === "string" && Object.values(AccessModule).some((entry) => entry === module);
}

export function isEntraGroupId(groupId: unknown): groupId is string {
  return (
    typeof groupId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(groupId)
  );
}
