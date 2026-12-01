-- Provisionszeilen von Brand (mandant_sk = 1) mit aktuellem Kunden- und Artikelstamm.
-- Kunde und Artikel werden über den Geschäftsschlüssel mit dem aktuellen Stammsatz verknüpft,
-- weil fact_provision auf historische Versionen (SCD2) der Dimensionen verweist.
-- Anwenden: npm run db:view (erstmaliges Anlegen). Änderungen an der View brauchen DROP/ALTER-Rechte.
CREATE VIEW v_provisionsabrechnung AS
SELECT
    'Brand' AS firma,
    f.km AS km,
    f.vertreter_nr AS vertreter_nr,
    v.name AS vertreter_name,
    f.auftrag_nr AS auftrag_nr,
    f.position_nr AS position_nr,
    f.rechnung_nr AS rechnung_nr,
    STR_TO_DATE(NULLIF(f.rechnungsdatum_roh, 0), '%Y%m%d') AS rechnungsdatum,
    f.konto_nr AS konto_nr,
    k.name_1 AS kunde_name,
    k.ort AS kunde_ort,
    TRIM(f.sach_nr) AS sach_nr,
    a.bezeichnung_1 AS teilebezeichnung,
    f.gesamtmenge AS gesamtmenge,
    f.bruttopreis AS bruttopreis,
    f.rechnungsbetrag AS rechnungsbetrag,
    f.provisionssatz AS provisionssatz,
    f.provisionssplit AS provisionssplit,
    -- Gutschriften (negativer Rechnungsbetrag) werden vorzeichenkorrigiert.
    CASE WHEN f.rechnungsbetrag < 0 THEN -f.provisionswert ELSE f.provisionswert END AS provisionswert,
    f.waehrung AS waehrung,
    a.produktklasse AS produktklasse,
    a.produktklasse_bez AS produktklasse_bez,
    a.unterklasse AS unterklasse,
    a.teileart AS teileart
FROM fact_provision f
INNER JOIN dim_kunde k
    ON k.mandant_sk = f.mandant_sk
    AND k.kunde_nr = CAST(f.konto_nr AS CHAR)
    AND k.ist_aktuell = 1
    AND k.hat_stammsatz = 1
INNER JOIN dim_artikel a
    ON a.mandant_sk = f.mandant_sk
    AND a.artikel_nr = TRIM(f.sach_nr)
    AND a.ist_aktuell = 1
    AND a.hat_teilestamm = 1
LEFT JOIN dim_provisionsvertreter v
    ON v.mandant_sk = f.mandant_sk
    AND v.vertreter_nr = f.vertreter_nr
    AND v.ist_aktuell = 1
WHERE f.mandant_sk = 1
    AND f.ist_aktuell = 1;
