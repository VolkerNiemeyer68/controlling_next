import { Prisma } from "@/generated/prisma/client";
import type { ProvisionFilter } from "@/types/provision";

export const PROVISION_VIEW = Prisma.raw("v_provisionsabrechnung");

type WhereOptions = {
  /** Ein Diagramm ignoriert seine eigene Auswahl und hebt sie nur hervor. */
  ignoreVertreter?: boolean;
  ignoreProduktklasse?: boolean;
  /** Zeilen ohne gültiges Rechnungsdatum lassen sich keinem Zeitraum zuordnen. */
  requireRechnungsdatum?: boolean;
};

export function buildProvisionWhere(filter: ProvisionFilter, options: WhereOptions = {}): Prisma.Sql {
  const conditions: Prisma.Sql[] = [];

  if (options.requireRechnungsdatum) conditions.push(Prisma.sql`rechnungsdatum IS NOT NULL`);
  if (filter.from) conditions.push(Prisma.sql`rechnungsdatum >= ${filter.from}`);
  if (filter.to) conditions.push(Prisma.sql`rechnungsdatum <= ${filter.to}`);
  if (filter.vertreterNr !== undefined && !options.ignoreVertreter) {
    conditions.push(Prisma.sql`vertreter_nr = ${filter.vertreterNr}`);
  }
  if (filter.produktklasse !== undefined && !options.ignoreProduktklasse) {
    conditions.push(Prisma.sql`produktklasse = ${filter.produktklasse}`);
  }

  if (conditions.length === 0) return Prisma.empty;
  return Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}`;
}
