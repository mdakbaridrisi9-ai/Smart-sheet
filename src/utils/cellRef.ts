import { CellRange, CellStyle } from '../types/spreadsheet';

export const DEFAULT_ROW_HEIGHT = 24;
export const DEFAULT_COL_WIDTH = 96;
export const ROW_HEADER_WIDTH = 46;
export const COL_HEADER_HEIGHT = 24;

export function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function parseCellKey(key: string): { row: number; col: number } {
  const [r, c] = key.split(',').map(Number);
  return { row: r, col: c };
}

export function colToLetter(col: number): string {
  let result = '';
  let n = col;
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

export function letterToCol(letters: string): number {
  const clean = letters.toUpperCase().replace(/[^A-Z]/g, '');
  let col = 0;
  for (let i = 0; i < clean.length; i++) {
    col = col * 26 + (clean.charCodeAt(i) - 64);
  }
  return col - 1;
}

export function formatCellRef(row: number, col: number): string {
  return `${colToLetter(col)}${row + 1}`;
}

export function parseCellRef(ref: string): { row: number; col: number; absRow?: boolean; absCol?: boolean } | null {
  const cleaned = ref.trim().replace(/^.*!/, '');
  const match = cleaned.match(/^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/);
  if (!match) return null;
  const col = letterToCol(match[2]);
  const row = parseInt(match[4], 10) - 1;
  if (col < 0 || row < 0) return null;
  return {
    row,
    col,
    absCol: match[1] === '$',
    absRow: match[3] === '$',
  };
}

export function normalizeRange(range: CellRange): CellRange {
  return {
    startRow: Math.min(range.startRow, range.endRow),
    startCol: Math.min(range.startCol, range.endCol),
    endRow: Math.max(range.startRow, range.endRow),
    endCol: Math.max(range.startCol, range.endCol),
  };
}

export function formatRangeRef(range: CellRange): string {
  const n = normalizeRange(range);
  if (n.startRow === n.endRow && n.startCol === n.endCol) {
    return formatCellRef(n.startRow, n.startCol);
  }
  return `${formatCellRef(n.startRow, n.startCol)}:${formatCellRef(n.endRow, n.endCol)}`;
}

export function parseRangeRef(ref: string): CellRange | null {
  const clean = ref.trim().replace(/^.*!/, '').replace(/\$/g, '');
  if (!clean) return null;
  if (clean.includes(':')) {
    const [a, b] = clean.split(':');
    const pa = parseCellRef(a);
    const pb = parseCellRef(b);
    if (!pa || !pb) return null;
    return normalizeRange({
      startRow: pa.row,
      startCol: pa.col,
      endRow: pb.row,
      endCol: pb.col,
    });
  }
  const single = parseCellRef(clean);
  if (!single) return null;
  return {
    startRow: single.row,
    startCol: single.col,
    endRow: single.row,
    endCol: single.col,
  };
}

export function isCellInRange(row: number, col: number, range: CellRange): boolean {
  const n = normalizeRange(range);
  return row >= n.startRow && row <= n.endRow && col >= n.startCol && col <= n.endCol;
}

export function shiftFormulaRefs(formula: string, dRow: number, dCol: number): string {
  if (!formula.startsWith('=')) return formula;
  // Preserve string literals while shifting unquoted cell refs
  return formula.replace(
    /("[^"]*")|((?:'[^']+'|[A-Za-z0-9_]+)!)?(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![A-Za-z0-9_(])/g,
    (match, quoted, sheetPrefix, absCol, colStr, absRow, rowStr) => {
      if (quoted) return quoted;
      const col = letterToCol(colStr);
      const row = parseInt(rowStr, 10) - 1;
      if (col > 500 || row > 100000) return match;
      const nextCol = absCol === '$' ? col : Math.max(0, col + dCol);
      const nextRow = absRow === '$' ? row : Math.max(0, row + dRow);
      return `${sheetPrefix || ''}${absCol}${colToLetter(nextCol)}${absRow}${nextRow + 1}`;
    }
  );
}

/** Extract cell/range references inside a formula for live highlighting & Trace Precedents */
export interface FormulaRefToken {
  ref: string;
  range: CellRange;
  sheetName?: string;
  color: string;
}

export const REF_COLORS = [
  '#1d70b8',
  '#d4351c',
  '#801650',
  '#00703c',
  '#912b88',
  '#b58900',
  '#0e7490',
];

export function extractFormulaReferences(formula: string): FormulaRefToken[] {
  if (!formula.startsWith('=')) return [];
  const tokens: FormulaRefToken[] = [];
  const regex =
    /(?:"[^"]*")|((?:'([^']+)'|([A-Za-z0-9_]+))!)?(\$?[A-Za-z]{1,3}\$?\d+)(?::(\$?[A-Za-z]{1,3}\$?\d+))?/g;
  let m: RegExpExecArray | null;
  let colorIdx = 0;
  while ((m = regex.exec(formula)) !== null) {
    if (!m[4]) continue;
    const sheetName = m[2] || m[3] || undefined;
    const r1 = parseCellRef(m[4]);
    const r2 = m[5] ? parseCellRef(m[5]) : r1;
    if (!r1 || !r2) continue;
    if (r1.col > 300 || r2.col > 300 || r1.row > 50000 || r2.row > 50000) continue;
    const range = normalizeRange({
      startRow: r1.row,
      startCol: r1.col,
      endRow: r2.row,
      endCol: r2.col,
    });
    tokens.push({
      ref: m[5] ? `${m[4]}:${m[5]}` : m[4],
      range,
      sheetName,
      color: REF_COLORS[colorIdx % REF_COLORS.length],
    });
    colorIdx++;
  }
  return tokens;
}

/** Convert Excel serial date number to JS Date */
export function excelSerialToDate(serial: number): Date {
  const utcDays = Math.floor(serial - 25569);
  const utcValue = utcDays * 86400;
  const dateInfo = new Date(utcValue * 1000);
  const fractionalDay = serial - Math.floor(serial) + 0.0000001;
  let totalSeconds = Math.floor(86400 * fractionalDay);
  const seconds = totalSeconds % 60;
  totalSeconds -= seconds;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds / 60) % 60;
  return new Date(dateInfo.getUTCFullYear(), dateInfo.getUTCMonth(), dateInfo.getUTCDate(), hours, minutes, seconds);
}

