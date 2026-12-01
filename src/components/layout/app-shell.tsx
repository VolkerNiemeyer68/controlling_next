import type { ReactNode } from "react";

import { Sidebar } from "@/components/layout/sidebar";
import type { AccessModule } from "@/generated/prisma/enums";
import type { EntraGroup } from "@/lib/microsoft-graph/get-user-groups";

export function AppShell({
  fullName,
  groups,
  version,
  modules,
  children,
}: {
  fullName: string;
  groups: EntraGroup[];
  version: string;
  modules: AccessModule[];
  children: ReactNode;
}) {
  return (
    <div className="flex h-dvh min-w-0 overflow-hidden">
      <Sidebar fullName={fullName} groups={groups} version={version} modules={modules} />
      <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
