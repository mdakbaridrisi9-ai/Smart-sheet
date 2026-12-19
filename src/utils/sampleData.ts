import { PageSetup, SheetData, WorkbookData } from '../types/spreadsheet';
import { cellKey, uid } from './cellRef';

export function createDefaultPageSetup(): PageSetup {
  return {
    orientation: 'landscape',
    paperSize: 'A4',
    margins: 'normal',
    scaleToFit: 100,
    headerText: 'SMART SHEET',
    footerText: 'Page &P',
    printGridlines: true,
    printHeadings: false,
    pageBreakRows: [],
    pageBreakCols: [],
  };
}

export function createBlankSheet(name = 'Sheet1', tabColor?: string): SheetData {
  return {
    id: uid('sh'),
    name,
    tabColor,
    cells: {},
    rowHeights: {},
    colWidths: {},
    hiddenRows: [],
    hiddenCols: [],
    mergedCells: [],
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
}

export function createBlankWorkbook(name = 'Book1'): WorkbookData {
  const s1 = createBlankSheet('Sheet1');
  return {
    id: uid('wb'),
    name,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    activeSheetId: s1.id,
    sheets: [s1],
    namedRanges: [],
    calcMode: 'auto',
  };
}

/** Rich realistic initial workbook demonstrating formulas, styling, conditional formatting, and live charts */
export function createStarterWorkbook(): WorkbookData {
  const summary = createBlankSheet('Summary', '#107c41');
  const sales = createBlankSheet('Sales Data', '#185abd');
  const expenses = createBlankSheet('Expenses', '#b45309');

  // --- SHEET 1: SUMMARY ---
  summary.colWidths = {
    0: 165,
    1: 118,
    2: 118,
    3: 118,
    4: 118,
    5: 130,
    6: 108,
    7: 115,
  };
  summary.rowHeights = {
    0: 36,
    1: 22,
    2: 12,
    3: 28,
    9: 26,
    11: 26,
    12: 24,
  };
  summary.freezeRows = 4;
  summary.mergedCells = [
    { startRow: 0, startCol: 0, endRow: 0, endCol: 7 },
    { startRow: 1, startCol: 0, endRow: 1, endCol: 7 },
  ];

  // Title banner
  summary.cells[cellKey(0, 0)] = {
    raw: 'Q4 2026 FINANCIAL PERFORMANCE OVERVIEW',
    style: {
      bold: true,
      fontSize: 15,
      color: '#ffffff',
      fillColor: '#107c41',
      hAlign: 'left',
      vAlign: 'middle',
      indent: 1,
    },
  };
  summary.cells[cellKey(1, 0)] = {
    raw: 'Regional Revenue, Operating Expenses & Margin Summary  •  All figures linked dynamically via formulas',
    style: {
      italic: true,
      fontSize: 10,
      color: '#185c37',
      fillColor: '#e6f4ec',
      hAlign: 'left',
      vAlign: 'middle',
      indent: 1,
    },
  };

  // Headers row 3
  const headers = ['Region', 'Oct Revenue', 'Nov Revenue', 'Dec Revenue', 'Q4 Target', 'Q4 Total', 'Variance %', 'Status'];
  headers.forEach((h, c) => {
    summary.cells[cellKey(3, c)] = {
      raw: h,
      style: {
        bold: true,
        fontSize: 11,
        color: '#ffffff',
        fillColor: '#185c37',
        hAlign: c === 0 || c === 7 ? 'left' : 'right',
        vAlign: 'middle',
        borders: {
          bottom: { style: 'medium', color: '#0a522a' },
        },
      },
    };
  });

  const rows = [
    ['North America', 48500, 52400, 61200, 155000],
    ['Europe & UK', 36200, 39800, 44900, 118000],
    ['Asia Pacific', 28400, 33100, 41500, 96000],
    ['Latin America', 16800, 18900, 22400, 60000],
    ['Middle East', 14200, 15600, 19300, 46000],
  ];

  rows.forEach((r, idx) => {
    const rowIdx = 4 + idx;
    const excelRow = rowIdx + 1;
    const bg = idx % 2 === 1 ? '#f5faf7' : '#ffffff';

    summary.cells[cellKey(rowIdx, 0)] = {
      raw: String(r[0]),
      style: { bold: true, fillColor: bg, hAlign: 'left', vAlign: 'middle', borders: { bottom: { style: 'thin', color: '#dce6e0' } } },
    };
    [1, 2, 3, 4].forEach((c) => {
      summary.cells[cellKey(rowIdx, c)] = {
        raw: String(r[c]),
        style: { numberFormat: 'currency', decimals: 0, fillColor: bg, hAlign: 'right', vAlign: 'middle', borders: { bottom: { style: 'thin', color: '#dce6e0' } } },
      };
    });
    summary.cells[cellKey(rowIdx, 5)] = {
      raw: `=SUM(B${excelRow}:D${excelRow})`,
      style: { bold: true, numberFormat: 'currency', decimals: 0, fillColor: bg, hAlign: 'right', vAlign: 'middle', borders: { bottom: { style: 'thin', color: '#dce6e0' } } },
    };
    summary.cells[cellKey(rowIdx, 6)] = {
      raw: `=ROUND((F${excelRow}-E${excelRow})/E${excelRow},4)`,
      style: { numberFormat: 'percentage', decimals: 1, fillColor: bg, hAlign: 'right', vAlign: 'middle', borders: { bottom: { style: 'thin', color: '#dce6e0' } } },
    };
    summary.cells[cellKey(rowIdx, 7)] = {
      raw: `=IF(F${excelRow}>=E${excelRow},"On Target","Below Plan")`,
      style: {
        bold: true,
        fontSize: 10,
        color: '#0f5132',
        fillColor: bg,
        hAlign: 'left',
        vAlign: 'middle',
        borders: { bottom: { style: 'thin', color: '#dce6e0' } },
      },
    };
  });

  // Totals Row (index 9 / Excel row 10)
  summary.cells[cellKey(9, 0)] = {
    raw: 'Total Revenue',
    style: {
      bold: true,
      fillColor: '#e6f4ec',
      hAlign: 'left',
      vAlign: 'middle',
      borders: { top: { style: 'medium', color: '#107c41' }, bottom: { style: 'double', color: '#107c41' } },
    },
  };
  ['B', 'C', 'D', 'E', 'F'].forEach((colLetter, idx) => {
    summary.cells[cellKey(9, idx + 1)] = {
      raw: `=SUM(${colLetter}5:${colLetter}9)`,
      style: {
        bold: true,
        numberFormat: 'currency',
        decimals: 0,
        fillColor: '#e6f4ec',
        hAlign: 'right',
        vAlign: 'middle',
        borders: { top: { style: 'medium', color: '#107c41' }, bottom: { style: 'double', color: '#107c41' } },
      },
    };
  });
  summary.cells[cellKey(9, 6)] = {
    raw: '=ROUND((F10-E10)/E10,4)',
    style: {
      bold: true,
      numberFormat: 'percentage',
      decimals: 1,
      fillColor: '#e6f4ec',
      hAlign: 'right',
      vAlign: 'middle',
      borders: { top: { style: 'medium', color: '#107c41' }, bottom: { style: 'double', color: '#107c41' } },
    },
  };
  summary.cells[cellKey(9, 7)] = {
    raw: '=IF(F10>=E10,"Beat Plan","Review")',
    style: {
      bold: true,
      color: '#0a522a',
      fillColor: '#e6f4ec',
      hAlign: 'left',
      vAlign: 'middle',
      borders: { top: { style: 'medium', color: '#107c41' }, bottom: { style: 'double', color: '#107c41' } },
    },
  };

  // KPI Executive Snapshot table (rows 11-16)
  summary.cells[cellKey(11, 0)] = {
    raw: 'Key Financial Metrics',
    style: { bold: true, color: '#ffffff', fillColor: '#2c3e35', hAlign: 'left', vAlign: 'middle' },
  };
  summary.cells[cellKey(11, 1)] = {
    raw: 'Value',
    style: { bold: true, color: '#ffffff', fillColor: '#2c3e35', hAlign: 'right', vAlign: 'middle' },
  };
  summary.cells[cellKey(11, 2)] = {
    raw: 'Note',
    style: { bold: true, color: '#ffffff', fillColor: '#2c3e35', hAlign: 'left', vAlign: 'middle' },
  };

  const kpis = [
    ['Average Regional Q4', '=AVERAGE(F5:F9)', 'currency', 'Mean revenue per region'],
    ['Highest Region Q4', '=MAX(F5:F9)', 'currency', '=INDEX(A5:A9,MATCH(MAX(F5:F9),F5:F9,0))'],
    ['Lowest Region Q4', '=MIN(F5:F9)', 'currency', '=INDEX(A5:A9,MATCH(MIN(F5:F9),F5:F9,0))'],
    ['Total Q4 Expenses', '=SUM(Expenses!E4:E11)', 'currency', 'Linked from Expenses sheet'],
    ['Net Operating Profit', '=F10-B15', 'currency', 'Revenue minus Expenses'],
    ['Operating Margin', '=IFERROR(B16/F10,0)', 'percentage', 'Profitability ratio'],
    ['Targets Met Count', '=COUNTIF(H5:H9,"On Target")', 'general', 'Regions hitting Q4 goal'],
  ];

  kpis.forEach((k, i) => {
    const r = 12 + i;
    summary.cells[cellKey(r, 0)] = {
      raw: k[0],
      style: { bold: i === 4 || i === 5, fillColor: i % 2 === 1 ? '#f8faf9' : '#ffffff', borders: { bottom: { style: 'thin', color: '#e2e8e4' } } },
    };
    summary.cells[cellKey(r, 1)] = {
      raw: k[1],
      style: {
        bold: true,
        numberFormat: k[2] as 'currency' | 'percentage' | 'general',
        decimals: k[2] === 'currency' ? 0 : k[2] === 'percentage' ? 1 : 0,
        color: i === 4 ? '#107c41' : '#151a17',
        fillColor: i % 2 === 1 ? '#f8faf9' : '#ffffff',
        hAlign: 'right',
        borders: { bottom: { style: 'thin', color: '#e2e8e4' } },
      },
    };
    summary.cells[cellKey(r, 2)] = {
      raw: k[3],
      style: {
        italic: true,
        fontSize: 10,
        color: '#4e5d55',
        fillColor: i % 2 === 1 ? '#f8faf9' : '#ffffff',
        borders: { bottom: { style: 'thin', color: '#e2e8e4' } },
      },
    };
  });

  // Conditional formatting data bars on Q4 Total & red for negative variance
  summary.conditionalRules.push(
    {
      id: uid('cf'),
      range: { startRow: 4, startCol: 5, endRow: 8, endCol: 5 },
      type: 'dataBar',
      barColor: '#22a35d',
    },
    {
      id: uid('cf'),
      range: { startRow: 4, startCol: 6, endRow: 8, endCol: 6 },
      type: 'negativeRed',
      fillColor: '#fde8e8',
      textColor: '#b91c1c',
    }
  );

  // Add a sample cell comment
  summary.cells[cellKey(4, 5)].comment = {
    author: 'Finance Team',
    text: 'North America exceeded Q4 quota by 4.6% driven by enterprise renewals in December.',
    createdAt: Date.now() - 86400000,
  };

  // Linked floating charts positioned cleanly to the right of the KPI table / below totals
  summary.objects.push(
    {
      id: uid('ch'),
      kind: 'chart',
      chartType: 'column',
      title: 'Q4 Monthly Revenue by Region',
      range: 'A4:D9',
      x: 420,
      y: 280,
      width: 470,
      height: 255,
      palette: 'green',
      legendPosition: 'bottom',
    },
    {
      id: uid('ch'),
      kind: 'chart',
      chartType: 'doughnut',
      title: 'Q4 Total Share by Region',
      range: 'A4:A9',
      x: 40,
      y: 495,
      width: 350,
      height: 235,
      palette: 'ocean',
      legendPosition: 'right',
    }
  );
  // Make the doughnut chart point cleanly at Region + Q4 Total via a mini summary block
  summary.cells[cellKey(20, 0)] = { raw: 'Region', style: { bold: true, fillColor: '#eef3f0' } };
  summary.cells[cellKey(20, 1)] = { raw: 'Q4 Share', style: { bold: true, fillColor: '#eef3f0', hAlign: 'right' } };
  rows.forEach((r, i) => {
    summary.cells[cellKey(21 + i, 0)] = { raw: `=A${5 + i}`, style: { fontSize: 10 } };
    summary.cells[cellKey(21 + i, 1)] = { raw: `=F${5 + i}`, style: { numberFormat: 'currency', decimals: 0, fontSize: 10, hAlign: 'right' } };
  });
  if (summary.objects[1]?.kind === 'chart') {
    summary.objects[1].range = 'A21:B26';
    summary.objects[1].x = 40;
    summary.objects[1].y = 660;
    summary.objects[1].height = 240;
    summary.objects[1].width = 360;
    // Place column chart beside KPI table without overlapping the main table
    summary.objects[0].x = 340;
    summary.objects[0].y = 285;
    summary.objects[0].width = 520;
    summary.objects[0].height = 260;
  }

  // --- SHEET 2: SALES DATA ---
  sales.colWidths = { 0: 95, 1: 120, 2: 145, 3: 115, 4: 82, 5: 105, 6: 115 };
  sales.cells[cellKey(0, 0)] = {
    raw: 'DEAL PIPELINE & CLOSED SALES LEDGER',
    style: { bold: true, fontSize: 13, color: '#ffffff', fillColor: '#185abd', hAlign: 'left', vAlign: 'middle', indent: 1 },
  };
  sales.mergedCells = [{ startRow: 0, startCol: 0, endRow: 0, endCol: 6 }];
  sales.rowHeights = { 0: 32, 2: 26 };
  sales.freezeRows = 3;

  const salesHeaders = ['Order ID', 'Region', 'Product Line', 'Rep Name', 'Units', 'Unit Price', 'Order Total'];
  salesHeaders.forEach((h, c) => {
    sales.cells[cellKey(2, c)] = {
      raw: h,
      style: { bold: true, color: '#ffffff', fillColor: '#104088', hAlign: c >= 4 ? 'right' : 'left', vAlign: 'middle' },
    };
  });

  const deals = [
    ['ORD-1041', 'North America', 'Enterprise Suite', 'Sarah Chen', 18, 2400],
    ['ORD-1042', 'Europe & UK', 'Analytics Pro', 'Liam Carter', 12, 1650],
    ['ORD-1043', 'Asia Pacific', 'Cloud Sync', 'Aarav Mehta', 25, 920],
    ['ORD-1044', 'North America', 'Analytics Pro', 'Maya Brooks', 15, 1650],
    ['ORD-1045', 'Latin America', 'Team Starter', 'Diego Silva', 30, 540],
    ['ORD-1046', 'Europe & UK', 'Enterprise Suite', 'Emma Lind', 10, 2400],
    ['ORD-1047', 'Middle East', 'Cloud Sync', 'Omar Hassan', 22, 920],
    ['ORD-1048', 'Asia Pacific', 'Enterprise Suite', 'Kenji Sato', 14, 2400],
    ['ORD-1049', 'North America', 'Cloud Sync', 'Sarah Chen', 38, 920],
    ['ORD-1050', 'Europe & UK', 'Team Starter', 'Liam Carter', 40, 540],
  ];
  deals.forEach((d, idx) => {
    const r = 3 + idx;
    const ex = r + 1;
    const bg = idx % 2 === 1 ? '#f4f7fc' : '#ffffff';
    d.forEach((v, c) => {
      sales.cells[cellKey(r, c)] = {
        raw: String(v),
        style: {
          fillColor: bg,
          numberFormat: c === 5 ? 'currency' : 'general',
          decimals: c === 5 ? 2 : 0,
          hAlign: c >= 4 ? 'right' : 'left',
          borders: { bottom: { style: 'thin', color: '#dde5f2' } },
        },
      };
    });
    sales.cells[cellKey(r, 6)] = {
      raw: `=E${ex}*F${ex}`,
      style: {
        bold: true,
        fillColor: bg,
        numberFormat: 'currency',
        decimals: 2,
        hAlign: 'right',
        borders: { bottom: { style: 'thin', color: '#dde5f2' } },
      },
    };
  });
  sales.cells[cellKey(13, 0)] = { raw: 'Total', style: { bold: true, fillColor: '#e8f0fe' } };
  sales.cells[cellKey(13, 4)] = { raw: '=SUM(E4:E13)', style: { bold: true, fillColor: '#e8f0fe', hAlign: 'right' } };
  sales.cells[cellKey(13, 6)] = { raw: '=SUM(G4:G13)', style: { bold: true, fillColor: '#e8f0fe', numberFormat: 'currency', decimals: 2, hAlign: 'right' } };
  sales.filter = { range: { startRow: 2, startCol: 0, endRow: 12, endCol: 6 }, columnFilters: {} };

  // --- SHEET 3: EXPENSES ---
  expenses.colWidths = { 0: 145, 1: 120, 2: 105, 3: 105, 4: 118, 5: 105 };
  expenses.cells[cellKey(0, 0)] = {
    raw: 'Q4 OPERATING EXPENSES',
    style: { bold: true, fontSize: 13, color: '#ffffff', fillColor: '#92400e', hAlign: 'left', vAlign: 'middle', indent: 1 },
  };
  expenses.mergedCells = [{ startRow: 0, startCol: 0, endRow: 0, endCol: 5 }];
  expenses.rowHeights = { 0: 32, 2: 26 };

  ['Category', 'Department', 'Budget', 'Actual', 'Q4 Total', 'Status'].forEach((h, c) => {
    expenses.cells[cellKey(2, c)] = {
      raw: h,
      style: { bold: true, color: '#ffffff', fillColor: '#b45309', hAlign: c >= 2 && c <= 4 ? 'right' : 'left' },
    };
  });

  const expRows = [
    ['Salaries & Benefits', 'Operations', 180000, 178500],
    ['Cloud Infrastructure', 'Engineering', 48000, 52400],
    ['Paid Marketing', 'Growth', 65000, 61200],
    ['Office & Utilities', 'Facilities', 24000, 23100],
    ['Software Licenses', 'IT', 19000, 18600],
    ['Travel & Events', 'Sales', 32000, 34900],
    ['Legal & Audit', 'Finance', 16000, 14800],
    ['Support Tooling', 'Customer Success', 12000, 11400],
  ];
  expRows.forEach((e, idx) => {
    const r = 3 + idx;
    const ex = r + 1;
    const bg = idx % 2 === 1 ? '#fef9f2' : '#ffffff';
    expenses.cells[cellKey(r, 0)] = { raw: String(e[0]), style: { bold: true, fillColor: bg } };
    expenses.cells[cellKey(r, 1)] = { raw: String(e[1]), style: { fillColor: bg } };
    expenses.cells[cellKey(r, 2)] = { raw: String(e[2]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: bg } };
    expenses.cells[cellKey(r, 3)] = { raw: String(e[3]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: bg } };
    expenses.cells[cellKey(r, 4)] = { raw: `=D${ex}`, style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: bg } };
    expenses.cells[cellKey(r, 5)] = { raw: `=IF(D${ex}>C${ex},"Over Budget","Under")`, style: { fontSize: 10, fillColor: bg } };
  });
  expenses.cells[cellKey(11, 0)] = { raw: 'Total Expenses', style: { bold: true, fillColor: '#fef3c7' } };
  expenses.cells[cellKey(11, 2)] = { raw: '=SUM(C4:C11)', style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: '#fef3c7' } };
  expenses.cells[cellKey(11, 3)] = { raw: '=SUM(D4:D11)', style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: '#fef3c7' } };
  expenses.cells[cellKey(11, 4)] = { raw: '=SUM(E4:E11)', style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: '#fef3c7' } };

  return {
    id: 'wb_starter_q4',
    name: 'Q4 Financial Report',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    activeSheetId: summary.id,
    sheets: [summary, sales, expenses],
    namedRanges: [
      { id: uid('nr'), name: 'Q4_Totals', ref: 'Summary!$F$5:$F$9', sheetId: summary.id },
      { id: uid('nr'), name: 'Q4_Targets', ref: 'Summary!$E$5:$E$9', sheetId: summary.id },
    ],
    calcMode: 'auto',
  };
}

