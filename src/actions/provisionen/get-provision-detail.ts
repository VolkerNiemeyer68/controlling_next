"use server";

import { requireModuleAccess } from "@/actions/users/require-module-access";
import { Prisma } from "@/generated/prisma/client";
import { AccessModule } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { DETAIL_ROW_LIMIT } from "@/lib/provisionen/constants";
import { buildProvisionWhere, PROVISION_VIEW } from "@/lib/provisionen/provision-query";
import { toNullableNumber, type NumericColumn } from "@/lib/provisionen/to-number";
import type { ProvisionDetailZeile, ProvisionFilter } from "@/types/provision";

type DetailRow = {
  firma: string;
  km: NumericColumn | null;
  vertreter_nr: NumericColumn | null;
  vertreter_name: string | null;
  auftrag_nr: string | null;
  position_nr: string | null;
  rechnung_nr: string | null;
  rechnungsdatum: string | null;
  konto_nr: NumericColumn | null;
  kunde_name: string | null;
  kunde_ort: string | null;
  sach_nr: string | null;
  teilebezeichnung: string | null;
  gesamtmenge: NumericColumn | null;
  bruttopreis: NumericColumn | null;
  rechnungsbetrag: NumericColumn | null;
  provisionssatz: NumericColumn | null;
  provisionssplit: NumericColumn | null;
  provisionswert: NumericColumn | null;
  waehrung: string | null;
  produktklasse: string | null;
  produktklasse_bez: string | null;
  unterklasse: string | null;
  teileart: string | null;
};

export async function getProvisionDetail(filter: ProvisionFilter): Promise<ProvisionDetailZeile[]> {
  await requireModuleAccess(AccessModule.PROVISIONEN);

  // Datum als Text, damit keine Zeitzonenverschiebung beim Transport entsteht.
  const rows = await prisma.$queryRaw<DetailRow[]>(Prisma.sql`
    SELECT
      firma, km, vertreter_nr, vertreter_name, auftrag_nr, position_nr, rechnung_nr,
      DATE_FORMAT(rechnungsdatum, '%Y-%m-%d') AS rechnungsdatum,
      konto_nr, kunde_name, kunde_ort, sach_nr, teilebezeichnung,
      gesamtmenge, bruttopreis, rechnungsbetrag, provisionssatz, provisionssplit, provisionswert,
      waehrung, produktklasse, produktklasse_bez, unterklasse, teileart
    FROM ${PROVISION_VIEW}
    ${buildProvisionWhere(filter)}
    ORDER BY rechnungsdatum DESC, rechnung_nr DESC, auftrag_nr DESC, position_nr DESC
    LIMIT ${Prisma.raw(String(DETAIL_ROW_LIMIT))}
  `);

  return rows.map((row) => ({
    firma: row.firma,
    km: toNullableNumber(row.km),
    vertreterNr: toNullableNumber(row.vertreter_nr),
    vertreterName: row.vertreter_name,
    auftragNr: row.auftrag_nr,
    positionNr: row.position_nr,
    rechnungNr: row.rechnung_nr,
    rechnungsdatum: row.rechnungsdatum,
    kontoNr: toNullableNumber(row.konto_nr),
    kundeName: row.kunde_name,
    kundeOrt: row.kunde_ort,
    sachNr: row.sach_nr,
    teilebezeichnung: row.teilebezeichnung,
    gesamtmenge: toNullableNumber(row.gesamtmenge),
    bruttopreis: toNullableNumber(row.bruttopreis),
    rechnungsbetrag: toNullableNumber(row.rechnungsbetrag),
    provisionssatz: toNullableNumber(row.provisionssatz),
    provisionssplit: toNullableNumber(row.provisionssplit),
    provisionswert: toNullableNumber(row.provisionswert),
    waehrung: row.waehrung,
    produktklasse: row.produktklasse,
    produktklasseBezeichnung: row.produktklasse_bez,
    unterklasse: row.unterklasse,
    teileart: row.teileart,
  }));
}
