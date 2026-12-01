"use server";

import { requireModuleAccess } from "@/actions/users/require-module-access";
import { Prisma } from "@/generated/prisma/client";
import { AccessModule } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { buildProvisionWhere, PROVISION_VIEW } from "@/lib/provisionen/provision-query";
import { toNumber, type NumericColumn } from "@/lib/provisionen/to-number";
import type { ProvisionFilter, ProvisionKennzahlen } from "@/types/provision";

type KennzahlenRow = {
  provisionswert: NumericColumn;
  rechnungsbetrag: NumericColumn;
  positionen: NumericColumn;
};

export async function getProvisionKennzahlen(filter: ProvisionFilter): Promise<ProvisionKennzahlen> {
  await requireModuleAccess(AccessModule.PROVISIONEN);

  const [row] = await prisma.$queryRaw<KennzahlenRow[]>(Prisma.sql`
    SELECT
      COALESCE(SUM(provisionswert), 0) AS provisionswert,
      COALESCE(SUM(rechnungsbetrag), 0) AS rechnungsbetrag,
      COUNT(*) AS positionen
    FROM ${PROVISION_VIEW}
    ${buildProvisionWhere(filter)}
  `);

  return {
    provisionswert: toNumber(row.provisionswert),
    rechnungsbetrag: toNumber(row.rechnungsbetrag),
    positionen: toNumber(row.positionen),
  };
}