export function createTemplateWorkbook(template: 'blank' | 'budget' | 'invoice' | 'tracker'): WorkbookData {
  if (template === 'blank') return createBlankWorkbook('Untitled Workbook');
  if (template === 'budget') {
    const sh = createBlankSheet('Monthly Budget', '#107c41');
    sh.colWidths = { 0: 190, 1: 120, 2: 120, 3: 120 };
    sh.mergedCells = [{ startRow: 0, startCol: 0, endRow: 0, endCol: 3 }];
    sh.cells[cellKey(0, 0)] = {
      raw: 'PERSONAL & HOUSEHOLD MONTHLY BUDGET',
      style: { bold: true, fontSize: 13, color: '#ffffff', fillColor: '#107c41', hAlign: 'center', vAlign: 'middle' },
    };
    ['Category', 'Planned', 'Actual', 'Difference'].forEach((h, c) => {
      sh.cells[cellKey(2, c)] = { raw: h, style: { bold: true, fillColor: '#e6f4ec', hAlign: c === 0 ? 'left' : 'right' } };
    });
    const items = [
      ['Housing / Rent', 1800, 1800],
      ['Groceries', 550, 495],
      ['Utilities & Internet', 240, 268],
      ['Transportation', 300, 255],
      ['Savings & Investments', 800, 900],
      ['Entertainment', 200, 185],
    ];
    items.forEach((it, i) => {
      const r = 3 + i;
      const ex = r + 1;
      sh.cells[cellKey(r, 0)] = { raw: String(it[0]) };
      sh.cells[cellKey(r, 1)] = { raw: String(it[1]), style: { numberFormat: 'currency', hAlign: 'right' } };
      sh.cells[cellKey(r, 2)] = { raw: String(it[2]), style: { numberFormat: 'currency', hAlign: 'right' } };
      sh.cells[cellKey(r, 3)] = { raw: `=B${ex}-C${ex}`, style: { numberFormat: 'currency', hAlign: 'right', bold: true } };
    });
    sh.cells[cellKey(9, 0)] = { raw: 'Total', style: { bold: true, fillColor: '#e6f4ec' } };
    sh.cells[cellKey(9, 1)] = { raw: '=SUM(B4:B9)', style: { bold: true, numberFormat: 'currency', hAlign: 'right', fillColor: '#e6f4ec' } };
    sh.cells[cellKey(9, 2)] = { raw: '=SUM(C4:C9)', style: { bold: true, numberFormat: 'currency', hAlign: 'right', fillColor: '#e6f4ec' } };
    sh.cells[cellKey(9, 3)] = { raw: '=SUM(D4:D9)', style: { bold: true, numberFormat: 'currency', hAlign: 'right', fillColor: '#e6f4ec' } };
    return {
      id: uid('wb'),
      name: 'Monthly Budget',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      activeSheetId: sh.id,
      sheets: [sh],
      namedRanges: [],
      calcMode: 'auto',
    };
  }
  if (template === 'invoice') {
    const sh = createBlankSheet('Invoice', '#185abd');
    sh.colWidths = { 0: 220, 1: 85, 2: 115, 3: 120 };
    sh.mergedCells = [{ startRow: 0, startCol: 0, endRow: 0, endCol: 3 }];
    sh.cells[cellKey(0, 0)] = {
      raw: 'COMMERCIAL INVOICE',
      style: { bold: true, fontSize: 16, color: '#ffffff', fillColor: '#185abd', hAlign: 'left', indent: 1 },
    };
    sh.cells[cellKey(2, 0)] = { raw: 'Invoice #: INV-2026-0084', style: { bold: true } };
    sh.cells[cellKey(2, 3)] = { raw: '=TODAY()', style: { numberFormat: 'date', hAlign: 'right' } };
    ['Description', 'Qty', 'Unit Rate', 'Line Total'].forEach((h, c) => {
      sh.cells[cellKey(4, c)] = { raw: h, style: { bold: true, color: '#ffffff', fillColor: '#104088', hAlign: c === 0 ? 'left' : 'right' } };
    });
    const lines = [
      ['Product Design Sprint', 1, 3500],
      ['Frontend Engineering (Hours)', 40, 125],
      ['Cloud Setup & QA Testing', 1, 1400],
    ];
    lines.forEach((l, i) => {
      const r = 5 + i;
      const ex = r + 1;
      sh.cells[cellKey(r, 0)] = { raw: String(l[0]) };
      sh.cells[cellKey(r, 1)] = { raw: String(l[1]), style: { hAlign: 'right' } };
      sh.cells[cellKey(r, 2)] = { raw: String(l[2]), style: { numberFormat: 'currency', hAlign: 'right' } };
      sh.cells[cellKey(r, 3)] = { raw: `=B${ex}*C${ex}`, style: { numberFormat: 'currency', hAlign: 'right' } };
    });
    sh.cells[cellKey(9, 2)] = { raw: 'Subtotal', style: { bold: true, hAlign: 'right' } };
    sh.cells[cellKey(9, 3)] = { raw: '=SUM(D6:D8)', style: { numberFormat: 'currency', hAlign: 'right' } };
    sh.cells[cellKey(10, 2)] = { raw: 'Tax (8%)', style: { bold: true, hAlign: 'right' } };
    sh.cells[cellKey(10, 3)] = { raw: '=D10*0.08', style: { numberFormat: 'currency', hAlign: 'right' } };
    sh.cells[cellKey(11, 2)] = { raw: 'Total Due', style: { bold: true, hAlign: 'right', fillColor: '#e8f0fe' } };
    sh.cells[cellKey(11, 3)] = { raw: '=D10+D11', style: { bold: true, numberFormat: 'currency', hAlign: 'right', fillColor: '#e8f0fe' } };
    return {
      id: uid('wb'),
      name: 'Client Invoice',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      activeSheetId: sh.id,
      sheets: [sh],
      namedRanges: [],
      calcMode: 'auto',
    };
  }
  // tracker
  const sh = createBlankSheet('Project Tracker', '#6b3fa0');
  sh.colWidths = { 0: 210, 1: 120, 2: 110, 3: 100, 4: 110 };
  sh.mergedCells = [{ startRow: 0, startCol: 0, endRow: 0, endCol: 4 }];
  sh.cells[cellKey(0, 0)] = {
    raw: 'PROJECT MILESTONE SCHEDULE',
    style: { bold: true, fontSize: 13, color: '#ffffff', fillColor: '#6b3fa0', hAlign: 'left', indent: 1 },
  };
  ['Task Name', 'Owner', 'Status', 'Progress', 'Priority'].forEach((h, c) => {
    sh.cells[cellKey(2, c)] = { raw: h, style: { bold: true, fillColor: '#f2ebf9', hAlign: c === 3 ? 'right' : 'left' } };
  });
  const tasks = [
    ['Requirements Gathering', 'Alex Kim', 'Complete', 1, 'High'],
    ['System Architecture', 'Priya Nair', 'Complete', 1, 'High'],
    ['Core Grid Build', 'Sam Rivera', 'In Progress', 0.75, 'High'],
    ['Chart Integration', 'Dana Cole', 'In Progress', 0.5, 'Medium'],
    ['QA & Deployment', 'Alex Kim', 'Planned', 0.1, 'Medium'],
  ];
  tasks.forEach((t, i) => {
    const r = 3 + i;
    t.forEach((val, c) => {
      sh.cells[cellKey(r, c)] = {
        raw: String(val),
        style: { numberFormat: c === 3 ? 'percentage' : 'general', hAlign: c === 3 ? 'right' : 'left' },
      };
    });
  });
  sh.cells[cellKey(9, 0)] = { raw: 'Average Completion', style: { bold: true, fillColor: '#f2ebf9' } };
  sh.cells[cellKey(9, 3)] = { raw: '=AVERAGE(D4:D8)', style: { bold: true, numberFormat: 'percentage', hAlign: 'right', fillColor: '#f2ebf9' } };
  sh.conditionalRules.push({
    id: uid('cf'),
    range: { startRow: 3, startCol: 3, endRow: 7, endCol: 3 },
    type: 'dataBar',
    barColor: '#6b3fa0',
  });
  return {
    id: uid('wb'),
    name: 'Project Tracker',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    activeSheetId: sh.id,
    sheets: [sh],
    namedRanges: [],
    calcMode: 'auto',
  };
}
