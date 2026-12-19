import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Copy, Scissors, ClipboardPaste, Trash2, MessageSquare, Link2, ArrowUpAZ, ArrowDownZA, Plus, EyeOff } from 'lucide-react';
import {
  CellData,
  CellRange,
  ChartObject,
  ClipboardState,
  ConditionalRule,
  FloatingObject,
  MergedCellRange,
  SelectionState,
  SheetData,
  ViewMode,
} from '../types/spreadsheet';
import {
  cellKey,
  COL_HEADER_HEIGHT,
  colToLetter,
  DEFAULT_COL_WIDTH,
  DEFAULT_ROW_HEIGHT,
  extractFormulaReferences,
  formatCellValue,
  isCellInRange,
  normalizeRange,
  ROW_HEADER_WIDTH,
} from '../utils/cellRef';
import { FloatingObjectsLayer } from './FloatingObjects';

interface SmartGridProps {
  sheet: SheetData;
  allSheets: SheetData[];
  selection: SelectionState;
  clipboard: ClipboardState | null;
  viewMode: ViewMode;
  zoom: number;
  showFormulas: boolean;
  darkMode: boolean;
  defaultCurrency: string;
  defaultFontFamily: string;
  defaultFontSize: number;
  gridlineColor: string;
  editingCell: { row: number; col: number } | null;
  editingValue: string;
  tracePrecedents: CellRange[];
  traceDependents: { row: number; col: number }[];
  selectedObjectId: string | null;
  splitWindow: boolean;
  getCellValue: (sheetId: string, row: number, col: number) => unknown;
  onSelectionChange: (sel: SelectionState) => void;
  onStartEdit: (row: number, col: number, initial?: string) => void;
  onEditingValueChange: (val: string) => void;
  onCommitEdit: (moveDir?: 'down' | 'right' | 'up' | 'left' | 'none') => void;
  onCancelEdit: () => void;
  onResizeCol: (col: number, width: number) => void;
  onResizeRow: (row: number, height: number) => void;
  onAutoFill: (source: CellRange, target: CellRange) => void;
  onMoveRange: (source: CellRange, destRow: number, destCol: number) => void;
  onSelectObject: (id: string | null) => void;
  onUpdateObject: (id: string, patch: Partial<FloatingObject>) => void;
  onDeleteObject: (id: string) => void;
  onEditChart: (chart: ChartObject) => void;
  onContextAction: (action: string, row: number, col: number) => void;
  onOpenFilterMenu: (col: number, anchorRect: DOMRect) => void;
}

function getBorderCSS(edge?: { style: string; color: string }): string | undefined {
  if (!edge || edge.style === 'none') return undefined;
  const width = edge.style === 'thick' ? '3px' : edge.style === 'medium' ? '2px' : edge.style === 'double' ? '3px' : '1px';
  const style = edge.style === 'dashed' ? 'dashed' : edge.style === 'double' ? 'double' : 'solid';
  return `${width} ${style} ${edge.color}`;
}

