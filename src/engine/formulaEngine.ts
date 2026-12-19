import { SheetData, WorkbookData, CellRange } from '../types/spreadsheet';
import {
  cellKey,
  extractFormulaReferences,
  formatCellRef,
  letterToCol,
  normalizeRange,
  parseCellKey,
  parseCellRef,
} from '../utils/cellRef';

export interface FunctionMeta {
  name: string;
  category:
    | 'Mathematical'
    | 'Statistical'
    | 'Logical'
    | 'Conditional'
    | 'Lookup'
    | 'Text'
    | 'Date & Time';
  syntax: string;
  description: string;
  example: string;
}

export const FUNCTION_LIBRARY: FunctionMeta[] = [
  // Mathematical
  { name: 'SUM', category: 'Mathematical', syntax: 'SUM(number1, [number2], ...)', description: 'Adds all numbers in a range of cells.', example: '=SUM(B2:B10)' },
  { name: 'PRODUCT', category: 'Mathematical', syntax: 'PRODUCT(number1, [number2], ...)', description: 'Multiplies all the numbers given as arguments.', example: '=PRODUCT(A2:C2)' },
  { name: 'ROUND', category: 'Mathematical', syntax: 'ROUND(number, num_digits)', description: 'Rounds a number to a specified number of digits.', example: '=ROUND(A1, 2)' },
  { name: 'ROUNDUP', category: 'Mathematical', syntax: 'ROUNDUP(number, num_digits)', description: 'Rounds a number up, away from zero.', example: '=ROUNDUP(A1, 0)' },
  { name: 'ROUNDDOWN', category: 'Mathematical', syntax: 'ROUNDDOWN(number, num_digits)', description: 'Rounds a number down, toward zero.', example: '=ROUNDDOWN(A1, 2)' },
  { name: 'ABS', category: 'Mathematical', syntax: 'ABS(number)', description: 'Returns the absolute value of a number.', example: '=ABS(A1)' },
  { name: 'MOD', category: 'Mathematical', syntax: 'MOD(number, divisor)', description: 'Returns the remainder after a number is divided by a divisor.', example: '=MOD(10, 3)' },
  { name: 'POWER', category: 'Mathematical', syntax: 'POWER(number, power)', description: 'Returns the result of a number raised to a power.', example: '=POWER(2, 8)' },
  { name: 'SQRT', category: 'Mathematical', syntax: 'SQRT(number)', description: 'Returns a positive square root.', example: '=SQRT(144)' },

  // Statistical
  { name: 'AVERAGE', category: 'Statistical', syntax: 'AVERAGE(number1, [number2], ...)', description: 'Returns the average (arithmetic mean) of arguments.', example: '=AVERAGE(C2:C15)' },
  { name: 'COUNT', category: 'Statistical', syntax: 'COUNT(value1, [value2], ...)', description: 'Counts how many cells contain numbers.', example: '=COUNT(A1:A20)' },
  { name: 'COUNTA', category: 'Statistical', syntax: 'COUNTA(value1, [value2], ...)', description: 'Counts how many cells are not empty.', example: '=COUNTA(A1:A20)' },
  { name: 'MAX', category: 'Statistical', syntax: 'MAX(number1, [number2], ...)', description: 'Returns the largest value in a set of values.', example: '=MAX(D2:D20)' },
  { name: 'MIN', category: 'Statistical', syntax: 'MIN(number1, [number2], ...)', description: 'Returns the smallest number in a set of values.', example: '=MIN(D2:D20)' },
  { name: 'MEDIAN', category: 'Statistical', syntax: 'MEDIAN(number1, [number2], ...)', description: 'Returns the median of the given numbers.', example: '=MEDIAN(D2:D20)' },
  { name: 'MODE', category: 'Statistical', syntax: 'MODE(number1, [number2], ...)', description: 'Returns the most frequently occurring value in a range.', example: '=MODE(B2:B20)' },
  { name: 'STDEV', category: 'Statistical', syntax: 'STDEV(number1, [number2], ...)', description: 'Estimates standard deviation based on a sample.', example: '=STDEV(B2:B20)' },

  // Logical
  { name: 'IF', category: 'Logical', syntax: 'IF(logical_test, value_if_true, value_if_false)', description: 'Checks a condition and returns one value if true, another if false.', example: '=IF(B2>100, "Target", "Below")' },
  { name: 'IFS', category: 'Logical', syntax: 'IFS(cond1, val1, [cond2, val2], ...)', description: 'Checks multiple conditions and returns the first TRUE result.', example: '=IFS(A1>=90,"A",A1>=80,"B",TRUE,"C")' },
  { name: 'AND', category: 'Logical', syntax: 'AND(logical1, [logical2], ...)', description: 'Returns TRUE if all arguments are TRUE.', example: '=AND(A1>0, B1>0)' },
  { name: 'OR', category: 'Logical', syntax: 'OR(logical1, [logical2], ...)', description: 'Returns TRUE if any argument is TRUE.', example: '=OR(A1>10, B1>10)' },
  { name: 'NOT', category: 'Logical', syntax: 'NOT(logical)', description: 'Reverses the logic of its argument.', example: '=NOT(A1=0)' },
  { name: 'IFERROR', category: 'Logical', syntax: 'IFERROR(value, value_if_error)', description: 'Returns value_if_error if a formula evaluates to an error.', example: '=IFERROR(A1/B1, 0)' },

  // Conditional
  { name: 'SUMIF', category: 'Conditional', syntax: 'SUMIF(range, criteria, [sum_range])', description: 'Adds the cells specified by a given condition.', example: '=SUMIF(B2:B10, "North", D2:D10)' },
  { name: 'SUMIFS', category: 'Conditional', syntax: 'SUMIFS(sum_range, criteria_range1, criteria1, ...)', description: 'Adds cells that meet multiple criteria.', example: '=SUMIFS(D2:D10, B2:B10, "North", C2:C10, ">50")' },
  { name: 'COUNTIF', category: 'Conditional', syntax: 'COUNTIF(range, criteria)', description: 'Counts cells within a range that meet a condition.', example: '=COUNTIF(B2:B20, "Active")' },
  { name: 'COUNTIFS', category: 'Conditional', syntax: 'COUNTIFS(criteria_range1, criteria1, ...)', description: 'Counts cells that meet multiple criteria.', example: '=COUNTIFS(B2:B20, "Active", C2:C20, ">100")' },
  { name: 'AVERAGEIF', category: 'Conditional', syntax: 'AVERAGEIF(range, criteria, [average_range])', description: 'Returns the average of all cells that meet a criterion.', example: '=AVERAGEIF(B2:B10, "Q4", D2:D10)' },

  // Lookup
  { name: 'VLOOKUP', category: 'Lookup', syntax: 'VLOOKUP(lookup_value, table_array, col_index, [range_lookup])', description: 'Looks for a value in the first column and returns a value in the same row.', example: '=VLOOKUP(A2, Sheet2!A1:C10, 2, FALSE)' },
  { name: 'HLOOKUP', category: 'Lookup', syntax: 'HLOOKUP(lookup_value, table_array, row_index, [range_lookup])', description: 'Looks for a value in the top row and returns a value in the same column.', example: '=HLOOKUP("Q1", A1:E4, 3, FALSE)' },
  { name: 'XLOOKUP', category: 'Lookup', syntax: 'XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found])', description: 'Searches a range and returns the corresponding item from a return array.', example: '=XLOOKUP(E2, A2:A10, C2:C10, "Not Found")' },
  { name: 'INDEX', category: 'Lookup', syntax: 'INDEX(array, row_num, [column_num])', description: 'Returns the value at a given row and column in a range.', example: '=INDEX(A1:C10, 2, 3)' },
  { name: 'MATCH', category: 'Lookup', syntax: 'MATCH(lookup_value, lookup_array, [match_type])', description: 'Searches for an item in a range and returns its relative position.', example: '=MATCH("Alpha", A1:A10, 0)' },

  // Text
  { name: 'LEFT', category: 'Text', syntax: 'LEFT(text, [num_chars])', description: 'Returns the first character or characters in a text string.', example: '=LEFT(A1, 4)' },
  { name: 'RIGHT', category: 'Text', syntax: 'RIGHT(text, [num_chars])', description: 'Returns the last character or characters in a text string.', example: '=RIGHT(A1, 3)' },
  { name: 'MID', category: 'Text', syntax: 'MID(text, start_num, num_chars)', description: 'Returns a specific number of characters from a text string.', example: '=MID(A1, 2, 5)' },
  { name: 'LEN', category: 'Text', syntax: 'LEN(text)', description: 'Returns the number of characters in a text string.', example: '=LEN(A1)' },
  { name: 'UPPER', category: 'Text', syntax: 'UPPER(text)', description: 'Converts text to uppercase.', example: '=UPPER(A1)' },
  { name: 'LOWER', category: 'Text', syntax: 'LOWER(text)', description: 'Converts text to lowercase.', example: '=LOWER(A1)' },
  { name: 'PROPER', category: 'Text', syntax: 'PROPER(text)', description: 'Capitalizes the first letter of each word in a text string.', example: '=PROPER(A1)' },
  { name: 'TRIM', category: 'Text', syntax: 'TRIM(text)', description: 'Removes extra spaces from text.', example: '=TRIM(A1)' },
  { name: 'CONCAT', category: 'Text', syntax: 'CONCAT(text1, [text2], ...)', description: 'Combines text from multiple ranges and/or strings.', example: '=CONCAT(A1, " ", B1)' },
  { name: 'TEXTJOIN', category: 'Text', syntax: 'TEXTJOIN(delimiter, ignore_empty, text1, ...)', description: 'Joins text strings using a delimiter.', example: '=TEXTJOIN(", ", TRUE, A1:A5)' },

  // Date & Time
  { name: 'TODAY', category: 'Date & Time', syntax: 'TODAY()', description: 'Returns the serial number of today’s date.', example: '=TODAY()' },
  { name: 'NOW', category: 'Date & Time', syntax: 'NOW()', description: 'Returns the serial number of the current date and time.', example: '=NOW()' },
  { name: 'DATE', category: 'Date & Time', syntax: 'DATE(year, month, day)', description: 'Returns the serial number of a particular date.', example: '=DATE(2026, 12, 19)' },
  { name: 'DAY', category: 'Date & Time', syntax: 'DAY(serial_number)', description: 'Converts a serial number to a day of the month.', example: '=DAY(TODAY())' },
  { name: 'MONTH', category: 'Date & Time', syntax: 'MONTH(serial_number)', description: 'Converts a serial number to a month (1-12).', example: '=MONTH(TODAY())' },
  { name: 'YEAR', category: 'Date & Time', syntax: 'YEAR(serial_number)', description: 'Converts a serial number to a year.', example: '=YEAR(TODAY())' },
  { name: 'HOUR', category: 'Date & Time', syntax: 'HOUR(serial_number)', description: 'Converts a serial number to an hour (0-23).', example: '=HOUR(NOW())' },
  { name: 'MINUTE', category: 'Date & Time', syntax: 'MINUTE(serial_number)', description: 'Converts a serial number to a minute (0-59).', example: '=MINUTE(NOW())' },
];

