"use server";

import { requireModuleAccess } from "@/actions/users/require-module-access";
import { Prisma } from "@/generated/prisma/client";
import { AccessModule } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { buildProvisionWhere, PROVISION_VIEW } from "@/lib/provisionen/provision-query";
import { toNumber, type NumericColumn } from "@/lib/provisionen/to-number";
import type { ProvisionFilter, ProvisionProduktklasseSumme } from "@/types/provision";

type ProduktklasseRow = {
  produktklasse: string | null;
  produktklasse_bez: string | null;
  provisionswert: NumericColumn;
};

export async function getProvisionJeProduktklasse(filter: ProvisionFilter): Promise<ProvisionProduktklasseSumme[]> {
  await requireModuleAccess(AccessModule.PROVISIONEN);

  const rows = await prisma.$queryRaw<ProduktklasseRow[]>(Prisma.sql`
    SELECT
      produktklasse,
      produktklasse_bez,
      SUM(provisionswert) AS provisionswert
    FROM ${PROVISION_VIEW}
    ${buildProvisionWhere(filter, { ignoreProduktklasse: true })}
    GROUP BY produktklasse, produktklasse_bez
    ORDER BY provisionswert DESC
  `);

  return rows.map((row) => ({
    produktklasse: row.produktklasse,
    produktklasseBezeichnung: row.produktklasse_bez,
    provisionswert: toNumber(row.provisionswert),
  }));
}