export const SmartGrid: React.FC<SmartGridProps> = ({
  sheet,
  allSheets,
  selection,
  clipboard,
  viewMode,
  zoom,
  showFormulas,
  darkMode,
  defaultCurrency,
  defaultFontFamily,
  defaultFontSize,
  gridlineColor,
  editingCell,
  editingValue,
  tracePrecedents,
  traceDependents,
  selectedObjectId,
  splitWindow,
  getCellValue,
  onSelectionChange,
  onStartEdit,
  onEditingValueChange,
  onCommitEdit,
  onCancelEdit,
  onResizeCol,
  onResizeRow,
  onAutoFill,
  onMoveRange,
  onSelectObject,
  onUpdateObject,
  onDeleteObject,
  onEditChart,
  onContextAction,
  onOpenFilterMenu,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inlineInputRef = useRef<HTMLInputElement>(null);
  const [viewport, setViewport] = useState({ width: 1000, height: 600, scrollLeft: 0, scrollTop: 0 });
  const [isSelecting, setIsSelecting] = useState(false);
  const [fillTarget, setFillTarget] = useState<CellRange | null>(null);
  const [hoverComment, setHoverComment] = useState<{ cell: CellData; x: number; y: number } | null>(null);
  const [validationDropdown, setValidationDropdown] = useState<{ row: number; col: number; values: string[] } | null>(null);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number; row: number; col: number } | null>(null);
  const [dragMoveTarget, setDragMoveTarget] = useState<{ row: number; col: number } | null>(null);

  const scale = zoom / 100;
  const headerColH = Math.round(COL_HEADER_HEIGHT * scale);
  const headerRowW = Math.round(ROW_HEADER_WIDTH * scale);

  // Measure hidden sets
  const hiddenRowSet = useMemo(() => new Set(sheet.hiddenRows), [sheet.hiddenRows]);
  const hiddenColSet = useMemo(() => new Set(sheet.hiddenCols), [sheet.hiddenCols]);

  // Compute filtered-out rows
  const filteredOutRows = useMemo(() => {
    const out = new Set<number>();
    if (!sheet.filter) return out;
    const { range, columnFilters } = sheet.filter;
    const activeCols = Object.entries(columnFilters).filter(([, allowed]) => Array.isArray(allowed));
    if (activeCols.length === 0) return out;
    for (let r = range.startRow + 1; r <= range.endRow; r++) {
      for (const [colStr, allowed] of activeCols) {
        const c = Number(colStr);
        const val = getCellValue(sheet.id, r, c);
        const raw = sheet.cells[cellKey(r, c)]?.raw ?? '';
        const text = String(val !== null && val !== undefined && val !== '' ? val : raw);
        if (!allowed.includes(text)) {
          out.add(r);
          break;
        }
      }
    }
    return out;
  }, [sheet.filter, sheet.cells, sheet.id, getCellValue]);

  // Precompute prefix sums for row Y positions and column X positions (fast even for 10,000 rows!)
  const { colOffsets, totalWidth } = useMemo(() => {
    const offsets = new Float64Array(sheet.totalCols + 1);
    let x = 0;
    for (let c = 0; c < sheet.totalCols; c++) {
      offsets[c] = x;
      if (!hiddenColSet.has(c)) {
        x += (sheet.colWidths[c] ?? DEFAULT_COL_WIDTH) * scale;
      }
    }
    offsets[sheet.totalCols] = x;
    return { colOffsets: offsets, totalWidth: x };
  }, [sheet.totalCols, sheet.colWidths, hiddenColSet, scale]);

  const { rowOffsets, totalHeight } = useMemo(() => {
    const offsets = new Float64Array(sheet.totalRows + 1);
    let y = 0;
    for (let r = 0; r < sheet.totalRows; r++) {
      offsets[r] = y;
      if (!hiddenRowSet.has(r) && !filteredOutRows.has(r)) {
        y += (sheet.rowHeights[r] ?? DEFAULT_ROW_HEIGHT) * scale;
      }
    }
    offsets[sheet.totalRows] = y;
    return { rowOffsets: offsets, totalHeight: y };
  }, [sheet.totalRows, sheet.rowHeights, hiddenRowSet, filteredOutRows, scale]);

  const findIndex = (offsets: Float64Array, count: number, pos: number): number => {
    let lo = 0;
    let hi = count - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (offsets[mid + 1] <= pos) lo = mid + 1;
      else if (offsets[mid] > pos) hi = mid - 1;
      else return mid;
    }
    return Math.max(0, Math.min(count - 1, lo));
  };

  // Resize observer
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      setViewport({
        width: el.clientWidth,
        height: el.clientHeight,
        scrollLeft: el.scrollLeft,
        scrollTop: el.scrollTop,
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Auto-focus inline input when editing begins
  useEffect(() => {
    if (editingCell && inlineInputRef.current) {
      inlineInputRef.current.focus();
    }
  }, [editingCell]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setViewport((prev) => ({
      ...prev,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop,
    }));
  }, []);

  // Visible row/col window (with slight overscan)
  const freezeRows = Math.max(0, Math.min(sheet.freezeRows, 20));
  const freezeCols = Math.max(0, Math.min(sheet.freezeCols, 10));
  const freezeHeight = rowOffsets[freezeRows];
  const freezeWidth = colOffsets[freezeCols];

  const startRow = Math.max(freezeRows, findIndex(rowOffsets, sheet.totalRows, viewport.scrollTop) - 2);
  const endRow = Math.min(sheet.totalRows - 1, findIndex(rowOffsets, sheet.totalRows, viewport.scrollTop + viewport.height) + 4);
  const startCol = Math.max(freezeCols, findIndex(colOffsets, sheet.totalCols, viewport.scrollLeft) - 1);
  const endCol = Math.min(sheet.totalCols - 1, findIndex(colOffsets, sheet.totalCols, viewport.scrollLeft + viewport.width) + 2);

  // Merge lookup map
  const mergeMap = useMemo(() => {
    const map = new Map<string, { master: MergedCellRange; isMaster: boolean }>();
    sheet.mergedCells.forEach((m) => {
      const n = normalizeRange(m);
      for (let r = n.startRow; r <= n.endRow; r++) {
        for (let c = n.startCol; c <= n.endCol; c++) {
          map.set(cellKey(r, c), { master: n, isMaster: r === n.startRow && c === n.startCol });
        }
      }
    });
    return map;
  }, [sheet.mergedCells]);

  // Formula reference tokens when editing a formula
  const activeFormulaRefs = useMemo(() => {
    if (!editingCell || !editingValue.startsWith('=')) return [];
    return extractFormulaReferences(editingValue).filter(
      (t) => !t.sheetName || t.sheetName.toLowerCase() === sheet.name.toLowerCase()
    );
  }, [editingCell, editingValue, sheet.name]);

  // Precompute max values for Data Bar conditional rules
  const dataBarStats = useMemo(() => {
    const map = new Map<string, number>();
    sheet.conditionalRules.forEach((rule) => {
      if (rule.type !== 'dataBar') return;
      let maxAbs = 0;
      const n = normalizeRange(rule.range);
      for (let r = n.startRow; r <= n.endRow; r++) {
        for (let c = n.startCol; c <= n.endCol; c++) {
          const val = Number(getCellValue(sheet.id, r, c));
          if (Number.isFinite(val) && Math.abs(val) > maxAbs) maxAbs = Math.abs(val);
        }
      }
      map.set(rule.id, maxAbs || 1);
    });
    return map;
  }, [sheet.conditionalRules, sheet.id, getCellValue]);

  const evalConditionalStyle = (row: number, col: number, evalVal: unknown): {
    bg?: string;
    color?: string;
    barPct?: number;
    barColor?: string;
  } => {
    const result: { bg?: string; color?: string; barPct?: number; barColor?: string } = {};
    const numVal = typeof evalVal === 'number' ? evalVal : Number(evalVal);
    const strVal = String(evalVal ?? '');

    sheet.conditionalRules.forEach((rule: ConditionalRule) => {
      if (!isCellInRange(row, col, rule.range)) return;
      if (rule.type === 'dataBar' && Number.isFinite(numVal) && strVal !== '') {
        const max = dataBarStats.get(rule.id) || 1;
        result.barPct = Math.max(0, Math.min(100, (Math.abs(numVal) / max) * 100));
        result.barColor = rule.barColor || '#22a35d';
      } else if (rule.type === 'negativeRed' && Number.isFinite(numVal) && numVal < 0) {
        result.bg = rule.fillColor || '#fde8e8';
        result.color = rule.textColor || '#b91c1c';
      } else if (rule.type === 'gt' && Number.isFinite(numVal) && numVal > Number(rule.value1)) {
        result.bg = rule.fillColor || '#dcfce7';
        result.color = rule.textColor || '#166534';
      } else if (rule.type === 'lt' && Number.isFinite(numVal) && numVal < Number(rule.value1)) {
        result.bg = rule.fillColor || '#fee2e2';
        result.color = rule.textColor || '#991b1b';
      } else if (rule.type === 'between' && Number.isFinite(numVal) && numVal >= Number(rule.value1) && numVal <= Number(rule.value2)) {
        result.bg = rule.fillColor || '#fef9c3';
        result.color = rule.textColor || '#854d0e';
      } else if (rule.type === 'eq' && strVal.toLowerCase() === String(rule.value1 || '').toLowerCase()) {
        result.bg = rule.fillColor || '#e0f2fe';
        result.color = rule.textColor || '#075985';
      } else if (rule.type === 'contains' && rule.value1 && strVal.toLowerCase().includes(rule.value1.toLowerCase())) {
        result.bg = rule.fillColor || '#ede9fe';
        result.color = rule.textColor || '#5b21b6';
      } else if (rule.type === 'colorScale' && Number.isFinite(numVal)) {
        result.bg = numVal > 0 ? 'rgba(34, 163, 93, 0.16)' : numVal < 0 ? 'rgba(220, 38, 38, 0.16)' : 'rgba(234, 179, 8, 0.14)';
      }
    });
    return result;
  };

  // Mouse handlers for cell selection
  const primaryRange = normalizeRange(selection.ranges[selection.ranges.length - 1] || {
    startRow: selection.activeRow,
    startCol: selection.activeCol,
    endRow: selection.activeRow,
    endCol: selection.activeCol,
  });

  const handleCellMouseDown = (e: React.MouseEvent, row: number, col: number) => {
    if (e.button === 2) {
      // Right-click selects cell if outside current selection
      if (!selection.ranges.some((r) => isCellInRange(row, col, r))) {
        onSelectionChange({
          activeRow: row,
          activeCol: col,
          ranges: [{ startRow: row, startCol: col, endRow: row, endCol: col }],
        });
      }
      return;
    }
    onSelectObject(null);
    setValidationDropdown(null);

    if (editingCell && (editingCell.row !== row || editingCell.col !== col)) {
      // If editing a formula, clicking a cell inserts its reference!
      if (editingValue.startsWith('=') && /[=+\-*/,(:\s]$/.test(editingValue)) {
        e.preventDefault();
        onEditingValueChange(`${editingValue}${colToLetter(col)}${row + 1}`);
        return;
      }
      onCommitEdit('none');
    }

    if (e.shiftKey) {
      const next: CellRange = {
        startRow: selection.activeRow,
        startCol: selection.activeCol,
        endRow: row,
        endCol: col,
      };
      onSelectionChange({
        ...selection,
        ranges: [...selection.ranges.slice(0, -1), next],
      });
    } else if (e.ctrlKey || e.metaKey) {
      onSelectionChange({
        activeRow: row,
        activeCol: col,
        ranges: [...selection.ranges, { startRow: row, startCol: col, endRow: row, endCol: col }],
      });
    } else {
      onSelectionChange({
        activeRow: row,
        activeCol: col,
        ranges: [{ startRow: row, startCol: col, endRow: row, endCol: col }],
      });
    }
    setIsSelecting(true);
  };

  const handleCellMouseEnter = (row: number, col: number) => {
    if (isSelecting) {
      const last = selection.ranges[selection.ranges.length - 1];
      if (!last) return;
      onSelectionChange({
        ...selection,
        ranges: [...selection.ranges.slice(0, -1), { ...last, endRow: row, endCol: col }],
      });
    } else if (fillTarget) {
      setFillTarget(normalizeRange({
        startRow: primaryRange.startRow,
        startCol: primaryRange.startCol,
        endRow: Math.max(primaryRange.endRow, row),
        endCol: Math.max(primaryRange.endCol, col),
      }));
    } else if (dragMoveTarget) {
      setDragMoveTarget({ row, col });
    }
  };

  useEffect(() => {
    const onUp = () => {
      if (isSelecting) setIsSelecting(false);
      if (fillTarget) {
        onAutoFill(primaryRange, fillTarget);
        setFillTarget(null);
      }
      if (dragMoveTarget) {
        if (dragMoveTarget.row !== primaryRange.startRow || dragMoveTarget.col !== primaryRange.startCol) {
          onMoveRange(primaryRange, dragMoveTarget.row, dragMoveTarget.col);
        }
        setDragMoveTarget(null);
      }
    };
    window.addEventListener('mouseup', onUp);
    return () => window.removeEventListener('mouseup', onUp);
  }, [isSelecting, fillTarget, dragMoveTarget, primaryRange, onAutoFill, onMoveRange]);

  // Column Resize drag
  const startColResize = (e: React.MouseEvent, col: number) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const origW = sheet.colWidths[col] ?? DEFAULT_COL_WIDTH;
    const onMove = (ev: MouseEvent) => {
      const next = Math.max(36, Math.round(origW + (ev.clientX - startX) / scale));
      onResizeCol(col, next);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const startRowResize = (e: React.MouseEvent, row: number) => {
    e.stopPropagation();
    e.preventDefault();
    const startY = e.clientY;
    const origH = sheet.rowHeights[row] ?? DEFAULT_ROW_HEIGHT;
    const onMove = (ev: MouseEvent) => {
      const next = Math.max(18, Math.round(origH + (ev.clientY - startY) / scale));
      onResizeRow(row, next);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Render a single cell inside any quadrant (normal, frozen-top, frozen-left, frozen-corner)
  const renderCell = (r: number, c: number) => {
    if (hiddenRowSet.has(r) || filteredOutRows.has(r) || hiddenColSet.has(c)) return null;
    const mergeInfo = mergeMap.get(cellKey(r, c));
    if (mergeInfo && !mergeInfo.isMaster) return null;

    const top = rowOffsets[r];
    const left = colOffsets[c];
    const width = mergeInfo
      ? colOffsets[mergeInfo.master.endCol + 1] - colOffsets[mergeInfo.master.startCol]
      : colOffsets[c + 1] - colOffsets[c];
    const height = mergeInfo
      ? rowOffsets[mergeInfo.master.endRow + 1] - rowOffsets[mergeInfo.master.startRow]
      : rowOffsets[r + 1] - rowOffsets[r];

    const cell = sheet.cells[cellKey(r, c)];
    const style = cell?.style;
    const isFormula = !!cell?.raw?.startsWith('=');
    const evalVal = isFormula ? getCellValue(sheet.id, r, c) : cell?.raw ?? '';
    const displayStr = showFormulas && isFormula
      ? cell!.raw
      : formatCellValue(evalVal, style, defaultCurrency);

    const isError = typeof evalVal === 'string' && evalVal.startsWith('#');
    const isActive = selection.activeRow === r && selection.activeCol === c;
    const inSelection = selection.ranges.some((rng) => isCellInRange(r, c, rng));
    const isEditing = editingCell?.row === r && editingCell?.col === c;
    const cond = evalConditionalStyle(r, c, evalVal);

    const isNumeric = !isError && typeof evalVal === 'number';
    const textAlign = style?.hAlign || (isNumeric ? 'right' : 'left');
    const vAlign = style?.vAlign === 'top' ? 'flex-start' : style?.vAlign === 'bottom' ? 'flex-end' : 'center';

    // Data validation check for active cell
    const validation = sheet.validations.find((v) => isCellInRange(r, c, v.range));
    const filterColActive = sheet.filter && r === sheet.filter.range.startRow && c >= sheet.filter.range.startCol && c <= sheet.filter.range.endCol;

    // Formula reference highlight
    const refHighlight = activeFormulaRefs.find((t) => isCellInRange(r, c, t.range));

    return (
      <div
        key={`${r},${c}`}
        data-cell={`${r},${c}`}
        onMouseDown={(e) => handleCellMouseDown(e, r, c)}
        onMouseEnter={(e) => {
          handleCellMouseEnter(r, c);
          if (cell?.comment) {
            setHoverComment({ cell, x: e.clientX + 12, y: e.clientY + 12 });
          }
        }}
        onMouseLeave={() => {
          if (cell?.comment) setHoverComment(null);
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onStartEdit(r, c);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          setCtxMenu({ x: e.clientX, y: e.clientY, row: r, col: c });
        }}
        style={{
          position: 'absolute',
          top,
          left,
          width,
          height,
          backgroundColor: cond.bg || style?.fillColor || 'var(--ss-grid-bg)',
          color: isError ? '#dc2626' : cond.color || style?.color || 'var(--ss-cell-text)',
          fontFamily: style?.fontFamily || defaultFontFamily,
          fontSize: `${(style?.fontSize || defaultFontSize) * scale}px`,
          fontWeight: style?.bold ? 700 : 400,
          fontStyle: style?.italic ? 'italic' : 'normal',
          textDecoration: [style?.underline ? 'underline' : '', style?.strikethrough ? 'line-through' : '']
            .filter(Boolean)
            .join(' ') || undefined,
          borderRight: getBorderCSS(style?.borders?.right) || (sheet.showGridlines ? `1px solid ${gridlineColor}` : 'none'),
          borderBottom: getBorderCSS(style?.borders?.bottom) || (sheet.showGridlines ? `1px solid ${gridlineColor}` : 'none'),
          borderTop: getBorderCSS(style?.borders?.top),
          borderLeft: getBorderCSS(style?.borders?.left),
          display: 'flex',
          alignItems: vAlign,
          justifyContent: textAlign === 'center' ? 'center' : textAlign === 'right' ? 'flex-end' : 'flex-start',
          paddingLeft: `${(style?.indent || 0) * 10 * scale + 5}px`,
          paddingRight: filterColActive || (validation?.type === 'list' && isActive) ? '20px' : '5px',
          overflow: 'hidden',
          boxSizing: 'border-box',
          zIndex: isEditing ? 30 : isActive ? 4 : mergeInfo ? 2 : 1,
        }}
        className={`select-none ${style?.wrapText ? 'whitespace-normal break-words leading-tight' : 'whitespace-nowrap'}`}
      >
        {/* Conditional Formatting Data Bar */}
        {cond.barPct !== undefined && (
          <div
            style={{
              position: 'absolute',
              left: 2,
              top: 2,
              bottom: 2,
              width: `calc(${cond.barPct}% - 4px)`,
              backgroundColor: cond.barColor,
              opacity: 0.24,
              pointerEvents: 'none',
              borderRadius: 2,
            }}
          />
        )}

        {/* Selection tint overlay */}
        {inSelection && !isActive && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'var(--ss-selection-fill)',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Formula reference dashed outline */}
        {refHighlight && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              border: `1.5px dashed ${refHighlight.color}`,
              backgroundColor: `${refHighlight.color}14`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Comment red corner triangle */}
        {cell?.comment && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: 0,
              height: 0,
              borderTop: '7px solid #dc2626',
              borderLeft: '7px solid transparent',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Inline Editor or Cell Text */}
        {isEditing ? (
          <input
            ref={inlineInputRef}
            value={editingValue}
            onChange={(e) => onEditingValueChange(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter') {
                e.preventDefault();
                onCommitEdit(e.shiftKey ? 'up' : 'down');
              } else if (e.key === 'Tab') {
                e.preventDefault();
                onCommitEdit(e.shiftKey ? 'left' : 'right');
              } else if (e.key === 'Escape') {
                e.preventDefault();
                onCancelEdit();
              }
            }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'var(--ss-input-bg)',
              color: 'var(--ss-cell-text)',
              fontSize: 'inherit',
              fontFamily: editingValue.startsWith('=') ? 'IBM Plex Mono, monospace' : 'inherit',
              padding: '0 4px',
              border: `2px solid var(--ss-primary)`,
              outline: 'none',
              zIndex: 35,
            }}
          />
        ) : (
          <span
            className="relative z-[1] tabular-nums truncate max-w-full"
            style={{
              transform: style?.rotation ? `rotate(${style.rotation}deg)` : undefined,
              color: cell?.hyperlink ? '#1d4ed8' : undefined,
              textDecoration: cell?.hyperlink ? 'underline' : undefined,
              cursor: cell?.hyperlink ? 'pointer' : undefined,
              whiteSpace: style?.wrapText ? 'normal' : 'nowrap',
            }}
            onClick={(e) => {
              if (cell?.hyperlink && (e.ctrlKey || e.metaKey || e.detail === 1 && cell.hyperlink.url)) {
                // Only navigate on explicit Ctrl+Click or link icon
                if (e.ctrlKey || e.metaKey) {
                  window.open(cell.hyperlink.url, '_blank', 'noopener,noreferrer');
                }
              }
            }}
            title={cell?.hyperlink ? `${cell.hyperlink.url} (Ctrl+Click to open)` : undefined}
          >
            {displayStr}
          </span>
        )}

        {/* Filter dropdown button on table headers */}
        {filterColActive && (
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onOpenFilterMenu(c, (e.currentTarget as HTMLElement).getBoundingClientRect());
            }}
            className="absolute right-0.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-sm bg-black/15 hover:bg-black/25 flex items-center justify-center cursor-pointer z-[5]"
            title="Filter column"
          >
            <ChevronDown className="w-3 h-3" />
          </button>
        )}

        {/* Data Validation dropdown trigger */}
        {validation?.type === 'list' && isActive && !isEditing && (
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setValidationDropdown(
                validationDropdown?.row === r && validationDropdown?.col === c
                  ? null
                  : { row: r, col: c, values: validation.values || [] }
              );
            }}
            className="absolute right-0.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-sm border bg-[var(--ss-panel-bg)] flex items-center justify-center cursor-pointer z-[6]"
            style={{ borderColor: 'var(--ss-input-border)' }}
            title="Select from list"
          >
            <ChevronDown className="w-3 h-3" />
          </button>
        )}

        {/* Data Validation popover */}
        {validationDropdown && validationDropdown.row === r && validationDropdown.col === c && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setValidationDropdown(null)} />
            <div
              onMouseDown={(e) => e.stopPropagation()}
              className="fixed z-50 w-44 max-h-48 overflow-y-auto rounded border py-1 text-xs"
              style={{
                left: headerRowW + left - viewport.scrollLeft,
                top: headerColH + top + height - viewport.scrollTop,
                backgroundColor: 'var(--ss-panel-bg)',
                borderColor: 'var(--ss-panel-border)',
                boxShadow: 'var(--ss-shadow)',
              }}
            >
              {validationDropdown.values.map((val) => (
                <button
                  key={val}
                  onClick={() => {
                    onEditingValueChange(val);
                    onStartEdit(r, c, val);
                    setTimeout(() => onCommitEdit('none'), 0);
                    setValidationDropdown(null);
                  }}
                  className="w-full text-left px-2.5 py-1.5 hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                >
                  {val}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  // Selection outline geometry
  const selLeft = colOffsets[primaryRange.startCol];
  const selTop = rowOffsets[primaryRange.startRow];
  const selWidth = colOffsets[primaryRange.endCol + 1] - selLeft;
  const selHeight = rowOffsets[primaryRange.endRow + 1] - selTop;

  // Marching ants clipboard box
  const clipRect = clipboard && clipboard.sheetId === sheet.id
    ? {
        left: colOffsets[clipboard.range.startCol],
        top: rowOffsets[clipboard.range.startRow],
        width: colOffsets[clipboard.range.endCol + 1] - colOffsets[clipboard.range.startCol],
        height: rowOffsets[clipboard.range.endRow + 1] - rowOffsets[clipboard.range.startRow],
      }
    : null;

  // Build visible index arrays
  const bodyRows: number[] = [];
  for (let r = startRow; r <= endRow; r++) bodyRows.push(r);
  const bodyCols: number[] = [];
  for (let c = startCol; c <= endCol; c++) bodyCols.push(c);
  const frozenRowList: number[] = [];
  for (let r = 0; r < freezeRows; r++) frozenRowList.push(r);
  const frozenColList: number[] = [];
  for (let c = 0; c < freezeCols; c++) frozenColList.push(c);

  // Active center point for Trace Precedents / Dependents arrows
  const activeCenterX = colOffsets[selection.activeCol] + (colOffsets[selection.activeCol + 1] - colOffsets[selection.activeCol]) / 2;
  const activeCenterY = rowOffsets[selection.activeRow] + (rowOffsets[selection.activeRow + 1] - rowOffsets[selection.activeRow]) / 2;

  return (
    <div className="flex-1 min-h-0 min-w-0 relative flex flex-col overflow-hidden" style={{ backgroundColor: viewMode === 'pageLayout' ? (darkMode ? '#0d1310' : '#dce3df') : 'var(--ss-grid-bg)' }}>
      {/* Main scroll container */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 min-w-0 relative overflow-auto ss-scroll"
        style={{
          backgroundColor: sheet.pageSetup.backgroundColor || (viewMode === 'pageLayout' ? (darkMode ? '#0d1310' : '#dce3df') : 'var(--ss-grid-bg)'),
        }}
      >
        {/* Inner virtual canvas */}
        <div
          style={{
            position: 'relative',
            width: headerRowW + totalWidth + 120,
            height: headerColH + totalHeight + 120,
          }}
        >
          {/* Optional Page Layout header */}
          {viewMode === 'pageLayout' && (
            <div
              className="pointer-events-none flex items-center justify-between px-4 text-[11px] font-medium border-b border-dashed"
              style={{
                position: 'sticky',
                top: 0,
                left: headerRowW,
                width: Math.min(920, viewport.width - headerRowW),
                height: 22,
                backgroundColor: darkMode ? '#18211d' : '#f7faf8',
                borderColor: 'var(--ss-header-border)',
                color: 'var(--ss-header-text)',
                zIndex: 28,
              }}
            >
              <span>{sheet.pageSetup.headerText}</span>
              <span>Page Layout View · {sheet.pageSetup.paperSize} ({sheet.pageSetup.orientation})</span>
            </div>
          )}

          {/* MAIN SCROLLABLE CELLS */}
          <div style={{ position: 'absolute', left: headerRowW, top: headerColH, width: totalWidth, height: totalHeight }}>
            {bodyRows.map((r) => bodyCols.map((c) => renderCell(r, c)))}

            {/* Page Break Preview dashed dividers */}
            {viewMode === 'pageBreak' && (
              <>
                {Array.from({ length: Math.min(20, Math.ceil(totalHeight / (820 * scale))) }, (_, i) => (
                  <div
                    key={`pbr_${i}`}
                    className="pointer-events-none border-t-2 border-dashed border-blue-500/75"
                    style={{ position: 'absolute', left: 0, right: 0, top: (i + 1) * 820 * scale, zIndex: 15 }}
                  >
                    <span className="inline-block bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-br">
                      Page {i + 2}
                    </span>
                  </div>
                ))}
                {Array.from({ length: Math.min(10, Math.ceil(totalWidth / (1020 * scale))) }, (_, i) => (
                  <div
                    key={`pbc_${i}`}
                    className="pointer-events-none border-l-2 border-dashed border-blue-500/75"
                    style={{ position: 'absolute', top: 0, bottom: 0, left: (i + 1) * 1020 * scale, zIndex: 15 }}
                  />
                ))}
              </>
            )}

            {/* Primary Selection Border + Auto-Fill Handle + Drag Move Border */}
            <div
              style={{
                position: 'absolute',
                left: selLeft,
                top: selTop,
                width: selWidth,
                height: selHeight,
                border: `2px solid var(--ss-selection-border)`,
                pointerEvents: 'none',
                zIndex: 18,
                boxSizing: 'border-box',
              }}
            >
              {/* Drag edge for moving cells */}
              <div
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setDragMoveTarget({ row: primaryRange.startRow, col: primaryRange.startCol });
                }}
                style={{
                  position: 'absolute',
                  top: -3,
                  left: 4,
                  right: 10,
                  height: 6,
                  cursor: 'grab',
                  pointerEvents: 'auto',
                }}
                title="Drag to move selection"
              />
              {/* Auto-Fill handle square */}
              <div
                onMouseDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setFillTarget(primaryRange);
                }}
                style={{
                  position: 'absolute',
                  right: -4,
                  bottom: -4,
                  width: 8,
                  height: 8,
                  backgroundColor: 'var(--ss-selection-border)',
                  border: '1px solid #ffffff',
                  cursor: 'crosshair',
                  pointerEvents: 'auto',
                }}
                title="Drag to auto-fill"
              />
            </div>

            {/* Auto-fill preview dashed box */}
            {fillTarget && (
              <div
                style={{
                  position: 'absolute',
                  left: colOffsets[fillTarget.startCol],
                  top: rowOffsets[fillTarget.startRow],
                  width: colOffsets[fillTarget.endCol + 1] - colOffsets[fillTarget.startCol],
                  height: rowOffsets[fillTarget.endRow + 1] - rowOffsets[fillTarget.startRow],
                  border: `2px dashed var(--ss-selection-border)`,
                  backgroundColor: 'var(--ss-selection-fill)',
                  pointerEvents: 'none',
                  zIndex: 19,
                }}
              />
            )}

            {/* Drag move destination preview */}
            {dragMoveTarget && (
              <div
                style={{
                  position: 'absolute',
                  left: colOffsets[dragMoveTarget.col],
                  top: rowOffsets[dragMoveTarget.row],
                  width: selWidth,
                  height: selHeight,
                  border: `2px dotted var(--ss-primary)`,
                  pointerEvents: 'none',
                  zIndex: 20,
                }}
              />
            )}

            {/* Clipboard marching ants */}
            {clipRect && (
              <div
                className="ss-marching-ants pointer-events-none"
                style={{
                  position: 'absolute',
                  left: clipRect.left,
                  top: clipRect.top,
                  width: clipRect.width,
                  height: clipRect.height,
                  zIndex: 17,
                }}
              />
            )}

            {/* Trace Precedents / Dependents SVG Overlay */}
            {(tracePrecedents.length > 0 || traceDependents.length > 0) && (
              <svg
                className="pointer-events-none"
                style={{ position: 'absolute', left: 0, top: 0, width: totalWidth, height: totalHeight, zIndex: 21 }}
              >
                <defs>
                  <marker id="arrowBlue" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                    <polygon points="0 0, 7 3.5, 0 7" fill="#1d70b8" />
                  </marker>
                  <marker id="arrowGreen" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                    <polygon points="0 0, 7 3.5, 0 7" fill="#15803d" />
                  </marker>
                </defs>
                {tracePrecedents.map((p, i) => {
                  const x1 = colOffsets[p.startCol] + 18;
                  const y1 = rowOffsets[p.startRow] + 10;
                  return (
                    <g key={`pre_${i}`}>
                      <rect
                        x={colOffsets[p.startCol]}
                        y={rowOffsets[p.startRow]}
                        width={colOffsets[p.endCol + 1] - colOffsets[p.startCol]}
                        height={rowOffsets[p.endRow + 1] - rowOffsets[p.startRow]}
                        fill="rgba(29, 112, 184, 0.08)"
                        stroke="#1d70b8"
                        strokeWidth={1.5}
                      />
                      <line
                        x1={x1}
                        y1={y1}
                        x2={activeCenterX}
                        y2={activeCenterY}
                        stroke="#1d70b8"
                        strokeWidth={1.6}
                        markerEnd="url(#arrowBlue)"
                      />
                    </g>
                  );
                })}
                {traceDependents.map((d, i) => {
                  const x2 = colOffsets[d.col] + (colOffsets[d.col + 1] - colOffsets[d.col]) / 2;
                  const y2 = rowOffsets[d.row] + (rowOffsets[d.row + 1] - rowOffsets[d.row]) / 2;
                  return (
                    <line
                      key={`dep_${i}`}
                      x1={activeCenterX}
                      y1={activeCenterY}
                      x2={x2}
                      y2={y2}
                      stroke="#15803d"
                      strokeWidth={1.6}
                      strokeDasharray="4 2"
                      markerEnd="url(#arrowGreen)"
                    />
                  );
                })}
              </svg>
            )}
          </div>

          {/* Floating Objects Layer (Charts, Shapes, Text Boxes, Icons, Images) */}
          <FloatingObjectsLayer
            sheet={sheet}
            allSheets={allSheets}
            getCellValue={getCellValue}
            selectedObjectId={selectedObjectId}
            zoomScale={scale}
            darkMode={darkMode}
            onSelectObject={onSelectObject}
            onUpdateObject={onUpdateObject}
            onDeleteObject={onDeleteObject}
            onEditChart={onEditChart}
            originOffsetX={headerRowW}
            originOffsetY={headerColH}
          />

          {/* FROZEN TOP ROWS QUADRANT */}
          {freezeRows > 0 && (
            <div
              style={{
                position: 'absolute',
                top: viewport.scrollTop + headerColH,
                left: headerRowW,
                height: freezeHeight,
                width: totalWidth,
                backgroundColor: 'var(--ss-grid-bg)',
                borderBottom: '2px solid var(--ss-primary)',
                zIndex: 23,
                boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
              }}
            >
              {frozenRowList.map((r) => bodyCols.map((c) => renderCell(r, c)))}
            </div>
          )}

          {/* FROZEN LEFT COLS QUADRANT */}
          {freezeCols > 0 && (
            <div
              style={{
                position: 'absolute',
                left: viewport.scrollLeft + headerRowW,
                top: headerColH,
                width: freezeWidth,
                height: totalHeight,
                backgroundColor: 'var(--ss-grid-bg)',
                borderRight: '2px solid var(--ss-primary)',
                zIndex: 23,
                boxShadow: '2px 0 6px rgba(0,0,0,0.06)',
              }}
            >
              {bodyRows.map((r) => frozenColList.map((c) => renderCell(r, c)))}
            </div>
          )}

          {/* FROZEN TOP-LEFT INTERSECTION */}
          {freezeRows > 0 && freezeCols > 0 && (
            <div
              style={{
                position: 'absolute',
                top: viewport.scrollTop + headerColH,
                left: viewport.scrollLeft + headerRowW,
                width: freezeWidth,
                height: freezeHeight,
                backgroundColor: 'var(--ss-grid-bg)',
                borderRight: '2px solid var(--ss-primary)',
                borderBottom: '2px solid var(--ss-primary)',
                zIndex: 25,
              }}
            >
              {frozenRowList.map((r) => frozenColList.map((c) => renderCell(r, c)))}
            </div>
          )}

          {/* SYNCHRONIZED COLUMN HEADERS */}
          {sheet.showHeadings && (
            <div
              style={{
                position: 'absolute',
                top: viewport.scrollTop,
                left: 0,
                height: headerColH,
                width: headerRowW + totalWidth,
                zIndex: 28,
                backgroundColor: 'var(--ss-header-bg)',
                borderBottom: '1px solid var(--ss-header-border)',
              }}
            >
              {bodyCols.map((c) => {
                if (hiddenColSet.has(c)) return null;
                const w = colOffsets[c + 1] - colOffsets[c];
                const isColActive = c >= primaryRange.startCol && c <= primaryRange.endCol;
                return (
                  <div
                    key={`ch_${c}`}
                    onClick={(e) => {
                      if (e.shiftKey) {
                        onSelectionChange({
                          ...selection,
                          ranges: [{ startRow: 0, startCol: selection.activeCol, endRow: 999, endCol: c }],
                        });
                      } else {
                        onSelectionChange({
                          activeRow: 0,
                          activeCol: c,
                          ranges: [{ startRow: 0, startCol: c, endRow: 999, endCol: c }],
                        });
                      }
                    }}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: headerRowW + colOffsets[c],
                      width: w,
                      height: headerColH,
                      backgroundColor: isColActive ? 'var(--ss-header-active-bg)' : 'var(--ss-header-bg)',
                      color: isColActive ? 'var(--ss-header-active-text)' : 'var(--ss-header-text)',
                      borderRight: '1px solid var(--ss-header-border)',
                      borderBottom: isColActive ? '2px solid var(--ss-primary)' : undefined,
                      fontSize: `${11 * scale}px`,
                    }}
                    className="flex items-center justify-center font-semibold cursor-pointer hover:bg-[var(--ss-header-hover)] select-none box-border"
                  >
                    {colToLetter(c)}
                    <div
                      onMouseDown={(e) => startColResize(e, c)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        onResizeCol(c, 130);
                      }}
                      className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-[var(--ss-primary)]"
                    />
                  </div>
                );
              })}

              {/* Frozen Column Headers */}
              {frozenColList.map((c) => {
                if (hiddenColSet.has(c)) return null;
                const w = colOffsets[c + 1] - colOffsets[c];
                const isColActive = c >= primaryRange.startCol && c <= primaryRange.endCol;
                return (
                  <div
                    key={`ch_frz_${c}`}
                    onClick={() =>
                      onSelectionChange({
                        activeRow: 0,
                        activeCol: c,
                        ranges: [{ startRow: 0, startCol: c, endRow: 999, endCol: c }],
                      })
                    }
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: viewport.scrollLeft + headerRowW + colOffsets[c],
                      width: w,
                      height: headerColH,
                      backgroundColor: isColActive ? 'var(--ss-header-active-bg)' : 'var(--ss-header-bg)',
                      color: isColActive ? 'var(--ss-header-active-text)' : 'var(--ss-header-text)',
                      borderRight: '1px solid var(--ss-header-border)',
                      borderBottom: isColActive ? '2px solid var(--ss-primary)' : undefined,
                      zIndex: 29,
                      fontSize: `${11 * scale}px`,
                    }}
                    className="flex items-center justify-center font-semibold cursor-pointer hover:bg-[var(--ss-header-hover)] select-none box-border"
                  >
                    {colToLetter(c)}
                    <div
                      onMouseDown={(e) => startColResize(e, c)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        onResizeCol(c, 130);
                      }}
                      className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-[var(--ss-primary)]"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* SYNCHRONIZED ROW HEADERS */}
          {sheet.showHeadings && (
            <div
              style={{
                position: 'absolute',
                left: viewport.scrollLeft,
                top: headerColH,
                width: headerRowW,
                height: totalHeight,
                zIndex: 27,
                backgroundColor: 'var(--ss-header-bg)',
                borderRight: '1px solid var(--ss-header-border)',
              }}
            >
              {bodyRows.map((r) => {
                if (hiddenRowSet.has(r) || filteredOutRows.has(r)) return null;
                const h = rowOffsets[r + 1] - rowOffsets[r];
                const isRowActive = r >= primaryRange.startRow && r <= primaryRange.endRow;
                return (
                  <div
                    key={`rh_${r}`}
                    onClick={() =>
                      onSelectionChange({
                        activeRow: r,
                        activeCol: 0,
                        ranges: [{ startRow: r, startCol: 0, endRow: r, endCol: sheet.totalCols - 1 }],
                      })
                    }
                    style={{
                      position: 'absolute',
                      top: rowOffsets[r],
                      left: 0,
                      width: headerRowW,
                      height: h,
                      backgroundColor: isRowActive ? 'var(--ss-header-active-bg)' : 'var(--ss-header-bg)',
                      color: isRowActive ? 'var(--ss-header-active-text)' : 'var(--ss-header-text)',
                      borderBottom: '1px solid var(--ss-header-border)',
                      borderRight: isRowActive ? '2px solid var(--ss-primary)' : undefined,
                      fontSize: `${11 * scale}px`,
                    }}
                    className="flex items-center justify-center font-medium tabular-nums cursor-pointer hover:bg-[var(--ss-header-hover)] select-none box-border"
                  >
                    {r + 1}
                    <div
                      onMouseDown={(e) => startRowResize(e, r)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        onResizeRow(r, DEFAULT_ROW_HEIGHT);
                      }}
                      className="absolute left-0 right-0 bottom-0 h-1.5 cursor-row-resize hover:bg-[var(--ss-primary)]"
                    />
                  </div>
                );
              })}

              {/* Frozen Row Headers */}
              {frozenRowList.map((r) => {
                if (hiddenRowSet.has(r) || filteredOutRows.has(r)) return null;
                const h = rowOffsets[r + 1] - rowOffsets[r];
                const isRowActive = r >= primaryRange.startRow && r <= primaryRange.endRow;
                return (
                  <div
                    key={`rh_frz_${r}`}
                    onClick={() =>
                      onSelectionChange({
                        activeRow: r,
                        activeCol: 0,
                        ranges: [{ startRow: r, startCol: 0, endRow: r, endCol: sheet.totalCols - 1 }],
                      })
                    }
                    style={{
                      position: 'absolute',
                      top: viewport.scrollTop + rowOffsets[r],
                      left: 0,
                      width: headerRowW,
                      height: h,
                      backgroundColor: isRowActive ? 'var(--ss-header-active-bg)' : 'var(--ss-header-bg)',
                      color: isRowActive ? 'var(--ss-header-active-text)' : 'var(--ss-header-text)',
                      borderBottom: '1px solid var(--ss-header-border)',
                      borderRight: isRowActive ? '2px solid var(--ss-primary)' : undefined,
                      zIndex: 29,
                      fontSize: `${11 * scale}px`,
                    }}
                    className="flex items-center justify-center font-medium tabular-nums cursor-pointer hover:bg-[var(--ss-header-hover)] select-none box-border"
                  >
                    {r + 1}
                    <div
                      onMouseDown={(e) => startRowResize(e, r)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        onResizeRow(r, DEFAULT_ROW_HEIGHT);
                      }}
                      className="absolute left-0 right-0 bottom-0 h-1.5 cursor-row-resize hover:bg-[var(--ss-primary)]"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* PINNED TOP-LEFT SELECT-ALL CORNER */}
          {sheet.showHeadings && (
            <button
              onClick={() =>
                onSelectionChange({
                  activeRow: 0,
                  activeCol: 0,
                  ranges: [{ startRow: 0, startCol: 0, endRow: 99, endCol: 25 }],
                })
              }
              style={{
                position: 'absolute',
                top: viewport.scrollTop,
                left: viewport.scrollLeft,
                width: headerRowW,
                height: headerColH,
                backgroundColor: 'var(--ss-header-bg)',
                borderRight: '1px solid var(--ss-header-border)',
                borderBottom: '1px solid var(--ss-header-border)',
                zIndex: 32,
              }}
              className="flex items-end justify-end p-1 cursor-pointer hover:bg-[var(--ss-header-hover)] box-border"
              title="Select All"
            >
              <span
                className="w-0 h-0 border-b-[7px] border-l-[7px] border-l-transparent opacity-50"
                style={{ borderBottomColor: 'var(--ss-header-text)' }}
              />
            </button>
          )}
        </div>
      </div>

      {/* Optional Split Window bottom mirror pane */}
      {splitWindow && (
        <div
          className="h-44 border-t-2 shrink-0 overflow-auto ss-scroll"
          style={{
            borderColor: 'var(--ss-primary)',
            backgroundColor: 'var(--ss-grid-bg)',
          }}
        >
          <div className="px-3 py-1 text-[11px] font-semibold border-b" style={{ borderColor: 'var(--ss-header-border)', backgroundColor: 'var(--ss-header-bg)' }}>
            Split Window Mirror — {sheet.name} (Rows 1–20)
          </div>
          <table className="w-full text-xs border-collapse tabular-nums">
            <tbody>
              {Array.from({ length: 12 }, (_, r) => (
                <tr key={r}>
                  <td className="w-10 text-center border font-medium opacity-70" style={{ borderColor: 'var(--ss-grid-line)', backgroundColor: 'var(--ss-header-bg)' }}>
                    {r + 1}
                  </td>
                  {Array.from({ length: 8 }, (_, c) => {
                    const cell = sheet.cells[cellKey(r, c)];
                    const val = cell?.raw?.startsWith('=') ? getCellValue(sheet.id, r, c) : cell?.raw ?? '';
                    return (
                      <td
                        key={c}
                        onClick={() =>
                          onSelectionChange({
                            activeRow: r,
                            activeCol: c,
                            ranges: [{ startRow: r, startCol: c, endRow: r, endCol: c }],
                          })
                        }
                        className="px-2 py-0.5 border truncate max-w-[140px] cursor-pointer hover:bg-[var(--ss-primary-soft)]"
                        style={{ borderColor: 'var(--ss-grid-line)' }}
                      >
                        {formatCellValue(val, cell?.style, defaultCurrency)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Hover comment tooltip */}
      {hoverComment?.cell.comment && (
        <div
          className="fixed z-50 max-w-xs p-2.5 rounded border text-xs pointer-events-none"
          style={{
            left: Math.min(hoverComment.x, window.innerWidth - 260),
            top: Math.min(hoverComment.y, window.innerHeight - 120),
            backgroundColor: '#fef9c3',
            borderColor: '#eab308',
            color: '#422006',
            boxShadow: '0 6px 18px rgba(0,0,0,0.16)',
          }}
        >
          <div className="font-bold text-[11px] mb-0.5">{hoverComment.cell.comment.author}</div>
          <div className="whitespace-pre-wrap">{hoverComment.cell.comment.text}</div>
        </div>
      )}

      {/* Right-click context menu */}
      {ctxMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setCtxMenu(null)} />
          <div
            className="fixed z-50 w-52 rounded-md border py-1 text-xs"
            style={{
              left: Math.min(ctxMenu.x, window.innerWidth - 215),
              top: Math.min(ctxMenu.y, window.innerHeight - 310),
              backgroundColor: 'var(--ss-panel-bg)',
              borderColor: 'var(--ss-panel-border)',
              color: 'var(--ss-panel-text)',
              boxShadow: 'var(--ss-shadow)',
            }}
          >
            {[
              { id: 'cut', label: 'Cut', icon: Scissors, shortcut: 'Ctrl+X' },
              { id: 'copy', label: 'Copy', icon: Copy, shortcut: 'Ctrl+C' },
              { id: 'paste', label: 'Paste', icon: ClipboardPaste, shortcut: 'Ctrl+V' },
              { id: 'divider1' },
              { id: 'insertRow', label: 'Insert Row Above', icon: Plus },
              { id: 'insertCol', label: 'Insert Column Left', icon: Plus },
              { id: 'deleteRow', label: 'Delete Row', icon: Trash2 },
              { id: 'deleteCol', label: 'Delete Column', icon: Trash2 },
              { id: 'hideRow', label: 'Hide Row', icon: EyeOff },
              { id: 'divider2' },
              { id: 'sortAsc', label: 'Sort A to Z', icon: ArrowUpAZ },
              { id: 'sortDesc', label: 'Sort Z to A', icon: ArrowDownZA },
              { id: 'comment', label: 'Add / Edit Comment', icon: MessageSquare },
              { id: 'hyperlink', label: 'Insert Hyperlink', icon: Link2 },
              { id: 'clear', label: 'Clear Contents', icon: Trash2 },
            ].map((item) =>
              item.id.startsWith('divider') ? (
                <div key={item.id} className="my-1 border-t" style={{ borderColor: 'var(--ss-panel-border)' }} />
              ) : (
                <button
                  key={item.id}
                  onClick={() => {
                    onContextAction(item.id, ctxMenu.row, ctxMenu.col);
                    setCtxMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {item.icon && <item.icon className="w-3.5 h-3.5 opacity-75" />}
                    {item.label}
                  </span>
                  {item.shortcut && <span className="text-[10px] opacity-50">{item.shortcut}</span>}
                </button>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
};