/** Simple fraction approximation */
function toFraction(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  const whole = Math.floor(abs);
  const frac = abs - whole;
  if (frac < 1e-6) return `${sign}${whole}`;
  let bestNum = 1;
  let bestDen = 1;
  let bestErr = Math.abs(frac - 1);
  for (let d = 1; d <= 16; d++) {
    const n = Math.round(frac * d);
    const err = Math.abs(frac - n / d);
    if (err < bestErr) {
      bestErr = err;
      bestNum = n;
      bestDen = d;
    }
  }
  if (bestNum === 0) return `${sign}${whole}`;
  if (bestNum === bestDen) return `${sign}${whole + 1}`;
  return whole > 0 ? `${sign}${whole} ${bestNum}/${bestDen}` : `${sign}${bestNum}/${bestDen}`;
}

export function formatCellValue(
  value: unknown,
  style?: CellStyle,
  defaultCurrency = '$'
): string {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'string') {
    // Error strings pass through
    if (value.startsWith('#')) return value;
    // Check if numeric string when format is explicit
    if (style?.numberFormat && style.numberFormat !== 'general') {
      const n = Number(value);
      if (!Number.isNaN(n) && value.trim() !== '') {
        return formatNumericValue(n, style, defaultCurrency);
      }
    }
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '#NUM!';
    return formatNumericValue(value, style, defaultCurrency);
  }
  return String(value);
}

function formatNumericValue(num: number, style?: CellStyle, defaultCurrency = '$'): string {
  const fmt = style?.numberFormat || 'general';
  const decimals = style?.decimals ?? (fmt === 'percentage' ? 1 : fmt === 'currency' || fmt === 'accounting' || fmt === 'number' ? 2 : undefined);
  const symbol = style?.currencySymbol || defaultCurrency;

  switch (fmt) {
    case 'number':
      return num.toLocaleString('en-US', {
        minimumFractionDigits: decimals ?? 2,
        maximumFractionDigits: decimals ?? 2,
      });
    case 'currency': {
      const absFormatted = Math.abs(num).toLocaleString('en-US', {
        minimumFractionDigits: decimals ?? 2,
        maximumFractionDigits: decimals ?? 2,
      });
      return num < 0 ? `-${symbol}${absFormatted}` : `${symbol}${absFormatted}`;
    }
    case 'accounting': {
      const absFormatted = Math.abs(num).toLocaleString('en-US', {
        minimumFractionDigits: decimals ?? 2,
        maximumFractionDigits: decimals ?? 2,
      });
      if (num === 0) return `${symbol}  —`;
      return num < 0 ? `${symbol} (${absFormatted})` : `${symbol} ${absFormatted}`;
    }
    case 'percentage':
      return `${(num * 100).toLocaleString('en-US', {
        minimumFractionDigits: decimals ?? 1,
        maximumFractionDigits: decimals ?? 1,
      })}%`;
    case 'date': {
      if (num > 1 && num < 2958465) {
        const d = excelSerialToDate(num);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      }
      return String(num);
    }
    case 'time': {
      const frac = ((num % 1) + 1) % 1;
      const totalMins = Math.round(frac * 24 * 60);
      const hrs = Math.floor(totalMins / 60) % 24;
      const mins = totalMins % 60;
      const suffix = hrs >= 12 ? 'PM' : 'AM';
      const h12 = hrs % 12 || 12;
      return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
    }
    case 'fraction':
      return toFraction(num);
    case 'scientific':
      return num.toExponential(decimals ?? 2).toUpperCase();
    default: {
      if (decimals !== undefined) {
        return num.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
      }
      // Trim floating-point artifacts
      if (Math.abs(num) >= 1e12 || (Math.abs(num) > 0 && Math.abs(num) < 1e-6)) {
        return num.toExponential(3);
      }
      const rounded = Math.round(num * 1e10) / 1e10;
      return String(rounded);
    }
  }
}

export async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Simple fallback hash for non-secure contexts
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${hash}`;
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
