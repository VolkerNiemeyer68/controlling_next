import type { DefaultSession } from "next-auth";

import type { EntraGroup } from "@/lib/microsoft-graph/get-user-groups";

declare module "next-auth" {
  interface Session {
    user: {
      entraObjectId: string;
      groups: EntraGroup[];
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    entraObjectId?: string;
    groups?: EntraGroup[];
  }
}