type CellValue = string | number | boolean | null;
type RangeMatrix = CellValue[][];
type ExprResult = CellValue | RangeMatrix;

const EXCEL_ERRORS = new Set(['#DIV/0!', '#VALUE!', '#REF!', '#NAME?', '#N/A', '#NUM!', '#ERROR!', '#CIRCULAR!']);

function isError(v: unknown): boolean {
  return typeof v === 'string' && EXCEL_ERRORS.has(v);
}

function isMatrix(v: ExprResult): v is RangeMatrix {
  return Array.isArray(v);
}

function flattenArgs(args: ExprResult[]): CellValue[] {
  const out: CellValue[] = [];
  for (const a of args) {
    if (isMatrix(a)) {
      for (const row of a) {
        for (const cell of row) out.push(cell);
      }
    } else {
      out.push(a);
    }
  }
  return out;
}

function toScalar(v: ExprResult): CellValue {
  if (isMatrix(v)) {
    return v[0]?.[0] ?? null;
  }
  return v;
}

function toNumber(v: ExprResult): number | string {
  const s = toScalar(v);
  if (typeof s === 'string' && EXCEL_ERRORS.has(s)) return s;
  if (s === null || s === '') return 0;
  if (typeof s === 'number') return s;
  if (typeof s === 'boolean') return s ? 1 : 0;
  const trimmed = s.trim();
  if (trimmed === '') return 0;
  if (/^-?\d+(\.\d+)?%$/.test(trimmed)) return Number(trimmed.slice(0, -1)) / 100;
  const n = Number(trimmed.replace(/,/g, ''));
  return Number.isFinite(n) ? n : '#VALUE!';
}

