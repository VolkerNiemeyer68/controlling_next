"use server";

import { requireModuleAccess } from "@/actions/users/require-module-access";
import { Prisma } from "@/generated/prisma/client";
import { AccessModule } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { getTrendGranularity } from "@/lib/provisionen/period";
import { buildProvisionWhere, PROVISION_VIEW } from "@/lib/provisionen/provision-query";
import { toNumber, type NumericColumn } from "@/lib/provisionen/to-number";
import type { ProvisionFilter, ProvisionVerlauf, TrendGranularity } from "@/types/provision";

type VerlaufRow = {
  zeitraum: string;
  provisionswert: NumericColumn;
};

// Feste Formate aus dem Code (kein Benutzerinput), daher sicher als Raw-SQL.
const ZEITRAUM_FORMAT: Record<TrendGranularity, Prisma.Sql> = {
  month: Prisma.raw("'%Y-%m-01'"),
  day: Prisma.raw("'%Y-%m-%d'"),
};

export async function getProvisionVerlauf(filter: ProvisionFilter): Promise<ProvisionVerlauf> {
  await requireModuleAccess(AccessModule.PROVISIONEN);

  const granularity = getTrendGranularity(filter);

  const rows = await prisma.$queryRaw<VerlaufRow[]>(Prisma.sql`
    SELECT
      DATE_FORMAT(rechnungsdatum, ${ZEITRAUM_FORMAT[granularity]}) AS zeitraum,
      SUM(provisionswert) AS provisionswert
    FROM ${PROVISION_VIEW}
    ${buildProvisionWhere(filter, { requireRechnungsdatum: true })}
    GROUP BY zeitraum
    ORDER BY zeitraum
  `);

  return {
    granularity,
    punkte: rows.map((row) => ({ zeitraum: row.zeitraum, provisionswert: toNumber(row.provisionswert) })),
  };
}
