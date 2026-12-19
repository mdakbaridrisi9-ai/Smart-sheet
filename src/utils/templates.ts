import { ChartObject, WorkbookData } from '../types/spreadsheet';
import { cellKey, uid } from './cellRef';
import { createBlankSheet, createBlankWorkbook, createStarterWorkbook } from './sampleData';

export type TemplateCategory =
  | 'All'
  | 'Essential'
  | 'Finance'
  | 'Education'
  | 'HR & Team'
  | 'Operations'
  | 'Analytics';

export interface TemplateMeta {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, 'All'>;
  description: string;
  accent: string;
  previewType:
    | 'blank'
    | 'budget'
    | 'expense'
    | 'invoice'
    | 'marksheet'
    | 'attendance'
    | 'salary'
    | 'employee'
    | 'sales'
    | 'inventory'
    | 'tasks'
    | 'project'
    | 'timesheet'
    | 'financial'
    | 'dashboard';
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'All',
  'Essential',
  'Finance',
  'Education',
  'HR & Team',
  'Operations',
  'Analytics',
];

export const TEMPLATE_CATALOG: TemplateMeta[] = [
  {
    id: 'blank',
    name: 'Blank Workbook',
    category: 'Essential',
    description: 'Start from a clean spreadsheet with Sheet1 ready for data and formulas.',
    accent: '#107c41',
    previewType: 'blank',
  },
  {
    id: 'monthly-budget',
    name: 'Monthly Budget',
    category: 'Finance',
    description: 'Compare planned vs. actual income and expenses with variance formulas.',
    accent: '#107c41',
    previewType: 'budget',
  },
  {
    id: 'personal-expense',
    name: 'Personal Expense Tracker',
    category: 'Finance',
    description: 'Log daily spending by category and track totals and category averages.',
    accent: '#0f766e',
    previewType: 'expense',
  },
  {
    id: 'business-invoice',
    name: 'Business Invoice',
    category: 'Finance',
    description: 'Client-ready invoice layout with automatic line totals, subtotal, and tax.',
    accent: '#185abd',
    previewType: 'invoice',
  },
  {
    id: 'student-marksheet',
    name: 'Student Marksheet',
    category: 'Education',
    description: 'Track subject scores with total marks, percentages, and auto letter grades.',
    accent: '#6b3fa0',
    previewType: 'marksheet',
  },
  {
    id: 'attendance-register',
    name: 'Attendance Register',
    category: 'Education',
    description: 'Mark daily presence (P/A/L) and calculate attendance rates automatically.',
    accent: '#0284c7',
    previewType: 'attendance',
  },
  {
    id: 'salary-calculator',
    name: 'Salary Calculator',
    category: 'HR & Team',
    description: 'Calculate gross earnings, allowances, tax deductions, and net take-home pay.',
    accent: '#15803d',
    previewType: 'salary',
  },
  {
    id: 'employee-database',
    name: 'Employee Database',
    category: 'HR & Team',
    description: 'Central staff directory with departments, roles, start dates, and filters.',
    accent: '#334155',
    previewType: 'employee',
  },
  {
    id: 'sales-report',
    name: 'Sales Report',
    category: 'Analytics',
    description: 'Monthly regional revenue summary with targets, achievement %, and chart.',
    accent: '#185abd',
    previewType: 'sales',
  },
  {
    id: 'inventory-management',
    name: 'Inventory Management',
    category: 'Operations',
    description: 'Monitor stock levels, reorder thresholds, unit values, and low-stock alerts.',
    accent: '#b45309',
    previewType: 'inventory',
  },
  {
    id: 'daily-task-planner',
    name: 'Daily Task Planner',
    category: 'Essential',
    description: 'Organize priorities, owners, due times, and completion status counts.',
    accent: '#0d9488',
    previewType: 'tasks',
  },
  {
    id: 'project-tracker',
    name: 'Project Tracker',
    category: 'Operations',
    description: 'Track milestones, progress percentages with inline data bars, and average.',
    accent: '#6b3fa0',
    previewType: 'project',
  },
  {
    id: 'time-sheet',
    name: 'Time Sheet',
    category: 'HR & Team',
    description: 'Weekly billable hours log with automatic regular, overtime, and pay totals.',
    accent: '#1d4ed8',
    previewType: 'timesheet',
  },
  {
    id: 'financial-report',
    name: 'Financial Report',
    category: 'Finance',
    description: 'Multi-sheet Q4 financial overview with linked expenses and live charts.',
    accent: '#107c41',
    previewType: 'financial',
  },
  {
    id: 'business-dashboard',
    name: 'Business Dashboard',
    category: 'Analytics',
    description: 'Executive KPI sheet combining revenue metrics with column & doughnut charts.',
    accent: '#0a522a',
    previewType: 'dashboard',
  },
];

function wrapWB(name: string, sheet: ReturnType<typeof createBlankSheet>, extraSheets: ReturnType<typeof createBlankSheet>[] = []): WorkbookData {
  return {
    id: uid('wb'),
    name,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    activeSheetId: sheet.id,
    sheets: [sheet, ...extraSheets],
    namedRanges: [],
    calcMode: 'auto',
    sourceFormat: 'SMART SHEET',
  };
}