function toNumbers(args: ExprResult[], ignoreStringsInRange = true): number[] {
  const out: number[] = [];
  for (const a of args) {
    if (isMatrix(a)) {
      for (const row of a) {
        for (const cell of row) {
          if (typeof cell === 'number' && Number.isFinite(cell)) out.push(cell);
          else if (!ignoreStringsInRange && typeof cell === 'string' && cell.trim() !== '') {
            const n = Number(cell);
            if (Number.isFinite(n)) out.push(n);
          }
        }
      }
    } else {
      if (typeof a === 'number' && Number.isFinite(a)) out.push(a);
      else if (typeof a === 'boolean') out.push(a ? 1 : 0);
      else if (typeof a === 'string' && a.trim() !== '' && !isError(a)) {
        const n = Number(a.replace(/,/g, ''));
        if (Number.isFinite(n)) out.push(n);
      }
    }
  }
  return out;
}

function toBool(v: ExprResult): boolean {
  const s = toScalar(v);
  if (typeof s === 'boolean') return s;
  if (typeof s === 'number') return s !== 0;
  if (typeof s === 'string') return s.toUpperCase() === 'TRUE' || (s !== '' && Number(s) !== 0);
  return false;
}

function toText(v: ExprResult): string {
  const s = toScalar(v);
  if (s === null || s === undefined) return '';
  if (typeof s === 'boolean') return s ? 'TRUE' : 'FALSE';
  return String(s);
}

function dateToExcelSerial(d: Date): number {
  const utc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds());
  return utc / 86400000 + 25569;
}

function serialToDate(serial: number): Date {
  const ms = (serial - 25569) * 86400000;
  return new Date(ms);
}

function matchesCriteria(value: CellValue, criteria: CellValue): boolean {
  if (criteria === null || criteria === undefined) return value === null || value === '';
  if (typeof criteria === 'number') {
    const nv = typeof value === 'number' ? value : Number(value);
    return value !== null && value !== '' && Number.isFinite(nv) && nv === criteria;
  }
  const cStr = String(criteria).trim();
  const opMatch = cStr.match(/^(>=|<=|<>|>|<|=)(.*)$/);
  if (opMatch) {
    const op = opMatch[1];
    const targetRaw = opMatch[2].trim();
    const targetNum = Number(targetRaw);
    const valNum = typeof value === 'number' ? value : Number(value);
    const numericBoth =
      targetRaw !== '' &&
      Number.isFinite(targetNum) &&
      value !== null &&
      value !== '' &&
      Number.isFinite(valNum);

    if (op === '=') {
      if (targetRaw === '') return value === null || value === '';
      return numericBoth ? valNum === targetNum : String(value ?? '').toLowerCase() === targetRaw.toLowerCase();
    }
    if (op === '<>') {
      return numericBoth ? valNum !== targetNum : String(value ?? '').toLowerCase() !== targetRaw.toLowerCase();
    }
    if (numericBoth) {
      if (op === '>') return valNum > targetNum;
      if (op === '>=') return valNum >= targetNum;
      if (op === '<') return valNum < targetNum;
      if (op === '<=') return valNum <= targetNum;
    }
    const vs = String(value ?? '').toLowerCase();
    const ts = targetRaw.toLowerCase();
    if (op === '>') return vs > ts;
    if (op === '>=') return vs >= ts;
    if (op === '<') return vs < ts;
    if (op === '<=') return vs <= ts;
  }

  // Wildcard string match (* and ?)
  if (cStr.includes('*') || cStr.includes('?')) {
    const escaped = cStr.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
    return new RegExp(`^${escaped}$`, 'i').test(String(value ?? ''));
  }

  return String(value ?? '').toLowerCase() === cStr.toLowerCase();
}

function compareValues(a: CellValue, b: CellValue): number {
  const an = typeof a === 'number' ? a : typeof a === 'string' && a.trim() !== '' && !Number.isNaN(Number(a)) ? Number(a) : NaN;
  const bn = typeof b === 'number' ? b : typeof b === 'string' && b.trim() !== '' && !Number.isNaN(Number(b)) ? Number(b) : NaN;
  if (Number.isFinite(an) && Number.isFinite(bn)) return an - bn;
  const as = String(a ?? '').toLowerCase();
  const bs = String(b ?? '').toLowerCase();
  return as < bs ? -1 : as > bs ? 1 : 0;
}

