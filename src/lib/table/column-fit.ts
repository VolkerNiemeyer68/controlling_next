import type { MRT_ColumnDef, MRT_RowData } from "material-react-table";

const CHARACTER_WIDTH = 7.5;
const CELL_PADDING = 32;
// Platz für Sortier-, Filter- und Aktionssymbole in der Kopfzeile.
const HEADER_ICONS_WIDTH = 72;
const MIN_COLUMN_WIDTH = 90;
const MAX_COLUMN_WIDTH = 480;

// Schätzt die Spaltenbreite aus Kopfzeile und längstem Inhalt.
export function fitColumnSize(header: string, values: readonly string[]): number {
  const longestValue = values.reduce((longest, value) => Math.max(longest, value.length), 0);
  const contentWidth = longestValue * CHARACTER_WIDTH + CELL_PADDING;
  const headerWidth = header.length * CHARACTER_WIDTH * 1.1 + CELL_PADDING + HEADER_ICONS_WIDTH;
  return Math.round(Math.min(Math.max(contentWidth, headerWidth, MIN_COLUMN_WIDTH), MAX_COLUMN_WIDTH));
}

function uniqueSortedValues(values: readonly string[]): string[] {
  return [...new Set(values.filter((value) => value !== ""))].sort((first, second) =>
    first.localeCompare(second, "de", { numeric: true }),
  );
}

// Textspalte mit angepasster Breite und Mehrfachauswahl als Filter.
export function createTextColumn<TRow extends MRT_RowData>({
  id,
  header,
  rows,
  getText,
}: {
  id: string;
  header: string;
  rows: readonly TRow[];
  getText: (row: TRow) => string;
}): MRT_ColumnDef<TRow> {
  const values = rows.map(getText);
  return {
    id,
    header,
    accessorFn: getText,
    size: fitColumnSize(header, values),
    filterVariant: "multi-select",
    filterFn: "arrIncludesSome",
    filterSelectOptions: uniqueSortedValues(values),
  };
}
