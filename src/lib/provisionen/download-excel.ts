export type ExcelCell = string | number | null;

const HEADER_FILL_COLOR = "FF003C5C";
const INTEGER_FORMAT = "0";
const DECIMAL_FORMAT = "#,##0.00";

export async function downloadExcel({
  fileName,
  sheetName,
  headers,
  rows,
}: {
  fileName: string;
  sheetName: string;
  headers: string[];
  rows: ExcelCell[][];
}) {
  // exceljs ist groß und wird nur beim Export nachgeladen.
  const { Workbook } = await import("exceljs");
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet(sheetName, { views: [{ state: "frozen", ySplit: 1 }] });

  const headerRow = sheet.addRow(headers);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.eachCell((cell) => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: HEADER_FILL_COLOR } };
  });

  for (const row of rows) {
    const excelRow = sheet.addRow(row);
    excelRow.eachCell((cell) => {
      if (typeof cell.value === "number") {
        cell.numFmt = Number.isInteger(cell.value) ? INTEGER_FORMAT : DECIMAL_FORMAT;
      }
    });
  }

  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };
  sheet.columns.forEach((column, index) => {
    column.width = Math.min(Math.max(headers[index].length + 4, 12), 40);
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