/* ==================== TOKENIZER ==================== */
type TokType = 'NUM' | 'STR' | 'BOOL' | 'REF' | 'IDENT' | 'OP' | 'LPAREN' | 'RPAREN' | 'COMMA' | 'COLON' | 'PERCENT' | 'EOF';
interface Token {
  type: TokType;
  value: string;
}

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const n = expr.length;

  while (i < n) {
    const ch = expr[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++;
      continue;
    }

    // String literal
    if (ch === '"') {
      let s = '';
      i++;
      while (i < n) {
        if (expr[i] === '"') {
          if (expr[i + 1] === '"') {
            s += '"';
            i += 2;
          } else {
            i++;
            break;
          }
        } else {
          s += expr[i++];
        }
      }
      tokens.push({ type: 'STR', value: s });
      continue;
    }

    // Number literal
    if ((ch >= '0' && ch <= '9') || (ch === '.' && expr[i + 1] >= '0' && expr[i + 1] <= '9')) {
      let num = '';
      while (i < n && ((expr[i] >= '0' && expr[i] <= '9') || expr[i] === '.')) num += expr[i++];
      if (i < n && (expr[i] === 'e' || expr[i] === 'E') && (expr[i + 1] === '+' || expr[i + 1] === '-' || (expr[i + 1] >= '0' && expr[i + 1] <= '9'))) {
        num += expr[i++];
        if (expr[i] === '+' || expr[i] === '-') num += expr[i++];
        while (i < n && expr[i] >= '0' && expr[i] <= '9') num += expr[i++];
      }
      tokens.push({ type: 'NUM', value: num });
      continue;
    }

    // Two-char comparison operators
    const two = expr.slice(i, i + 2);
    if (two === '<=' || two === '>=' || two === '<>') {
      tokens.push({ type: 'OP', value: two });
      i += 2;
      continue;
    }

    if (ch === '(') { tokens.push({ type: 'LPAREN', value: '(' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'RPAREN', value: ')' }); i++; continue; }
    if (ch === ',') { tokens.push({ type: 'COMMA', value: ',' }); i++; continue; }
    if (ch === ':') { tokens.push({ type: 'COLON', value: ':' }); i++; continue; }
    if (ch === '%') { tokens.push({ type: 'PERCENT', value: '%' }); i++; continue; }
    if ('+-*/^&=<>'.includes(ch)) { tokens.push({ type: 'OP', value: ch }); i++; continue; }

    // Quoted sheet reference: 'Sales Data'!A1
    if (ch === "'") {
      let sheetName = '';
      i++;
      while (i < n && expr[i] !== "'") sheetName += expr[i++];
      i++; // closing quote
      if (expr[i] === '!') {
        i++;
        let ref = '';
        while (i < n && /[A-Za-z0-9$]/.test(expr[i])) ref += expr[i++];
        tokens.push({ type: 'REF', value: `${sheetName}!${ref}` });
        continue;
      }
      tokens.push({ type: 'IDENT', value: sheetName });
      continue;
    }

    // Identifiers, functions, cell refs, sheet-prefixed refs
    if (/[A-Za-z_$]/.test(ch)) {
      let id = '';
      while (i < n && /[A-Za-z0-9_.$]/.test(expr[i])) id += expr[i++];
      if (expr[i] === '!') {
        i++;
        let ref = '';
        while (i < n && /[A-Za-z0-9$]/.test(expr[i])) ref += expr[i++];
        tokens.push({ type: 'REF', value: `${id}!${ref}` });
        continue;
      }
      const upper = id.toUpperCase();
      if (upper === 'TRUE' || upper === 'FALSE') {
        tokens.push({ type: 'BOOL', value: upper });
      } else if (/^\$?[A-Za-z]{1,3}\$?\d+$/.test(id) && expr[i] !== '(') {
        const col = letterToCol(id.replace(/[^A-Za-z]/g, ''));
        if (col >= 0 && col <= 1000) {
          tokens.push({ type: 'REF', value: id });
        } else {
          tokens.push({ type: 'IDENT', value: id });
        }
      } else {
        tokens.push({ type: 'IDENT', value: id });
      }
      continue;
    }

    i++;
  }

  tokens.push({ type: 'EOF', value: '' });
  return tokens;
}

/* ==================== FORMULA ENGINE CLASS ==================== */
export class SmartFormulaEngine {
  private workbook: WorkbookData | null = null;
  private sheetById = new Map<string, SheetData>();
  private sheetByName = new Map<string, SheetData>();
  private namedRanges = new Map<string, string>();
  private cache = new Map<string, CellValue>();
  private evaluating = new Set<string>();

  public syncWorkbook(workbook: WorkbookData): void {
    this.workbook = workbook;
    this.sheetById.clear();
    this.sheetByName.clear();
    this.namedRanges.clear();
    this.cache.clear();
    this.evaluating.clear();

    workbook.sheets.forEach((sh) => {
      this.sheetById.set(sh.id, sh);
      this.sheetByName.set(sh.name.toLowerCase(), sh);
    });
    workbook.namedRanges.forEach((nr) => {
      this.namedRanges.set(nr.name.toLowerCase(), nr.ref.startsWith('=') ? nr.ref.slice(1) : nr.ref);
    });
  }

  public getCellValue(sheetId: string, row: number, col: number): CellValue {
    const sh = this.sheetById.get(sheetId);
    if (!sh) return null;
    const cacheKey = `${sheetId}::${row},${col}`;
    if (this.cache.has(cacheKey)) return this.cache.get(cacheKey)!;

    const cell = sh.cells[cellKey(row, col)];
    if (!cell || cell.raw === '') {
      this.cache.set(cacheKey, null);
      return null;
    }
    if (!cell.raw.startsWith('=')) {
      const scalar = this.parseScalar(cell.raw);
      this.cache.set(cacheKey, scalar);
      return scalar;
    }

    if (this.evaluating.has(cacheKey)) return '#CIRCULAR!';
    this.evaluating.add(cacheKey);
    let result: CellValue;
    try {
      const evaluated = this.evalExpression(cell.raw.slice(1), sh);
      result = toScalar(evaluated);
    } catch {
      result = '#ERROR!';
    } finally {
      this.evaluating.delete(cacheKey);
    }
    this.cache.set(cacheKey, result);
    return result;
  }

