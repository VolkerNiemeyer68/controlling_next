export type ProvisionFilter = {
  /** Rechnungsdatum von (inklusive), ISO-Format YYYY-MM-DD */
  from?: string;
  /** Rechnungsdatum bis (inklusive), ISO-Format YYYY-MM-DD */
  to?: string;
  vertreterNr?: number;
  produktklasse?: string;
};

export type ProvisionKennzahlen = {
  provisionswert: number;
  rechnungsbetrag: number;
  positionen: number;
};

export type TrendGranularity = "month" | "day";

export type ProvisionZeitraumPunkt = {
  /** Erster Tag des Monats bzw. der Tag selbst, ISO-Format YYYY-MM-DD */
  zeitraum: string;
  provisionswert: number;
};

export type ProvisionVerlauf = {
  granularity: TrendGranularity;
  punkte: ProvisionZeitraumPunkt[];
};

export type ProvisionVertreterSumme = {
  vertreterNr: number | null;
  vertreterName: string | null;
  provisionswert: number;
};

export type ProvisionProduktklasseSumme = {
  produktklasse: string | null;
  produktklasseBezeichnung: string | null;
  provisionswert: number;
};

export type ProvisionDetailZeile = {
  firma: string;
  km: number | null;
  vertreterNr: number | null;
  vertreterName: string | null;
  auftragNr: string | null;
  positionNr: string | null;
  rechnungNr: string | null;
  rechnungsdatum: string | null;
  kontoNr: number | null;
  kundeName: string | null;
  kundeOrt: string | null;
  sachNr: string | null;
  teilebezeichnung: string | null;
  gesamtmenge: number | null;
  bruttopreis: number | null;
  rechnungsbetrag: number | null;
  provisionssatz: number | null;
  provisionssplit: number | null;
  provisionswert: number | null;
  waehrung: string | null;
  produktklasse: string | null;
  produktklasseBezeichnung: string | null;
  unterklasse: string | null;
  teileart: string | null;
};

export type ProvisionDashboardData = {
  kennzahlen: ProvisionKennzahlen;
  verlauf: ProvisionVerlauf;
  vertreter: ProvisionVertreterSumme[];
  produktklassen: ProvisionProduktklasseSumme[];
  detailZeilen: ProvisionDetailZeile[];
};
