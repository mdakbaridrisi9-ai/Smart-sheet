import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SheetData, WorkbookData } from '../types/spreadsheet';
import { cellKey, formatCellValue, parseCellKey, uid } from './cellRef';
import { createDefaultPageSetup } from './sampleData';
import { SmartFormulaEngine } from '../engine/formulaEngine';

function getSheetBounds(sheet: SheetData): { maxRow: number; maxCol: number } {
  let maxRow = 0;
  let maxCol = 0;
  Object.keys(sheet.cells).forEach((k) => {
    const { row, col } = parseCellKey(k);
    if (row > maxRow) maxRow = row;
    if (col > maxCol) maxCol = col;
  });
  return { maxRow: Math.min(maxRow, 5000), maxCol: Math.min(maxCol, 150) };
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportWorkbookXLSX(workbook: WorkbookData, engine: SmartFormulaEngine): void {
  const wb = XLSX.utils.book_new();
  workbook.sheets.forEach((sheet) => {
    const { maxRow, maxCol } = getSheetBounds(sheet);
    const ws: XLSX.WorkSheet = {};
    ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: maxRow, c: maxCol } });

    Object.entries(sheet.cells).forEach(([key, cell]) => {
      if (!cell || cell.raw === '') return;
      const { row, col } = parseCellKey(key);
      const addr = XLSX.utils.encode_cell({ r: row, c: col });
      const evalVal = engine.getCellValue(sheet.id, row, col);
      if (cell.raw.startsWith('=')) {
        const isNum = typeof evalVal === 'number';
        ws[addr] = {
          t: isNum ? 'n' : 's',
          f: cell.raw.slice(1),
          v: isNum ? evalVal : evalVal !== null && evalVal !== undefined ? String(evalVal) : '',
        };
      } else {
        const n = Number(cell.raw);
        if (cell.raw.trim() !== '' && !Number.isNaN(n) && /^-?\d+(\.\d+)?$/.test(cell.raw.trim())) {
          ws[addr] = { t: 'n', v: n };
        } else if (cell.raw.toUpperCase() === 'TRUE' || cell.raw.toUpperCase() === 'FALSE') {
          ws[addr] = { t: 'b', v: cell.raw.toUpperCase() === 'TRUE' };
        } else {
          ws[addr] = { t: 's', v: cell.raw };
        }
      }
      if (cell.comment) {
        ws[addr].c = [{ a: cell.comment.author, t: cell.comment.text }];
      }
      if (cell.hyperlink) {
        ws[addr].l = { Target: cell.hyperlink.url, Tooltip: cell.hyperlink.label || cell.hyperlink.url };
      }
    });

    if (sheet.mergedCells.length > 0) {
      ws['!merges'] = sheet.mergedCells.map((m) => ({
        s: { r: m.startRow, c: m.startCol },
        e: { r: m.endRow, c: m.endCol },
      }));
    }

    const cols: { wpx: number }[] = [];
    for (let c = 0; c <= maxCol; c++) {
      cols.push({ wpx: sheet.colWidths[c] || 96 });
    }
    ws['!cols'] = cols;

    XLSX.utils.book_append_sheet(wb, ws, sheet.name.slice(0, 31));
  });

  const safeName = workbook.name.replace(/[\\/:*?"<>|]/g, '_') || 'SmartSheet';
  XLSX.writeFile(wb, `${safeName}.xlsx`);
}

export function exportSheetCSV(sheet: SheetData, workbookName: string, engine: SmartFormulaEngine): void {
  const { maxRow, maxCol } = getSheetBounds(sheet);
  const rows: string[] = [];
  for (let r = 0; r <= maxRow; r++) {
    const vals: string[] = [];
    for (let c = 0; c <= maxCol; c++) {
      const cell = sheet.cells[cellKey(r, c)];
      const rawVal = cell?.raw?.startsWith('=')
        ? engine.getCellValue(sheet.id, r, c)
        : cell?.raw ?? '';
      const text = rawVal === null || rawVal === undefined ? '' : String(rawVal);
      if (text.includes(',') || text.includes('"') || text.includes('\n')) {
        vals.push(`"${text.replace(/"/g, '""')}"`);
      } else {
        vals.push(text);
      }
    }
    rows.push(vals.join(','));
  }
  const safeName = `${workbookName}_${sheet.name}`.replace(/[\\/:*?"<>|]/g, '_');
  downloadBlob(new Blob([rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' }), `${safeName}.csv`);
}

export function exportWorkbookJSON(workbook: WorkbookData): void {
  const safeName = workbook.name.replace(/[\\/:*?"<>|]/g, '_') || 'SmartSheet';
  const payload = JSON.stringify(workbook, null, 2);
  downloadBlob(new Blob([payload], { type: 'application/json' }), `${safeName}.json`);
}

export function exportSheetPDF(
  sheet: SheetData,
  workbookName: string,
  engine: SmartFormulaEngine,
  defaultCurrency = '$'
): void {
  const { maxRow, maxCol } = getSheetBounds(sheet);
  const ps = sheet.pageSetup;
  const doc = new jsPDF({
    orientation: ps.orientation || 'landscape',
    unit: 'pt',
    format: (ps.paperSize || 'a4').toLowerCase() as 'a4' | 'letter' | 'legal',
  });

  const headRow: string[] = [];
  const body: string[][] = [];
  const colsLimit = Math.min(maxCol, 18);
  const rowsLimit = Math.min(maxRow, 300);

  for (let c = 0; c <= colsLimit; c++) {
    const cell = sheet.cells[cellKey(0, c)];
    const val = cell?.raw?.startsWith('=') ? engine.getCellValue(sheet.id, 0, c) : cell?.raw ?? '';
    headRow.push(formatCellValue(val, cell?.style, defaultCurrency));
  }
  for (let r = 1; r <= rowsLimit; r++) {
    const line: string[] = [];
    for (let c = 0; c <= colsLimit; c++) {
      const cell = sheet.cells[cellKey(r, c)];
      const val = cell?.raw?.startsWith('=') ? engine.getCellValue(sheet.id, r, c) : cell?.raw ?? '';
      line.push(formatCellValue(val, cell?.style, defaultCurrency));
    }
    body.push(line);
  }

  doc.setFontSize(13);
  doc.setTextColor(16, 124, 65);
  doc.text(`${workbookName} — ${sheet.name}`, 32, 30);

  autoTable(doc, {
    startY: 42,
    head: [headRow],
    body,
    styles: {
      fontSize: 8.5,
      cellPadding: 4,
      lineColor: [217, 224, 220],
      lineWidth: ps.printGridlines ? 0.5 : 0,
    },
    headStyles: {
      fillColor: [16, 124, 65],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    margin: ps.margins === 'narrow' ? 20 : ps.margins === 'wide' ? 50 : 32,
  });

  const safeName = `${workbookName}_${sheet.name}`.replace(/[\\/:*?"<>|]/g, '_');
  doc.save(`${safeName}.pdf`);
}

export async function importFileToWorkbook(file: File): Promise<WorkbookData> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (ext === 'json') {
    const text = await file.text();
    const parsed = JSON.parse(text) as WorkbookData;
    if (parsed && Array.isArray(parsed.sheets) && parsed.sheets.length > 0) {
      return {
        ...parsed,
        id: uid('wb'),
        updatedAt: Date.now(),
        activeSheetId: parsed.sheets[0].id,
      };
    }
    throw new Error('Invalid SMART SHEET JSON workbook file.');
  }

  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array', cellFormula: true, cellNF: true, cellStyles: true });
  const sheets: SheetData[] = wb.SheetNames.map((name) => {
    const ws = wb.Sheets[name];
    const cells: SheetData['cells'] = {};
    const colWidths: Record<number, number> = {};
    const mergedCells: SheetData['mergedCells'] = [];

    if (ws['!ref']) {
      const range = XLSX.utils.decode_range(ws['!ref']);
      for (let r = range.s.r; r <= Math.min(range.e.r, 9999); r++) {
        for (let c = range.s.c; c <= Math.min(range.e.c, 99); c++) {
          const addr = XLSX.utils.encode_cell({ r, c });
          const cell = ws[addr];
          if (!cell) continue;
          const raw = cell.f ? `=${cell.f}` : cell.v !== undefined ? String(cell.v) : '';
          if (raw === '') continue;
          cells[cellKey(r, c)] = {
            raw,
            comment:
              Array.isArray(cell.c) && cell.c[0]
                ? { author: cell.c[0].a || 'Imported', text: cell.c[0].t || '', createdAt: Date.now() }
                : undefined,
            hyperlink: cell.l?.Target ? { url: cell.l.Target, label: cell.l.Tooltip || undefined } : undefined,
          };
        }
      }
    }

    if (Array.isArray(ws['!cols'])) {
      ws['!cols'].forEach((colObj, idx) => {
        if (colObj?.wpx) colWidths[idx] = Math.max(40, Math.min(400, colObj.wpx));
        else if (colObj?.wch) colWidths[idx] = Math.max(40, Math.min(400, Math.round(colObj.wch * 8)));
      });
    }

    if (Array.isArray(ws['!merges'])) {
      ws['!merges'].forEach((m) => {
        mergedCells.push({
          startRow: m.s.r,
          startCol: m.s.c,
          endRow: m.e.r,
          endCol: m.e.c,
        });
      });
    }

    return {
      id: uid('sh'),
      name,
      cells,
      rowHeights: {},
      colWidths,
      hiddenRows: [],
      hiddenCols: [],
      mergedCells,
      conditionalRules: [],
      validations: [],
      objects: [],
      tables: [],
      freezeRows: 0,
      freezeCols: 0,
      showGridlines: true,
      showHeadings: true,
      protected: false,
      rowGroups: [],
      pageSetup: createDefaultPageSetup(),
      totalRows: 10000,
      totalCols: 100,
    };
  });

  if (sheets.length === 0) {
    throw new Error('No worksheets found in the uploaded file.');
  }

  return {
    id: uid('wb'),
    name: file.name.replace(/\.(xlsx|xls|csv)$/i, '') || 'Imported Workbook',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    activeSheetId: sheets[0].id,
    sheets,
    namedRanges: [],
    calcMode: 'auto',
    sourceFormat: (ext.toUpperCase() === 'XLS' ? 'XLS' : ext.toUpperCase() === 'CSV' ? 'CSV' : 'XLSX'),
  };
}