  private parseScalar(raw: string): CellValue {
    const trimmed = raw.trim();
    if (trimmed === '') return null;
    if (trimmed.toUpperCase() === 'TRUE') return true;
    if (trimmed.toUpperCase() === 'FALSE') return false;
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
    if (/^-?\d+(\.\d+)?%$/.test(trimmed)) return Number(trimmed.slice(0, -1)) / 100;
    return raw;
  }

  private resolveSheetAndCell(token: string, currentSheet: SheetData): { sheet: SheetData; row: number; col: number } | null {
    const bang = token.indexOf('!');
    let sheet = currentSheet;
    let refPart = token;
    if (bang !== -1) {
      const name = token.slice(0, bang).replace(/^'|'$/g, '').toLowerCase();
      const found = this.sheetByName.get(name);
      if (!found) return null;
      sheet = found;
      refPart = token.slice(bang + 1);
    }
    const parsed = parseCellRef(refPart);
    if (!parsed) return null;
    return { sheet, row: parsed.row, col: parsed.col };
  }

  private getRangeMatrix(startTok: string, endTok: string, currentSheet: SheetData): RangeMatrix | string {
    const a = this.resolveSheetAndCell(startTok, currentSheet);
    // If end token omits sheet prefix, inherit start token's sheet
    const bSheet = a?.sheet ?? currentSheet;
    const b = this.resolveSheetAndCell(endTok, bSheet);
    if (!a || !b) return '#REF!';
    const r1 = Math.min(a.row, b.row);
    const r2 = Math.min(Math.max(a.row, b.row), r1 + 5000);
    const c1 = Math.min(a.col, b.col);
    const c2 = Math.min(Math.max(a.col, b.col), c1 + 200);
    const matrix: RangeMatrix = [];
    for (let r = r1; r <= r2; r++) {
      const rowArr: CellValue[] = [];
      for (let c = c1; c <= c2; c++) {
        rowArr.push(this.getCellValue(a.sheet.id, r, c));
      }
      matrix.push(rowArr);
    }
    return matrix;
  }

  private evalExpression(expr: string, currentSheet: SheetData): ExprResult {
    const tokens = tokenize(expr);
    let pos = 0;

    const peek = (): Token => tokens[pos] || { type: 'EOF', value: '' };
    const consume = (): Token => tokens[pos++] || { type: 'EOF', value: '' };

    const parseComparison = (): ExprResult => {
      let left = parseConcat();
      while (peek().type === 'OP' && ['=', '<>', '<', '<=', '>', '>='].includes(peek().value)) {
        const op = consume().value;
        const right = parseConcat();
        const lv = toScalar(left);
        const rv = toScalar(right);
        if (isError(lv)) return lv;
        if (isError(rv)) return rv;
        const cmp = compareValues(lv, rv);
        if (op === '=') left = cmp === 0;
        else if (op === '<>') left = cmp !== 0;
        else if (op === '<') left = cmp < 0;
        else if (op === '<=') left = cmp <= 0;
        else if (op === '>') left = cmp > 0;
        else if (op === '>=') left = cmp >= 0;
      }
      return left;
    };

    const parseConcat = (): ExprResult => {
      let left = parseAddSub();
      while (peek().type === 'OP' && peek().value === '&') {
        consume();
        const right = parseAddSub();
        const lv = toScalar(left);
        const rv = toScalar(right);
        if (isError(lv)) return lv;
        if (isError(rv)) return rv;
        left = `${lv ?? ''}${rv ?? ''}`;
      }
      return left;
    };

    const parseAddSub = (): ExprResult => {
      let left = parseMulDiv();
      while (peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        const ln = toNumber(left);
        const rn = toNumber(right);
        if (typeof ln === 'string') return ln;
        if (typeof rn === 'string') return rn;
        left = op === '+' ? ln + rn : ln - rn;
      }
      return left;
    };

    const parseMulDiv = (): ExprResult => {
      let left = parsePower();
      while (peek().type === 'OP' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parsePower();
        const ln = toNumber(left);
        const rn = toNumber(right);
        if (typeof ln === 'string') return ln;
        if (typeof rn === 'string') return rn;
        if (op === '/') {
          if (rn === 0) return '#DIV/0!';
          left = ln / rn;
        } else {
          left = ln * rn;
        }
      }
      return left;
    };

    const parsePower = (): ExprResult => {
      let left = parseUnary();
      if (peek().type === 'OP' && peek().value === '^') {
        consume();
        const right = parsePower();
        const ln = toNumber(left);
        const rn = toNumber(right);
        if (typeof ln === 'string') return ln;
        if (typeof rn === 'string') return rn;
        const res = Math.pow(ln, rn);
        return Number.isFinite(res) ? res : '#NUM!';
      }
      return left;
    };

    const parseUnary = (): ExprResult => {
      if (peek().type === 'OP' && (peek().value === '-' || peek().value === '+')) {
        const op = consume().value;
        const val = parseUnary();
        const n = toNumber(val);
        if (typeof n === 'string') return n;
        return op === '-' ? -n : n;
      }
      return parsePostfix();
    };

    const parsePostfix = (): ExprResult => {
      let val = parsePrimary();
      while (peek().type === 'PERCENT') {
        consume();
        const n = toNumber(val);
        if (typeof n === 'string') return n;
        val = n / 100;
      }
      return val;
    };

    const parsePrimary = (): ExprResult => {
      const tok = peek();
      if (tok.type === 'NUM') {
        consume();
        return Number(tok.value);
      }
      if (tok.type === 'STR') {
        consume();
        return tok.value;
      }
      if (tok.type === 'BOOL') {
        consume();
        return tok.value === 'TRUE';
      }
      if (tok.type === 'LPAREN') {
        consume();
        const inner = parseComparison();
        if (peek().type === 'RPAREN') consume();
        return inner;
      }
      if (tok.type === 'REF') {
        const startTok = consume().value;
        if (peek().type === 'COLON') {
          consume();
          const endTok = consume().value;
          return this.getRangeMatrix(startTok, endTok, currentSheet);
        }
        const resolved = this.resolveSheetAndCell(startTok, currentSheet);
        if (!resolved) return '#REF!';
        return this.getCellValue(resolved.sheet.id, resolved.row, resolved.col);
      }
      if (tok.type === 'IDENT') {
        const name = consume().value;
        // Function call
        if (peek().type === 'LPAREN') {
          consume();
          const args: ExprResult[] = [];
          const rawArgSlices: { startPos: number; endPos: number }[] = [];
          if (peek().type !== 'RPAREN') {
            while (true) {
              const sPos = pos;
              args.push(parseComparison());
              rawArgSlices.push({ startPos: sPos, endPos: pos });
              if (peek().type === 'COMMA') consume();
              else break;
            }
          }
          if (peek().type === 'RPAREN') consume();
          // Lazy evaluation for IFERROR / IF / IFS
          if (name.toUpperCase() === 'IFERROR' && args.length >= 2) {
            return isError(toScalar(args[0])) ? args[1] : args[0];
          }
          void rawArgSlices;
          return this.callFunction(name.toUpperCase(), args);
        }
        // Named range lookup
        const namedRef = this.namedRanges.get(name.toLowerCase());
        if (namedRef) {
          return this.evalExpression(namedRef, currentSheet);
        }
        return '#NAME?';
      }
      return null;
    };

    return parseComparison();
  }

