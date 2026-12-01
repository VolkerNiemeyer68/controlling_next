"use server";

import { requireModuleAccess } from "@/actions/users/require-module-access";
import { Prisma } from "@/generated/prisma/client";
import { AccessModule } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { buildProvisionWhere, PROVISION_VIEW } from "@/lib/provisionen/provision-query";
import { toNullableNumber, toNumber, type NumericColumn } from "@/lib/provisionen/to-number";
import type { ProvisionFilter, ProvisionVertreterSumme } from "@/types/provision";

type VertreterRow = {
  vertreter_nr: NumericColumn | null;
  vertreter_name: string | null;
  provisionswert: NumericColumn;
};

export async function getProvisionJeVertreter(filter: ProvisionFilter): Promise<ProvisionVertreterSumme[]> {
  await requireModuleAccess(AccessModule.PROVISIONEN);

  const rows = await prisma.$queryRaw<VertreterRow[]>(Prisma.sql`
    SELECT
      vertreter_nr,
      MAX(vertreter_name) AS vertreter_name,
      SUM(provisionswert) AS provisionswert
    FROM ${PROVISION_VIEW}
    ${buildProvisionWhere(filter, { ignoreVertreter: true })}
    GROUP BY vertreter_nr
    ORDER BY provisionswert DESC
  `);

  return rows.map((row) => ({
    vertreterNr: toNullableNumber(row.vertreter_nr),
    vertreterName: row.vertreter_name,
    provisionswert: toNumber(row.provisionswert),
  }));
}