function setBanner(
  sh: ReturnType<typeof createBlankSheet>,
  title: string,
  subtitle: string,
  cols: number,
  color: string,
  softBg: string
) {
  sh.mergedCells.push(
    { startRow: 0, startCol: 0, endRow: 0, endCol: cols - 1 },
    { startRow: 1, startCol: 0, endRow: 1, endCol: cols - 1 }
  );
  sh.rowHeights[0] = 34;
  sh.rowHeights[1] = 20;
  sh.cells[cellKey(0, 0)] = {
    raw: title,
    style: { bold: true, fontSize: 14, color: '#ffffff', fillColor: color, hAlign: 'left', vAlign: 'middle', indent: 1 },
  };
  sh.cells[cellKey(1, 0)] = {
    raw: subtitle,
    style: { italic: true, fontSize: 10, color, fillColor: softBg, hAlign: 'left', vAlign: 'middle', indent: 1 },
  };
}

function setHeaders(sh: ReturnType<typeof createBlankSheet>, row: number, headers: string[], bg: string, rightFromCol = 99) {
  sh.rowHeights[row] = 26;
  headers.forEach((h, c) => {
    sh.cells[cellKey(row, c)] = {
      raw: h,
      style: {
        bold: true,
        fontSize: 11,
        color: '#ffffff',
        fillColor: bg,
        hAlign: c >= rightFromCol ? 'right' : 'left',
        vAlign: 'middle',
      },
    };
  });
}