  private callFunction(name: string, args: ExprResult[]): ExprResult {
    try {
      switch (name) {
        // ===== MATHEMATICAL =====
        case 'SUM':
          return toNumbers(args).reduce((a, b) => a + b, 0);
        case 'PRODUCT': {
          const nums = toNumbers(args);
          return nums.length === 0 ? 0 : nums.reduce((a, b) => a * b, 1);
        }
        case 'ROUND': {
          const n = toNumber(args[0]);
          const d = args[1] !== undefined ? toNumber(args[1]) : 0;
          if (typeof n === 'string') return n;
          if (typeof d === 'string') return d;
          const factor = Math.pow(10, Math.round(d));
          return Math.round((n + Number.EPSILON) * factor) / factor;
        }
        case 'ROUNDUP': {
          const n = toNumber(args[0]);
          const d = args[1] !== undefined ? toNumber(args[1]) : 0;
          if (typeof n === 'string' || typeof d === 'string') return '#VALUE!';
          const factor = Math.pow(10, Math.round(d));
          return n >= 0 ? Math.ceil(n * factor) / factor : Math.floor(n * factor) / factor;
        }
        case 'ROUNDDOWN': {
          const n = toNumber(args[0]);
          const d = args[1] !== undefined ? toNumber(args[1]) : 0;
          if (typeof n === 'string' || typeof d === 'string') return '#VALUE!';
          const factor = Math.pow(10, Math.round(d));
          return n >= 0 ? Math.floor(n * factor) / factor : Math.ceil(n * factor) / factor;
        }
        case 'ABS': {
          const n = toNumber(args[0]);
          return typeof n === 'string' ? n : Math.abs(n);
        }
        case 'MOD': {
          const n = toNumber(args[0]);
          const d = toNumber(args[1]);
          if (typeof n === 'string' || typeof d === 'string') return '#VALUE!';
          if (d === 0) return '#DIV/0!';
          return n - d * Math.floor(n / d);
        }
        case 'POWER': {
          const b = toNumber(args[0]);
          const e = toNumber(args[1]);
          if (typeof b === 'string' || typeof e === 'string') return '#VALUE!';
          const r = Math.pow(b, e);
          return Number.isFinite(r) ? r : '#NUM!';
        }
        case 'SQRT': {
          const n = toNumber(args[0]);
          if (typeof n === 'string') return n;
          return n < 0 ? '#NUM!' : Math.sqrt(n);
        }

        // ===== STATISTICAL =====
        case 'AVERAGE': {
          const nums = toNumbers(args);
          return nums.length === 0 ? '#DIV/0!' : nums.reduce((a, b) => a + b, 0) / nums.length;
        }
        case 'COUNT':
          return toNumbers(args).length;
        case 'COUNTA':
          return flattenArgs(args).filter((v) => v !== null && v !== undefined && v !== '').length;
        case 'MAX': {
          const nums = toNumbers(args);
          return nums.length === 0 ? 0 : Math.max(...nums);
        }
        case 'MIN': {
          const nums = toNumbers(args);
          return nums.length === 0 ? 0 : Math.min(...nums);
        }
        case 'MEDIAN': {
          const nums = toNumbers(args).sort((a, b) => a - b);
          if (nums.length === 0) return '#NUM!';
          const mid = Math.floor(nums.length / 2);
          return nums.length % 2 === 0 ? (nums[mid - 1] + nums[mid]) / 2 : nums[mid];
        }
        case 'MODE':
        case 'MODE.SNGL': {
          const nums = toNumbers(args);
          const counts = new Map<number, number>();
          let best = nums[0];
          let maxC = 0;
          for (const n of nums) {
            const c = (counts.get(n) || 0) + 1;
            counts.set(n, c);
            if (c > maxC) {
              maxC = c;
              best = n;
            }
          }
          return maxC <= 1 ? '#N/A' : best;
        }
        case 'STDEV':
        case 'STDEV.S': {
          const nums = toNumbers(args);
          if (nums.length < 2) return '#DIV/0!';
          const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
          const variance = nums.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (nums.length - 1);
          return Math.sqrt(variance);
        }

        // ===== LOGICAL =====
        case 'IF': {
          const cond = toScalar(args[0]);
          if (isError(cond)) return cond;
          return toBool(cond) ? (args[1] ?? true) : (args[2] ?? false);
        }
        case 'IFS': {
          for (let i = 0; i + 1 < args.length; i += 2) {
            if (toBool(args[i])) return args[i + 1];
          }
          return '#N/A';
        }
        case 'AND':
          return flattenArgs(args).every((v) => toBool(v));
        case 'OR':
          return flattenArgs(args).some((v) => toBool(v));
        case 'NOT':
          return !toBool(args[0]);
        case 'IFERROR':
          return isError(toScalar(args[0])) ? (args[1] ?? '') : args[0];
        case 'TRUE':
          return true;
        case 'FALSE':
          return false;
        case 'NA':
          return '#N/A';

        // ===== CONDITIONAL =====
        case 'SUMIF': {
          const rangeVals = flattenArgs([args[0]]);
          const criteria = toScalar(args[1]);
          const sumVals = args[2] !== undefined ? flattenArgs([args[2]]) : rangeVals;
          let sum = 0;
          for (let i = 0; i < rangeVals.length; i++) {
            if (matchesCriteria(rangeVals[i], criteria)) {
              const v = sumVals[i];
              if (typeof v === 'number' && Number.isFinite(v)) sum += v;
            }
          }
          return sum;
        }
        case 'SUMIFS': {
          const sumVals = flattenArgs([args[0]]);
          let sum = 0;
          for (let i = 0; i < sumVals.length; i++) {
            let ok = true;
            for (let p = 1; p + 1 < args.length; p += 2) {
              const cRange = flattenArgs([args[p]]);
              const crit = toScalar(args[p + 1]);
              if (!matchesCriteria(cRange[i] ?? null, crit)) {
                ok = false;
                break;
              }
            }
            if (ok && typeof sumVals[i] === 'number') sum += sumVals[i] as number;
          }
          return sum;
        }
        case 'COUNTIF': {
          const rangeVals = flattenArgs([args[0]]);
          const criteria = toScalar(args[1]);
          return rangeVals.filter((v) => matchesCriteria(v, criteria)).length;
        }
        case 'COUNTIFS': {
          const firstRange = flattenArgs([args[0]]);
          let count = 0;
          for (let i = 0; i < firstRange.length; i++) {
            let ok = true;
            for (let p = 0; p + 1 < args.length; p += 2) {
              const cRange = flattenArgs([args[p]]);
              const crit = toScalar(args[p + 1]);
              if (!matchesCriteria(cRange[i] ?? null, crit)) {
                ok = false;
                break;
              }
            }
            if (ok) count++;
          }
          return count;
        }
        case 'AVERAGEIF': {
          const rangeVals = flattenArgs([args[0]]);
          const criteria = toScalar(args[1]);
          const avgVals = args[2] !== undefined ? flattenArgs([args[2]]) : rangeVals;
          let sum = 0;
          let count = 0;
          for (let i = 0; i < rangeVals.length; i++) {
            if (matchesCriteria(rangeVals[i], criteria) && typeof avgVals[i] === 'number') {
              sum += avgVals[i] as number;
              count++;
            }
          }
          return count === 0 ? '#DIV/0!' : sum / count;
        }

        // ===== LOOKUP =====
        case 'VLOOKUP': {
          const needle = toScalar(args[0]);
          const table = args[1];
          const colIdx = Number(toScalar(args[2]));
          const approx = args[3] !== undefined ? toBool(args[3]) : true;
          if (!isMatrix(table) || !Number.isFinite(colIdx) || colIdx < 1 || colIdx > (table[0]?.length || 0)) {
            return '#REF!';
          }
          if (!approx) {
            for (const row of table) {
              if (compareValues(row[0], needle) === 0) return row[colIdx - 1] ?? null;
            }
            return '#N/A';
          }
          let bestIdx = -1;
          for (let r = 0; r < table.length; r++) {
            if (compareValues(table[r][0], needle) <= 0) bestIdx = r;
          }
          return bestIdx >= 0 ? table[bestIdx][colIdx - 1] ?? null : '#N/A';
        }
        case 'HLOOKUP': {
          const needle = toScalar(args[0]);
          const table = args[1];
          const rowIdx = Number(toScalar(args[2]));
          const approx = args[3] !== undefined ? toBool(args[3]) : true;
          if (!isMatrix(table) || !Number.isFinite(rowIdx) || rowIdx < 1 || rowIdx > table.length) {
            return '#REF!';
          }
          const top = table[0];
          if (!approx) {
            for (let c = 0; c < top.length; c++) {
              if (compareValues(top[c], needle) === 0) return table[rowIdx - 1][c] ?? null;
            }
            return '#N/A';
          }
          let bestCol = -1;
          for (let c = 0; c < top.length; c++) {
            if (compareValues(top[c], needle) <= 0) bestCol = c;
          }
          return bestCol >= 0 ? table[rowIdx - 1][bestCol] ?? null : '#N/A';
        }
        case 'XLOOKUP': {
          const needle = toScalar(args[0]);
          const lookupArr = flattenArgs([args[1]]);
          const returnArr = flattenArgs([args[2]]);
          const ifNotFound = args[3] !== undefined ? toScalar(args[3]) : '#N/A';
          for (let i = 0; i < lookupArr.length; i++) {
            if (compareValues(lookupArr[i], needle) === 0) {
              return returnArr[i] ?? null;
            }
          }
          return ifNotFound;
        }
        case 'INDEX': {
          const arr = args[0];
          const rowNum = Number(toScalar(args[1]));
          const colNum = args[2] !== undefined ? Number(toScalar(args[2])) : 1;
          if (!isMatrix(arr)) return arr;
          if (rowNum < 1 || rowNum > arr.length || colNum < 1 || colNum > (arr[0]?.length || 0)) {
            return '#REF!';
          }
          return arr[rowNum - 1][colNum - 1] ?? null;
        }
        case 'MATCH': {
          const needle = toScalar(args[0]);
          const arr = flattenArgs([args[1]]);
          const matchType = args[2] !== undefined ? Number(toScalar(args[2])) : 1;
          if (matchType === 0) {
            for (let i = 0; i < arr.length; i++) {
              if (compareValues(arr[i], needle) === 0) return i + 1;
            }
            return '#N/A';
          }
          for (let i = 0; i < arr.length; i++) {
            if (compareValues(arr[i], needle) === 0) return i + 1;
          }
          return '#N/A';
        }

        // ===== TEXT =====
        case 'LEFT': {
          const s = toText(args[0]);
          const len = args[1] !== undefined ? Number(toScalar(args[1])) : 1;
          return s.slice(0, Math.max(0, len));
        }
        case 'RIGHT': {
          const s = toText(args[0]);
          const len = args[1] !== undefined ? Number(toScalar(args[1])) : 1;
          return len <= 0 ? '' : s.slice(-len);
        }
        case 'MID': {
          const s = toText(args[0]);
          const start = Math.max(1, Number(toScalar(args[1]))) - 1;
          const len = Math.max(0, Number(toScalar(args[2])));
          return s.slice(start, start + len);
        }
        case 'LEN':
          return toText(args[0]).length;
        case 'UPPER':
          return toText(args[0]).toUpperCase();
        case 'LOWER':
          return toText(args[0]).toLowerCase();
        case 'PROPER':
          return toText(args[0]).replace(/\w\S*/g, (t) => t[0].toUpperCase() + t.slice(1).toLowerCase());
        case 'TRIM':
          return toText(args[0]).trim().replace(/\s+/g, ' ');
        case 'CONCAT':
        case 'CONCATENATE':
          return flattenArgs(args).map((v) => (v === null || v === undefined ? '' : String(v))).join('');
        case 'TEXTJOIN': {
          const delim = toText(args[0]);
          const ignoreEmpty = toBool(args[1]);
          const items = flattenArgs(args.slice(2))
            .map((v) => (v === null || v === undefined ? '' : String(v)))
            .filter((s) => !ignoreEmpty || s !== '');
          return items.join(delim);
        }

        // ===== DATE & TIME =====
        case 'TODAY': {
          const d = new Date();
          return Math.floor(dateToExcelSerial(d));
        }
        case 'NOW':
          return dateToExcelSerial(new Date());
        case 'DATE': {
          const y = Number(toScalar(args[0]));
          const m = Number(toScalar(args[1])) - 1;
          const d = Number(toScalar(args[2]));
          return Math.floor(dateToExcelSerial(new Date(y, m, d)));
        }
        case 'DAY': {
          const n = toNumber(args[0]);
          return typeof n === 'string' ? n : serialToDate(n).getDate();
        }
        case 'MONTH': {
          const n = toNumber(args[0]);
          return typeof n === 'string' ? n : serialToDate(n).getMonth() + 1;
        }
        case 'YEAR': {
          const n = toNumber(args[0]);
          return typeof n === 'string' ? n : serialToDate(n).getFullYear();
        }
        case 'HOUR': {
          const n = toNumber(args[0]);
          return typeof n === 'string' ? n : serialToDate(n).getHours();
        }
        case 'MINUTE': {
          const n = toNumber(args[0]);
          return typeof n === 'string' ? n : serialToDate(n).getMinutes();
        }

        default:
          return '#NAME?';
      }
    } catch {
      return '#ERROR!';
    }
  }

