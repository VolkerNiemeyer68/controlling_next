"use client";

import { useMemo } from "react";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import Button from "@mui/material/Button";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import {
  MaterialReactTable,
  useMaterialReactTable,
  type MRT_ColumnDef,
  type MRT_TableInstance,
} from "material-react-table";
import { MRT_Localization_DE } from "material-react-table/locales/de";
import { MRT_Localization_EN } from "material-react-table/locales/en";

import { useLanguage } from "@/components/layout/language-provider";
import { DETAIL_ROW_LIMIT } from "@/lib/provisionen/constants";
import { downloadExcel } from "@/lib/provisionen/download-excel";
import { formatIsoDate, formatNumber, getLocale } from "@/lib/provisionen/format";
import { createTextColumn, fitColumnSize } from "@/lib/table/column-fit";
import type { ProvisionDetailZeile } from "@/types/provision";

// Flat Design im Corporate Design: Primärfarbe, keine Rundungen.
const tableTheme = createTheme({
  palette: { primary: { main: "#003C5C" } },
  shape: { borderRadius: 0 },
});

const PAGE_SIZES = [25, 50, 100, 250];

export function DetailTable({ zeilen }: { zeilen: ProvisionDetailZeile[] }) {
  const { language, messages } = useLanguage();

  const columns = useMemo<MRT_ColumnDef<ProvisionDetailZeile>[]>(() => {
    const textColumn = (key: keyof ProvisionDetailZeile, header: string): MRT_ColumnDef<ProvisionDetailZeile> =>
      createTextColumn({ id: key, header, rows: zeilen, getText: (zeile) => String(zeile[key] ?? "") });
    const numberColumn = (
      key: keyof ProvisionDetailZeile,
      header: string,
      fractionDigits: number,
    ): MRT_ColumnDef<ProvisionDetailZeile> => ({
      accessorKey: key,
      header,
      size: fitColumnSize(
        header,
        zeilen.map((zeile) => formatNumber(zeile[key] as number | null, language, fractionDigits)),
      ),
      muiTableHeadCellProps: { align: "right" },
      muiTableBodyCellProps: { align: "right" },
      Cell: ({ cell }) => formatNumber(cell.getValue<number | null>(), language, fractionDigits),
    });
    // Bezeichner wie KM, Vertreter- und Konto-Nr. sind Zahlen, werden aber ohne Tausendertrenner angezeigt.
    return [
      textColumn("firma", messages.colCompany),
      textColumn("km", messages.colMonthKey),
      textColumn("vertreterNr", messages.colRepNo),
      textColumn("vertreterName", messages.colRepName),
      textColumn("auftragNr", messages.colOrderNo),
      textColumn("positionNr", messages.colPositionNo),
      textColumn("rechnungNr", messages.colInvoiceNo),
      createTextColumn({
        id: "rechnungsdatum",
        header: messages.colInvoiceDate,
        rows: zeilen,
        getText: (zeile) => formatIsoDate(zeile.rechnungsdatum, language),
      }),
      textColumn("kontoNr", messages.colAccountNo),
      textColumn("kundeName", messages.colCustomerName),
      textColumn("kundeOrt", messages.colCity),
      textColumn("sachNr", messages.colPartNo),
      textColumn("teilebezeichnung", messages.colPartDescription),
      numberColumn("gesamtmenge", messages.colQuantity, 0),
      numberColumn("bruttopreis", messages.colGrossPrice, 2),
      numberColumn("rechnungsbetrag", messages.colInvoiceAmount, 2),
      numberColumn("provisionssatz", messages.colCommissionRate, 2),
      numberColumn("provisionssplit", messages.colCommissionSplit, 2),
      numberColumn("provisionswert", messages.colCommissionValue, 2),
      textColumn("waehrung", messages.colCurrency),
      textColumn("produktklasse", messages.colClass),
      textColumn("produktklasseBezeichnung", messages.colClassName),
      textColumn("unterklasse", messages.colSubclass),
      textColumn("teileart", messages.colPartType),
    ];
  }, [language, messages, zeilen]);

  const exportFilteredRows = async (table: MRT_TableInstance<ProvisionDetailZeile>) => {
    const visibleColumns = table.getVisibleLeafColumns();
    const rows = table.getPrePaginationRowModel().rows.map((row) =>
      visibleColumns.map((column) => {
        const cellValue = row.getValue<unknown>(column.id);
        if (typeof cellValue === "number") return cellValue;
        return cellValue === null || cellValue === undefined || cellValue === "" ? null : String(cellValue);
      }),
    );

    const fileDate = new Date().toISOString().slice(0, 10);
    await downloadExcel({
      fileName: `${messages.exportFileName}_${fileDate}.xlsx`,
      sheetName: messages.exportFileName,
      headers: visibleColumns.map((column) => String(column.columnDef.header)),
      rows,
    });
  };

  const table = useMaterialReactTable({
    columns,
    data: zeilen,
    localization: language === "de" ? MRT_Localization_DE : MRT_Localization_EN,
    enableStickyHeader: true,
    layoutMode: "grid-no-grow",
    initialState: { density: "compact", pagination: { pageIndex: 0, pageSize: 50 } },
    muiPaginationProps: { rowsPerPageOptions: PAGE_SIZES },
    muiTablePaperProps: { elevation: 0, sx: { border: "1px solid #C2CFDD" } },
    muiTableContainerProps: { sx: { maxHeight: 560 } },
    renderTopToolbarCustomActions: ({ table: currentTable }) => (
      <Button
        startIcon={<DownloadOutlined />}
        disabled={currentTable.getPrePaginationRowModel().rows.length === 0}
        onClick={() => exportFilteredRows(currentTable)}
      >
        {messages.exportExcel}
      </Button>
    ),
  });

  const count = zeilen.length.toLocaleString(getLocale(language));
  const isLimited = zeilen.length >= DETAIL_ROW_LIMIT;
  const subtitle = (isLimited ? messages.detailLimited : messages.detailCount).replace("{count}", count);

  return (
    <section className="flex min-w-0 flex-col gap-2">
      <div>
        <h2 className="text-base font-bold text-brand">{messages.detailTitle}</h2>
        <p className="text-sm text-brand-70">{subtitle}</p>
      </div>
      <ThemeProvider theme={tableTheme}>
        <MaterialReactTable table={table} />
      </ThemeProvider>
    </section>
  );
}