export function buildWorkbookFromTemplate(templateId: string): WorkbookData {
  switch (templateId) {
    case 'blank': {
      const wb = createBlankWorkbook('Untitled Workbook');
      wb.sourceFormat = 'SMART SHEET';
      return wb;
    }

    case 'monthly-budget': {
      const sh = createBlankSheet('Monthly Budget', '#107c41');
      sh.colWidths = { 0: 195, 1: 120, 2: 120, 3: 120, 4: 110 };
      setBanner(sh, 'MONTHLY BUDGET PLANNER', 'Planned vs. actual spending with automatic variance tracking', 5, '#107c41', '#e6f4ec');
      setHeaders(sh, 3, ['Category', 'Planned', 'Actual', 'Variance', '% Used'], '#185c37', 1);
      const rows = [
        ['Housing & Rent', 1800, 1800],
        ['Groceries & Dining', 600, 542],
        ['Utilities & Internet', 260, 278],
        ['Transportation', 300, 240],
        ['Health & Insurance', 350, 350],
        ['Savings & Investments', 850, 950],
        ['Entertainment & Travel', 240, 195],
      ];
      rows.forEach((r, i) => {
        const idx = 4 + i;
        const ex = idx + 1;
        const bg = i % 2 === 1 ? '#f5faf7' : '#ffffff';
        sh.cells[cellKey(idx, 0)] = { raw: String(r[0]), style: { bold: true, fillColor: bg } };
        sh.cells[cellKey(idx, 1)] = { raw: String(r[1]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: bg } };
        sh.cells[cellKey(idx, 2)] = { raw: String(r[2]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: bg } };
        sh.cells[cellKey(idx, 3)] = { raw: `=B${ex}-C${ex}`, style: { numberFormat: 'currency', decimals: 0, hAlign: 'right', bold: true, fillColor: bg } };
        sh.cells[cellKey(idx, 4)] = { raw: `=IFERROR(C${ex}/B${ex},0)`, style: { numberFormat: 'percentage', decimals: 1, hAlign: 'right', fillColor: bg } };
      });
      sh.cells[cellKey(11, 0)] = { raw: 'Total Budget', style: { bold: true, fillColor: '#e6f4ec', borders: { top: { style: 'medium', color: '#107c41' } } } };
      ['B', 'C', 'D'].forEach((col, cIdx) => {
        sh.cells[cellKey(11, cIdx + 1)] = { raw: `=SUM(${col}5:${col}11)`, style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: '#e6f4ec', borders: { top: { style: 'medium', color: '#107c41' } } } };
      });
      sh.cells[cellKey(11, 4)] = { raw: '=IFERROR(C12/B12,0)', style: { bold: true, numberFormat: 'percentage', decimals: 1, hAlign: 'right', fillColor: '#e6f4ec', borders: { top: { style: 'medium', color: '#107c41' } } } };
      sh.conditionalRules.push({ id: uid('cf'), range: { startRow: 4, startCol: 3, endRow: 10, endCol: 3 }, type: 'negativeRed' });
      return wrapWB('Monthly Budget', sh);
    }

    case 'personal-expense': {
      const sh = createBlankSheet('Expenses', '#0f766e');
      sh.colWidths = { 0: 105, 1: 185, 2: 120, 3: 110, 4: 105 };
      setBanner(sh, 'PERSONAL EXPENSE TRACKER', 'Daily log with payment method, category totals, and average spend', 5, '#0f766e', '#e6f7f5');
      setHeaders(sh, 3, ['Date', 'Description', 'Category', 'Payment', 'Amount'], '#115e59', 4);
      const rows = [
        ['2026-12-01', 'Whole Foods Market', 'Groceries', 'Card', 84.5],
        ['2026-12-02', 'City Transit Pass', 'Transport', 'Card', 65],
        ['2026-12-04', 'Electric Utility Bill', 'Utilities', 'Bank', 112.4],
        ['2026-12-06', 'Coffee & Lunch', 'Dining', 'Cash', 28.75],
        ['2026-12-09', 'Pharmacy Essentials', 'Health', 'Card', 43.2],
        ['2026-12-11', 'Online Books & Audio', 'Learning', 'Card', 34.99],
        ['2026-12-14', 'Fuel Station Refill', 'Transport', 'Card', 52],
      ];
      rows.forEach((r, i) => {
        const idx = 4 + i;
        const bg = i % 2 === 1 ? '#f0fdfa' : '#ffffff';
        r.forEach((val, c) => {
          sh.cells[cellKey(idx, c)] = {
            raw: String(val),
            style: { fillColor: bg, numberFormat: c === 4 ? 'currency' : 'general', hAlign: c === 4 ? 'right' : 'left' },
          };
        });
      });
      sh.cells[cellKey(11, 3)] = { raw: 'Total Spend', style: { bold: true, hAlign: 'right', fillColor: '#ccfbf1' } };
      sh.cells[cellKey(11, 4)] = { raw: '=SUM(E5:E11)', style: { bold: true, numberFormat: 'currency', hAlign: 'right', fillColor: '#ccfbf1' } };
      sh.cells[cellKey(12, 3)] = { raw: 'Average Entry', style: { bold: true, hAlign: 'right' } };
      sh.cells[cellKey(12, 4)] = { raw: '=AVERAGE(E5:E11)', style: { bold: true, numberFormat: 'currency', hAlign: 'right' } };
      sh.conditionalRules.push({ id: uid('cf'), range: { startRow: 4, startCol: 4, endRow: 10, endCol: 4 }, type: 'dataBar', barColor: '#0f766e' });
      return wrapWB('Personal Expense Tracker', sh);
    }

    case 'business-invoice': {
      const sh = createBlankSheet('Invoice', '#185abd');
      sh.colWidths = { 0: 250, 1: 85, 2: 115, 3: 125 };
      setBanner(sh, 'BUSINESS INVOICE', 'Invoice #INV-2026-0142  •  Net 30 Terms', 4, '#185abd', '#e8f0fe');
      sh.cells[cellKey(3, 0)] = { raw: 'Bill To: Northwind Solutions Ltd.', style: { bold: true } };
      sh.cells[cellKey(3, 2)] = { raw: 'Invoice Date:', style: { bold: true, hAlign: 'right' } };
      sh.cells[cellKey(3, 3)] = { raw: '=TODAY()', style: { numberFormat: 'date', hAlign: 'right' } };
      setHeaders(sh, 5, ['Service / Item Description', 'Qty', 'Unit Price', 'Amount'], '#104088', 1);
      const items = [
        ['UI/UX Product Design Sprint', 1, 3200],
        ['Web Application Engineering (hrs)', 42, 120],
        ['Analytics Dashboard Setup', 1, 1450],
        ['QA & Deployment Handover', 1, 750],
      ];
      items.forEach((it, i) => {
        const r = 6 + i;
        const ex = r + 1;
        sh.cells[cellKey(r, 0)] = { raw: String(it[0]) };
        sh.cells[cellKey(r, 1)] = { raw: String(it[1]), style: { hAlign: 'right' } };
        sh.cells[cellKey(r, 2)] = { raw: String(it[2]), style: { numberFormat: 'currency', hAlign: 'right' } };
        sh.cells[cellKey(r, 3)] = { raw: `=B${ex}*C${ex}`, style: { numberFormat: 'currency', hAlign: 'right' } };
      });
      sh.cells[cellKey(11, 2)] = { raw: 'Subtotal', style: { bold: true, hAlign: 'right' } };
      sh.cells[cellKey(11, 3)] = { raw: '=SUM(D7:D10)', style: { numberFormat: 'currency', hAlign: 'right' } };
      sh.cells[cellKey(12, 2)] = { raw: 'Tax (10%)', style: { bold: true, hAlign: 'right' } };
      sh.cells[cellKey(12, 3)] = { raw: '=ROUND(D12*0.1,2)', style: { numberFormat: 'currency', hAlign: 'right' } };
      sh.cells[cellKey(13, 2)] = { raw: 'TOTAL DUE', style: { bold: true, hAlign: 'right', fillColor: '#e8f0fe', color: '#104088' } };
      sh.cells[cellKey(13, 3)] = { raw: '=D12+D13', style: { bold: true, numberFormat: 'currency', hAlign: 'right', fillColor: '#e8f0fe', color: '#104088', borders: { top: { style: 'medium', color: '#185abd' }, bottom: { style: 'double', color: '#185abd' } } } };
      return wrapWB('Business Invoice', sh);
    }

    case 'student-marksheet': {
      const sh = createBlankSheet('Marksheet', '#6b3fa0');
      sh.colWidths = { 0: 85, 1: 155, 2: 80, 3: 80, 4: 80, 5: 80, 6: 85, 7: 90, 8: 75 };
      setBanner(sh, 'STUDENT MARKSHEET & GRADE REPORT', 'Automatic total marks, percentages, pass/fail status, and letter grades', 9, '#6b3fa0', '#f2ebf9');
      setHeaders(sh, 3, ['Roll No', 'Student Name', 'Math', 'Science', 'English', 'CS', 'Total', 'Percent', 'Grade'], '#522d7d', 2);
      const students = [
        ['101', 'Aarav Sharma', 92, 88, 84, 95],
        ['102', 'Maya Patel', 86, 91, 89, 88],
        ['103', 'Liam O’Connor', 74, 79, 82, 76],
        ['104', 'Sofia Martinez', 95, 93, 91, 97],
        ['105', 'Noah Kim', 68, 72, 69, 74],
        ['106', 'Zara Hassan', 81, 85, 88, 83],
      ];
      students.forEach((s, i) => {
        const r = 4 + i;
        const ex = r + 1;
        const bg = i % 2 === 1 ? '#f8f5fc' : '#ffffff';
        s.forEach((v, c) => {
          sh.cells[cellKey(r, c)] = { raw: String(v), style: { fillColor: bg, hAlign: c >= 2 ? 'right' : 'left', bold: c === 1 } };
        });
        sh.cells[cellKey(r, 6)] = { raw: `=SUM(C${ex}:F${ex})`, style: { bold: true, hAlign: 'right', fillColor: bg } };
        sh.cells[cellKey(r, 7)] = { raw: `=ROUND(G${ex}/400,4)`, style: { numberFormat: 'percentage', decimals: 1, hAlign: 'right', fillColor: bg } };
        sh.cells[cellKey(r, 8)] = { raw: `=IFS(H${ex}>=0.9,"A+",H${ex}>=0.8,"A",H${ex}>=0.7,"B",H${ex}>=0.6,"C",TRUE,"D")`, style: { bold: true, hAlign: 'center', color: '#522d7d', fillColor: bg } };
      });
      sh.cells[cellKey(10, 1)] = { raw: 'Class Average', style: { bold: true, fillColor: '#f2ebf9' } };
      ['C', 'D', 'E', 'F', 'G'].forEach((col, c) => {
        sh.cells[cellKey(10, c + 2)] = { raw: `=ROUND(AVERAGE(${col}5:${col}10),1)`, style: { bold: true, hAlign: 'right', fillColor: '#f2ebf9' } };
      });
      sh.cells[cellKey(10, 7)] = { raw: '=AVERAGE(H5:H10)', style: { bold: true, numberFormat: 'percentage', decimals: 1, hAlign: 'right', fillColor: '#f2ebf9' } };
      return wrapWB('Student Marksheet', sh);
    }

    case 'attendance-register': {
      const sh = createBlankSheet('Attendance', '#0284c7');
      sh.colWidths = { 0: 155, 1: 48, 2: 48, 3: 48, 4: 48, 5: 48, 6: 48, 7: 48, 8: 80, 9: 85 };
      setBanner(sh, 'ATTENDANCE REGISTER', 'Mark P (Present), A (Absent), or L (Late)  •  Attendance % calculates automatically', 10, '#0284c7', '#e0f2fe');
      setHeaders(sh, 3, ['Name', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Present', 'Rate %'], '#0369a1', 1);
      const team = [
        ['Ananya Verma', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
        ['Daniel Brooks', 'P', 'P', 'A', 'P', 'P', 'P', 'P'],
        ['Priya Nair', 'P', 'P', 'P', 'L', 'P', 'P', 'P'],
        ['Lucas Meyer', 'P', 'A', 'A', 'P', 'P', 'L', 'P'],
        ['Hana Tanaka', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
        ['Omar Farooq', 'P', 'L', 'P', 'P', 'A', 'P', 'P'],
      ];
      team.forEach((t, i) => {
        const r = 4 + i;
        const ex = r + 1;
        t.forEach((v, c) => {
          sh.cells[cellKey(r, c)] = {
            raw: v,
            style: {
              bold: c === 0 || v === 'A',
              color: v === 'A' ? '#b91c1c' : v === 'L' ? '#b45309' : v === 'P' ? '#15803d' : '#151a17',
              hAlign: c === 0 ? 'left' : 'center',
            },
          };
        });
        sh.cells[cellKey(r, 8)] = { raw: `=COUNTIF(B${ex}:H${ex},"P")`, style: { bold: true, hAlign: 'right' } };
        sh.cells[cellKey(r, 9)] = { raw: `=I${ex}/7`, style: { numberFormat: 'percentage', decimals: 1, hAlign: 'right', bold: true } };
      });
      return wrapWB('Attendance Register', sh);
    }

    case 'salary-calculator': {
      const sh = createBlankSheet('Payroll', '#15803d');
      sh.colWidths = { 0: 155, 1: 110, 2: 105, 3: 100, 4: 105, 5: 100, 6: 115 };
      setBanner(sh, 'MONTHLY SALARY CALCULATOR', 'Gross earnings, allowances, tax deductions, and net payable salary', 7, '#15803d', '#dcfce7');
      setHeaders(sh, 3, ['Employee', 'Basic Pay', 'HRA (20%)', 'Bonus', 'Gross Pay', 'Tax (12%)', 'Net Salary'], '#166534', 1);
      const staff = [
        ['Rohan Mehta', 5200, 400],
        ['Elena Rossi', 6100, 650],
        ['Marcus Hill', 4800, 300],
        ['Nadia Khan', 5750, 500],
        ['Kevin Park', 6500, 800],
      ];
      staff.forEach((s, i) => {
        const r = 4 + i;
        const ex = r + 1;
        sh.cells[cellKey(r, 0)] = { raw: String(s[0]), style: { bold: true } };
        sh.cells[cellKey(r, 1)] = { raw: String(s[1]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right' } };
        sh.cells[cellKey(r, 2)] = { raw: `=ROUND(B${ex}*0.2,0)`, style: { numberFormat: 'currency', decimals: 0, hAlign: 'right' } };
        sh.cells[cellKey(r, 3)] = { raw: String(s[2]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right' } };
        sh.cells[cellKey(r, 4)] = { raw: `=SUM(B${ex}:D${ex})`, style: { numberFormat: 'currency', decimals: 0, hAlign: 'right', bold: true } };
        sh.cells[cellKey(r, 5)] = { raw: `=ROUND(E${ex}*0.12,0)`, style: { numberFormat: 'currency', decimals: 0, hAlign: 'right', color: '#b91c1c' } };
        sh.cells[cellKey(r, 6)] = { raw: `=E${ex}-F${ex}`, style: { numberFormat: 'currency', decimals: 0, hAlign: 'right', bold: true, color: '#15803d' } };
      });
      sh.cells[cellKey(9, 0)] = { raw: 'Total Payroll', style: { bold: true, fillColor: '#dcfce7' } };
      ['B', 'C', 'D', 'E', 'F', 'G'].forEach((col, c) => {
        sh.cells[cellKey(9, c + 1)] = { raw: `=SUM(${col}5:${col}9)`, style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: '#dcfce7' } };
      });
      return wrapWB('Salary Calculator', sh);
    }

    case 'employee-database': {
      const sh = createBlankSheet('Employees', '#334155');
      sh.colWidths = { 0: 85, 1: 150, 2: 120, 3: 155, 4: 110, 5: 195, 6: 90 };
      setBanner(sh, 'EMPLOYEE DATABASE', 'Searchable staff directory with filtering enabled on column headers', 7, '#334155', '#f1f5f9');
      setHeaders(sh, 3, ['Emp ID', 'Full Name', 'Department', 'Job Title', 'Start Date', 'Work Email', 'Status'], '#1e293b');
      const emps = [
        ['EMP-01', 'Amina Yusuf', 'Engineering', 'Senior Engineer', '2023-03-14', 'amina@company.com', 'Active'],
        ['EMP-02', 'Ethan Grant', 'Design', 'Product Designer', '2024-01-08', 'ethan@company.com', 'Active'],
        ['EMP-03', 'Kavita Rao', 'Finance', 'Financial Analyst', '2022-09-22', 'kavita@company.com', 'Active'],
        ['EMP-04', 'Tomasz Nowak', 'Operations', 'Supply Coordinator', '2024-06-03', 'tomasz@company.com', 'Remote'],
        ['EMP-05', 'Chloe Bennett', 'Sales', 'Account Executive', '2023-11-18', 'chloe@company.com', 'Active'],
        ['EMP-06', 'Ravi Verma', 'Engineering', 'QA Lead', '2021-07-01', 'ravi@company.com', 'On Leave'],
      ];
      emps.forEach((e, i) => {
        const r = 4 + i;
        const bg = i % 2 === 1 ? '#f8fafc' : '#ffffff';
        e.forEach((v, c) => {
          sh.cells[cellKey(r, c)] = { raw: v, style: { fillColor: bg, bold: c === 1 } };
        });
      });
      sh.filter = { range: { startRow: 3, startCol: 0, endRow: 9, endCol: 6 }, columnFilters: {} };
      return wrapWB('Employee Database', sh);
    }

    case 'sales-report': {
      const sh = createBlankSheet('Sales Report', '#185abd');
      sh.colWidths = { 0: 150, 1: 110, 2: 110, 3: 110, 4: 115, 5: 105, 6: 100 };
      setBanner(sh, 'QUARTERLY SALES REPORT', 'Regional revenue vs. targets with automatic attainment and chart', 7, '#185abd', '#e8f0fe');
      setHeaders(sh, 3, ['Region', 'Month 1', 'Month 2', 'Month 3', 'Total Sales', 'Target', 'Attained %'], '#104088', 1);
      const data = [
        ['North', 32000, 38500, 41000, 105000],
        ['South', 21400, 23800, 27200, 70000],
        ['East', 29800, 31200, 36500, 95000],
        ['West', 26500, 28900, 33100, 88000],
      ];
      data.forEach((d, i) => {
        const r = 4 + i;
        const ex = r + 1;
        sh.cells[cellKey(r, 0)] = { raw: String(d[0]), style: { bold: true } };
        [1, 2, 3].forEach((c) => {
          sh.cells[cellKey(r, c)] = { raw: String(d[c]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right' } };
        });
        sh.cells[cellKey(r, 4)] = { raw: `=SUM(B${ex}:D${ex})`, style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right' } };
        sh.cells[cellKey(r, 5)] = { raw: String(d[4]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right' } };
        sh.cells[cellKey(r, 6)] = { raw: `=E${ex}/F${ex}`, style: { numberFormat: 'percentage', decimals: 1, hAlign: 'right', bold: true } };
      });
      sh.cells[cellKey(8, 0)] = { raw: 'Total', style: { bold: true, fillColor: '#e8f0fe' } };
      ['B', 'C', 'D', 'E', 'F'].forEach((col, c) => {
        sh.cells[cellKey(8, c + 1)] = { raw: `=SUM(${col}5:${col}8)`, style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: '#e8f0fe' } };
      });
      sh.cells[cellKey(8, 6)] = { raw: '=E9/F9', style: { bold: true, numberFormat: 'percentage', decimals: 1, hAlign: 'right', fillColor: '#e8f0fe' } };
      const chart: ChartObject = {
        id: uid('ch'),
        kind: 'chart',
        chartType: 'column',
        title: 'Monthly Sales by Region',
        range: 'A4:D8',
        x: 40,
        y: 255,
        width: 520,
        height: 250,
        palette: 'ocean',
        legendPosition: 'bottom',
      };
      sh.objects.push(chart);
      return wrapWB('Sales Report', sh);
    }

    case 'inventory-management': {
      const sh = createBlankSheet('Inventory', '#b45309');
      sh.colWidths = { 0: 95, 1: 185, 2: 90, 3: 100, 4: 100, 5: 115, 6: 115 };
      setBanner(sh, 'INVENTORY MANAGEMENT LEDGER', 'Monitor stock quantities, reorder alerts, and total inventory valuation', 7, '#b45309', '#fef3c7');
      setHeaders(sh, 3, ['SKU', 'Item Name', 'In Stock', 'Reorder At', 'Unit Cost', 'Stock Value', 'Alert'], '#92400e', 2);
      const items = [
        ['SKU-101', 'Wireless Keyboard Pro', 48, 20, 42],
        ['SKU-102', 'USB-C Hub 7-Port', 14, 25, 35],
        ['SKU-103', '27" IPS Monitor', 19, 10, 260],
        ['SKU-104', 'Ergonomic Desk Mouse', 8, 15, 29],
        ['SKU-105', 'Aluminum Laptop Stand', 34, 15, 48],
      ];
      items.forEach((it, i) => {
        const r = 4 + i;
        const ex = r + 1;
        sh.cells[cellKey(r, 0)] = { raw: String(it[0]) };
        sh.cells[cellKey(r, 1)] = { raw: String(it[1]), style: { bold: true } };
        sh.cells[cellKey(r, 2)] = { raw: String(it[2]), style: { hAlign: 'right' } };
        sh.cells[cellKey(r, 3)] = { raw: String(it[3]), style: { hAlign: 'right' } };
        sh.cells[cellKey(r, 4)] = { raw: String(it[4]), style: { numberFormat: 'currency', hAlign: 'right' } };
        sh.cells[cellKey(r, 5)] = { raw: `=C${ex}*E${ex}`, style: { numberFormat: 'currency', hAlign: 'right', bold: true } };
        sh.cells[cellKey(r, 6)] = { raw: `=IF(C${ex}<=D${ex},"Reorder","In Stock")`, style: { bold: true, hAlign: 'left' } };
      });
      sh.cells[cellKey(9, 4)] = { raw: 'Total Value', style: { bold: true, hAlign: 'right', fillColor: '#fef3c7' } };
      sh.cells[cellKey(9, 5)] = { raw: '=SUM(F5:F9)', style: { bold: true, numberFormat: 'currency', hAlign: 'right', fillColor: '#fef3c7' } };
      sh.conditionalRules.push({
        id: uid('cf'),
        range: { startRow: 4, startCol: 6, endRow: 8, endCol: 6 },
        type: 'contains',
        value1: 'Reorder',
        fillColor: '#fee2e2',
        textColor: '#991b1b',
      });
      return wrapWB('Inventory Management', sh);
    }

    case 'daily-task-planner': {
      const sh = createBlankSheet('Today Tasks', '#0d9488');
      sh.colWidths = { 0: 80, 1: 260, 2: 110, 3: 100, 4: 110 };
      setBanner(sh, 'DAILY TASK PLANNER', 'Schedule tasks, priorities, and completion progress', 5, '#0d9488', '#ccfbf1');
      setHeaders(sh, 3, ['Time', 'Task Description', 'Owner', 'Priority', 'Status'], '#115e59');
      const tasks = [
        ['09:00', 'Review team standup notes & blockers', 'Self', 'High', 'Done'],
        ['10:00', 'Finalize Q4 slide deck charts', 'Design', 'High', 'In Progress'],
        ['11:30', 'Client check-in call & feedback', 'Sales', 'Medium', 'Planned'],
        ['14:00', 'Approve vendor invoices', 'Finance', 'High', 'Planned'],
        ['16:00', 'Prepare sprint demo checklist', 'Product', 'Low', 'Planned'],
      ];
      tasks.forEach((t, i) => {
        const r = 4 + i;
        t.forEach((v, c) => {
          sh.cells[cellKey(r, c)] = { raw: v, style: { bold: c === 0 || c === 1 } };
        });
      });
      sh.cells[cellKey(10, 1)] = { raw: 'Completed Tasks', style: { bold: true, fillColor: '#ccfbf1' } };
      sh.cells[cellKey(10, 4)] = { raw: '=COUNTIF(E5:E9,"Done")', style: { bold: true, hAlign: 'right', fillColor: '#ccfbf1' } };
      sh.validations.push({
        id: uid('dv'),
        range: { startRow: 4, startCol: 4, endRow: 15, endCol: 4 },
        type: 'list',
        values: ['Planned', 'In Progress', 'Done', 'Blocked'],
        showDropdown: true,
      });
      return wrapWB('Daily Task Planner', sh);
    }

    case 'project-tracker': {
      const sh = createBlankSheet('Project Tracker', '#6b3fa0');
      sh.colWidths = { 0: 220, 1: 120, 2: 110, 3: 100, 4: 100 };
      setBanner(sh, 'PROJECT MILESTONE TRACKER', 'Timeline milestones with live data bars and average completion', 5, '#6b3fa0', '#f2ebf9');
      setHeaders(sh, 3, ['Milestone', 'Owner', 'Status', 'Progress', 'Priority'], '#522d7d', 3);
      const tasks = [
        ['Discovery & Scope', 'Alex Kim', 'Complete', 1, 'High'],
        ['Architecture & Specs', 'Priya Nair', 'Complete', 1, 'High'],
        ['Core Implementation', 'Sam Rivera', 'In Progress', 0.78, 'High'],
        ['Testing & Optimization', 'Dana Cole', 'In Progress', 0.45, 'Medium'],
        ['Release & Rollout', 'Alex Kim', 'Planned', 0.1, 'Medium'],
      ];
      tasks.forEach((t, i) => {
        const r = 4 + i;
        t.forEach((v, c) => {
          sh.cells[cellKey(r, c)] = {
            raw: String(v),
            style: { numberFormat: c === 3 ? 'percentage' : 'general', hAlign: c === 3 ? 'right' : 'left', bold: c === 0 },
          };
        });
      });
      sh.cells[cellKey(9, 0)] = { raw: 'Overall Completion', style: { bold: true, fillColor: '#f2ebf9' } };
      sh.cells[cellKey(9, 3)] = { raw: '=AVERAGE(D5:D9)', style: { bold: true, numberFormat: 'percentage', hAlign: 'right', fillColor: '#f2ebf9' } };
      sh.conditionalRules.push({ id: uid('cf'), range: { startRow: 4, startCol: 3, endRow: 8, endCol: 3 }, type: 'dataBar', barColor: '#6b3fa0' });
      return wrapWB('Project Tracker', sh);
    }

    case 'time-sheet': {
      const sh = createBlankSheet('Time Sheet', '#1d4ed8');
      sh.colWidths = { 0: 105, 1: 110, 2: 90, 3: 90, 4: 95, 5: 95, 6: 110 };
      setBanner(sh, 'WEEKLY TIME SHEET', 'Automatic daily hours, overtime (>8 hrs), and weekly earnings calculation', 7, '#1d4ed8', '#dbeafe');
      setHeaders(sh, 3, ['Day', 'Date', 'Regular', 'Overtime', 'Total Hrs', 'Rate ($)', 'Daily Pay'], '#1e40af', 2);
      const days = [
        ['Monday', '2026-12-14', 8, 1.5, 45],
        ['Tuesday', '2026-12-15', 8, 0, 45],
        ['Wednesday', '2026-12-16', 8, 2, 45],
        ['Thursday', '2026-12-17', 7.5, 0, 45],
        ['Friday', '2026-12-18', 8, 1, 45],
      ];
      days.forEach((d, i) => {
        const r = 4 + i;
        const ex = r + 1;
        sh.cells[cellKey(r, 0)] = { raw: String(d[0]), style: { bold: true } };
        sh.cells[cellKey(r, 1)] = { raw: String(d[1]) };
        sh.cells[cellKey(r, 2)] = { raw: String(d[2]), style: { hAlign: 'right' } };
        sh.cells[cellKey(r, 3)] = { raw: String(d[3]), style: { hAlign: 'right' } };
        sh.cells[cellKey(r, 4)] = { raw: `=C${ex}+D${ex}`, style: { hAlign: 'right', bold: true } };
        sh.cells[cellKey(r, 5)] = { raw: String(d[4]), style: { numberFormat: 'currency', hAlign: 'right' } };
        sh.cells[cellKey(r, 6)] = { raw: `=(C${ex}*F${ex})+(D${ex}*F${ex}*1.5)`, style: { numberFormat: 'currency', hAlign: 'right', bold: true } };
      });
      sh.cells[cellKey(9, 0)] = { raw: 'Weekly Total', style: { bold: true, fillColor: '#dbeafe' } };
      sh.cells[cellKey(9, 2)] = { raw: '=SUM(C5:C9)', style: { bold: true, hAlign: 'right', fillColor: '#dbeafe' } };
      sh.cells[cellKey(9, 3)] = { raw: '=SUM(D5:D9)', style: { bold: true, hAlign: 'right', fillColor: '#dbeafe' } };
      sh.cells[cellKey(9, 4)] = { raw: '=SUM(E5:E9)', style: { bold: true, hAlign: 'right', fillColor: '#dbeafe' } };
      sh.cells[cellKey(9, 6)] = { raw: '=SUM(G5:G9)', style: { bold: true, numberFormat: 'currency', hAlign: 'right', fillColor: '#dbeafe' } };
      return wrapWB('Time Sheet', sh);
    }

    case 'financial-report': {
      const wb = createStarterWorkbook();
      wb.id = uid('wb');
      wb.name = 'Financial Report';
      wb.createdAt = Date.now();
      wb.updatedAt = Date.now();
      wb.sourceFormat = 'SMART SHEET';
      return wb;
    }

    case 'business-dashboard': {
      const sh = createBlankSheet('Dashboard', '#0a522a');
      sh.colWidths = { 0: 140, 1: 110, 2: 110, 3: 110, 4: 115 };
      setBanner(sh, 'EXECUTIVE BUSINESS DASHBOARD', 'Live linked KPI summary and visual performance charts', 5, '#0a522a', '#e6f4ec');
      setHeaders(sh, 3, ['Quarter', 'Revenue', 'Expenses', 'Net Profit', 'Margin %'], '#107c41', 1);
      const qData = [
        ['Q1 2026', 185000, 132000],
        ['Q2 2026', 214000, 146000],
        ['Q3 2026', 248000, 161000],
        ['Q4 2026', 289000, 179000],
      ];
      qData.forEach((q, i) => {
        const r = 4 + i;
        const ex = r + 1;
        sh.cells[cellKey(r, 0)] = { raw: String(q[0]), style: { bold: true } };
        sh.cells[cellKey(r, 1)] = { raw: String(q[1]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right' } };
        sh.cells[cellKey(r, 2)] = { raw: String(q[2]), style: { numberFormat: 'currency', decimals: 0, hAlign: 'right' } };
        sh.cells[cellKey(r, 3)] = { raw: `=B${ex}-C${ex}`, style: { numberFormat: 'currency', decimals: 0, hAlign: 'right', bold: true, color: '#107c41' } };
        sh.cells[cellKey(r, 4)] = { raw: `=D${ex}/B${ex}`, style: { numberFormat: 'percentage', decimals: 1, hAlign: 'right', bold: true } };
      });
      sh.cells[cellKey(8, 0)] = { raw: 'Full Year', style: { bold: true, fillColor: '#e6f4ec' } };
      sh.cells[cellKey(8, 1)] = { raw: '=SUM(B5:B8)', style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: '#e6f4ec' } };
      sh.cells[cellKey(8, 2)] = { raw: '=SUM(C5:C8)', style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: '#e6f4ec' } };
      sh.cells[cellKey(8, 3)] = { raw: '=SUM(D5:D8)', style: { bold: true, numberFormat: 'currency', decimals: 0, hAlign: 'right', fillColor: '#e6f4ec' } };
      sh.cells[cellKey(8, 4)] = { raw: '=D9/B9', style: { bold: true, numberFormat: 'percentage', decimals: 1, hAlign: 'right', fillColor: '#e6f4ec' } };
      sh.objects.push(
        {
          id: uid('ch'),
          kind: 'chart',
          chartType: 'line',
          title: 'Revenue vs Profit Trend',
          range: 'A4:D8',
          x: 20,
          y: 255,
          width: 440,
          height: 250,
          palette: 'green',
          legendPosition: 'bottom',
        },
        {
          id: uid('ch'),
          kind: 'chart',
          chartType: 'doughnut',
          title: 'Annual Revenue by Quarter',
          range: 'A4:B8',
          x: 480,
          y: 255,
          width: 310,
          height: 250,
          palette: 'ocean',
          legendPosition: 'right',
        }
      );
      return wrapWB('Business Dashboard', sh);
    }

    default:
      return createBlankWorkbook('Untitled Workbook');
  }
}