  public getSheetErrorList(sheet: SheetData): { ref: string; row: number; col: number; error: string; formula: string }[] {
    const errors: { ref: string; row: number; col: number; error: string; formula: string }[] = [];
    Object.entries(sheet.cells).forEach(([key, cell]) => {
      if (!cell?.raw?.startsWith('=')) return;
      const { row, col } = parseCellKey(key);
      const val = this.getCellValue(sheet.id, row, col);
      if (typeof val === 'string' && val.startsWith('#')) {
        errors.push({
          ref: formatCellRef(row, col),
          row,
          col,
          error: val,
          formula: cell.raw,
        });
      }
    });
    return errors;
  }

  public getPrecedents(sheet: SheetData, row: number, col: number): CellRange[] {
    const cell = sheet.cells[cellKey(row, col)];
    if (!cell?.raw?.startsWith('=')) return [];
    const tokens = extractFormulaReferences(cell.raw);
    return tokens
      .filter((t) => !t.sheetName || t.sheetName.toLowerCase() === sheet.name.toLowerCase())
      .map((t) => normalizeRange(t.range));
  }

  public getDependents(sheet: SheetData, targetRow: number, targetCol: number): { row: number; col: number }[] {
    const deps: { row: number; col: number }[] = [];
    Object.entries(sheet.cells).forEach(([key, cell]) => {
      if (!cell?.raw?.startsWith('=')) return;
      const tokens = extractFormulaReferences(cell.raw);
      for (const tok of tokens) {
        if (tok.sheetName && tok.sheetName.toLowerCase() !== sheet.name.toLowerCase()) continue;
        if (
          targetRow >= tok.range.startRow &&
          targetRow <= tok.range.endRow &&
          targetCol >= tok.range.startCol &&
          targetCol <= tok.range.endCol
        ) {
          deps.push(parseCellKey(key));
          break;
        }
      }
    });
    return deps;
  }

  public getAllSheetValuesMap(sheet: SheetData): Map<string, unknown> {
    const map = new Map<string, unknown>();
    if (!this.workbook) return map;
    Object.keys(sheet.cells).forEach((key) => {
      const { row, col } = parseCellKey(key);
      map.set(key, this.getCellValue(sheet.id, row, col));
    });
    return map;
  }
}

export const formulaEngine = new SmartFormulaEngine();
