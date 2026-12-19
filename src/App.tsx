import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  BorderLineStyle,
  CellData,
  CellRange,
  CellStyle,
  ChartObject,
  ChartType,
  ClipboardState,
  FloatingObject,
  NamedRange,
  RibbonTab,
  SelectionState,
  SheetData,
  SmartTheme,
  ThemeMode,
  ViewMode,
  WorkbookData,
} from './types/spreadsheet';
import {
  cellKey,
  colToLetter,
  DEFAULT_COL_WIDTH,
  DEFAULT_ROW_HEIGHT,
  formatCellRef,
  formatRangeRef,
  normalizeRange,
  parseCellKey,
  parseCellRef,
  parseRangeRef,
  sha256Hex,
  shiftFormulaRefs,
  uid,
} from './utils/cellRef';
import { createBlankSheet, createStarterWorkbook, createTemplateWorkbook } from './utils/sampleData';
import { buildWorkbookFromTemplate } from './utils/templates';
import {
  DEFAULT_SETTINGS,
  deleteCustomThemeFromDB,
  deleteWorkbookFromDB,
  getWorkbookFromDB,
  listCustomThemesFromDB,
  listWorkbooksFromDB,
  loadSettingsFromDB,
  saveCustomThemeToDB,
  saveSettingsToDB,
  saveWorkbookToDB,
} from './storage/workbookDB';
import {
  applyThemeToDocument,
  BUILT_IN_THEMES,
  resolveIsDark,
} from './utils/themes';
import { usePWAInstall } from './hooks/usePWAInstall';
import { ThemeStudio } from './components/ThemeStudio';
import { InstallGuideModal, OfflineIndicator } from './components/PWAInstall';
import { formulaEngine } from './engine/formulaEngine';
import {
  exportSheetCSV,
  exportSheetPDF,
  exportWorkbookJSON,
  exportWorkbookXLSX,
  importFileToWorkbook,
} from './utils/fileIO';
import { TitleBar } from './components/TitleBar';
import { Ribbon } from './components/Ribbon';
import { FormulaBar } from './components/FormulaBar';
import { SmartGrid } from './components/SmartGrid';
import { SheetTabs } from './components/SheetTabs';
import { SelectionStats, StatusBar } from './components/StatusBar';
import { FileBackstage } from './components/FileBackstage';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  AccessibilityModal,
  ChartEditorModal,
  CommentModal,
  ConditionalFormattingModal,
  CustomSortModal,
  DataValidationModal,
  ErrorCheckModal,
  FindReplaceModal,
  FormatCellsModal,
  HelpModal,
  HyperlinkModal,
  InsertFunctionModal,
  NameManagerModal,
  PageSetupModal,
  PivotTableModal,
  PrintPreviewModal,
  ProtectSheetModal,
  SettingsModal,
  SizeModal,
  TextToColumnsModal,
} from './components/Modals';

type ActiveModal =
  | null
  | { type: 'settings' }
  | { type: 'find' | 'replace' }
  | { type: 'insertFunction'; category?: string }
  | { type: 'nameManager' }
  | { type: 'conditional' }
  | { type: 'validation' }
  | { type: 'customSort' }
  | { type: 'textToColumns' }
  | { type: 'pivot' }
  | { type: 'formatCells' }
  | { type: 'size' }
  | { type: 'chartEditor'; chart: ChartObject }
  | { type: 'pageSetup' }
  | { type: 'protectSheet' }
  | { type: 'comment'; isNote?: boolean }
  | { type: 'hyperlink' }
  | { type: 'errorCheck' }
  | { type: 'accessibility' }
  | { type: 'printPreview' }
  | { type: 'help'; tab?: 'guide' | 'shortcuts' | 'about' };

const COMMON_TYPOS: Record<string, string> = {
  teh: 'the',
  recieve: 'receive',
  occured: 'occurred',
  seperate: 'separate',
  definately: 'definitely',
  goverment: 'government',
  acheive: 'achieve',
  enviroment: 'environment',
  calender: 'calendar',
  succesful: 'successful',
};

function cloneWorkbook(wb: WorkbookData): WorkbookData {
  return JSON.parse(JSON.stringify(wb));
}

export default function App() {
  const [workbook, setWorkbook] = useState<WorkbookData>(() => {
    const starter = createStarterWorkbook();
    formulaEngine.syncWorkbook(starter);
    return starter;
  });
  const [calcRevision, setCalcRevision] = useState(0);
  const [recentWorkbooks, setRecentWorkbooks] = useState<WorkbookData[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [customThemes, setCustomThemes] = useState<SmartTheme[]>([]);
  const [activeTheme, setActiveTheme] = useState<SmartTheme>(BUILT_IN_THEMES[0]);
  const [themeStudioOpen, setThemeStudioOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<'welcome' | 'editor'>('welcome');
  const pwa = usePWAInstall();

  const [activeTab, setActiveTab] = useState<RibbonTab>('Home');
  const [viewMode, setViewMode] = useState<ViewMode>('normal');
  const [zoom, setZoom] = useState(100);
  const [showFormulas, setShowFormulas] = useState(false);
  const [splitWindow, setSplitWindow] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  const [selection, setSelection] = useState<SelectionState>({
    activeRow: 4,
    activeCol: 5,
    ranges: [{ startRow: 4, startCol: 5, endRow: 4, endCol: 5 }],
  });
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [clipboard, setClipboard] = useState<ClipboardState | null>(null);
  const [formatPainterStyle, setFormatPainterStyle] = useState<CellStyle | null>(null);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [tracePrecedents, setTracePrecedents] = useState<CellRange[]>([]);
  const [traceDependents, setTraceDependents] = useState<{ row: number; col: number }[]>([]);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [filterPopover, setFilterPopover] = useState<{ col: number; rect: DOMRect } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [undoStack, setUndoStack] = useState<WorkbookData[]>([]);
  const [redoStack, setRedoStack] = useState<WorkbookData[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Load saved workbooks, settings, and custom themes from IndexedDB on startup
  useEffect(() => {
    let mounted = true;
    (async () => {
      const savedSettings = await loadSettingsFromDB();
      const savedThemes = await listCustomThemesFromDB();
      const list = await listWorkbooksFromDB();
      if (!mounted) return;
      setSettings(savedSettings);
      setCustomThemes(savedThemes);

      const allThemes = [...BUILT_IN_THEMES, ...savedThemes];
      const legacyMap: Record<string, string> = {
        green: 'excel-green',
        blue: 'ocean-blue',
        purple: 'purple-pro',
        dark: 'midnight-dark',
      };
      const desiredId = savedSettings.activeThemeId || legacyMap[savedSettings.theme] || 'excel-green';
      const foundTheme = allThemes.find((t) => t.id === desiredId) || BUILT_IN_THEMES[0];
      setActiveTheme(foundTheme);
      applyThemeToDocument(foundTheme);

      if (list.length > 0) {
        const lastId = localStorage.getItem('ss_active_wb_id');
        const target = list.find((w) => w.id === lastId) || list[0];
        formulaEngine.syncWorkbook(target);
        setWorkbook(target);
        setRecentWorkbooks(list);
        setCalcRevision((r) => r + 1);
      } else {
        const starter = createStarterWorkbook();
        await saveWorkbookToDB(starter);
        localStorage.setItem('ss_active_wb_id', starter.id);
        formulaEngine.syncWorkbook(starter);
        setWorkbook(starter);
        setRecentWorkbooks([starter]);
        setCalcRevision((r) => r + 1);
      }

      // Support PWA shortcut actions (?action=new / ?action=themes)
      const params = new URLSearchParams(window.location.search);
      const action = params.get('action');
      if (action === 'new') {
        const blank = buildWorkbookFromTemplate('blank');
        await saveWorkbookToDB(blank);
        localStorage.setItem('ss_active_wb_id', blank.id);
        formulaEngine.syncWorkbook(blank);
        setWorkbook(blank);
        setRecentWorkbooks((prev) => [blank, ...prev]);
        setScreen('editor');
        window.history.replaceState({}, '', window.location.pathname);
      } else if (action === 'themes') {
        setThemeStudioOpen(true);
        window.history.replaceState({}, '', window.location.pathname);
      }

      setHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Apply activeTheme live & react to OS color scheme changes when colorMode === 'system'
  useEffect(() => {
    applyThemeToDocument(activeTheme);
    if (activeTheme.customization.colorMode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSchemeChange = () => applyThemeToDocument(activeTheme);
    mq.addEventListener?.('change', onSchemeChange);
    return () => mq.removeEventListener?.('change', onSchemeChange);
  }, [activeTheme]);

  const handleApplyTheme = useCallback((theme: SmartTheme) => {
    setActiveTheme(theme);
    applyThemeToDocument(theme);
    const isDark = resolveIsDark(theme);
    setSettings((prev) => {
      const next: AppSettings = {
        ...prev,
        activeThemeId: theme.id,
        theme: isDark ? 'dark' : theme.id === 'ocean-blue' ? 'blue' : theme.id === 'purple-pro' ? 'purple' : theme.id === 'excel-green' ? 'green' : 'custom',
        customPrimary: theme.colors.primary,
        customRibbonBg: theme.colors.ribbon,
        fontFamily: theme.customization.fontFamily,
        fontSize: theme.customization.fontSize,
        gridlineColor: theme.colors.gridlineColor,
      };
      saveSettingsToDB(next);
      return next;
    });
  }, []);

  const handleSaveCustomTheme = useCallback(async (theme: SmartTheme) => {
    await saveCustomThemeToDB(theme);
    setCustomThemes(await listCustomThemesFromDB());
  }, []);

  const handleDeleteCustomTheme = useCallback(async (id: string) => {
    await deleteCustomThemeFromDB(id);
    const remaining = await listCustomThemesFromDB();
    setCustomThemes(remaining);
    if (activeTheme.id === id) {
      handleApplyTheme(BUILT_IN_THEMES[0]);
    }
  }, [activeTheme.id, handleApplyTheme]);

  const syncSettingsThemeToStudio = useCallback((next: AppSettings) => {
    setSettings(next);
    saveSettingsToDB(next);
    const map: Record<string, string> = {
      green: 'excel-green',
      blue: 'ocean-blue',
      purple: 'purple-pro',
      dark: 'midnight-dark',
    };
    const presetId = map[next.theme];
    if (presetId) {
      const found = BUILT_IN_THEMES.find((t) => t.id === presetId);
      if (found) {
        const updated: SmartTheme = {
          ...found,
          colors: { ...found.colors, gridlineColor: next.gridlineColor || found.colors.gridlineColor },
          customization: {
            ...found.customization,
            fontFamily: next.fontFamily,
            fontSize: next.fontSize,
          },
        };
        setActiveTheme(updated);
        applyThemeToDocument(updated);
        saveSettingsToDB({ ...next, activeThemeId: presetId });
      }
    } else if (next.theme === 'custom') {
      const updated: SmartTheme = {
        ...activeTheme,
        id: activeTheme.builtIn ? 'custom-quick' : activeTheme.id,
        name: activeTheme.builtIn ? 'Custom Theme' : activeTheme.name,
        colors: {
          ...activeTheme.colors,
          primary: next.customPrimary,
          secondary: next.customPrimary,
          toolbar: next.customPrimary,
          buttonBg: next.customPrimary,
          ribbon: next.customRibbonBg,
          gridlineColor: next.gridlineColor,
        },
        customization: {
          ...activeTheme.customization,
          fontFamily: next.fontFamily,
          fontSize: next.fontSize,
        },
      };
      setActiveTheme(updated);
      applyThemeToDocument(updated);
    }
  }, [activeTheme]);

  // Debounced AutoSave to IndexedDB (only while actively editing)
  useEffect(() => {
    if (!hydrated || !settings.autoSave || screen !== 'editor') return;
    setSaveStatus('saving');
    const timer = window.setTimeout(async () => {
      try {
        await saveWorkbookToDB(workbook);
        localStorage.setItem('ss_active_wb_id', workbook.id);
        const list = await listWorkbooksFromDB();
        setRecentWorkbooks(list);
        setSaveStatus('saved');
      } catch {
        setSaveStatus('unsaved');
      }
    }, Math.max(800, settings.autoSaveIntervalSec * 500));
    return () => window.clearTimeout(timer);
  }, [workbook, hydrated, settings.autoSave, settings.autoSaveIntervalSec]);

  // Keep formulaEngine synced when workbook updates
  const recalcWorkbook = useCallback((wb: WorkbookData) => {
    formulaEngine.syncWorkbook(wb);
    setCalcRevision((r) => r + 1);
  }, []);

  const activeSheet = useMemo(() => {
    return workbook.sheets.find((s) => s.id === workbook.activeSheetId) || workbook.sheets[0];
  }, [workbook]);

  const primaryRange = useMemo(
    () =>
      normalizeRange(
        selection.ranges[selection.ranges.length - 1] || {
          startRow: selection.activeRow,
          startCol: selection.activeCol,
          endRow: selection.activeRow,
          endCol: selection.activeCol,
        }
      ),
    [selection]
  );

  // Mutate workbook with Undo snapshot support
  const updateWorkbook = useCallback(
    (updater: (draft: WorkbookData) => void, recordUndo = true, skipRecalc = false) => {
      setWorkbook((prev) => {
        if (recordUndo) {
          setUndoStack((u) => [...u.slice(-39), cloneWorkbook(prev)]);
          setRedoStack([]);
        }
        const next = cloneWorkbook(prev);
        updater(next);
        next.updatedAt = Date.now();
        if (!skipRecalc && next.calcMode === 'auto') {
          formulaEngine.syncWorkbook(next);
          setCalcRevision((r) => r + 1);
        }
        return next;
      });
      setSaveStatus('unsaved');
    },
    []
  );

  const updateActiveSheet = useCallback(
    (updater: (sheet: SheetData) => void, recordUndo = true, skipRecalc = false) => {
      updateWorkbook(
        (wb) => {
          const sh = wb.sheets.find((s) => s.id === wb.activeSheetId);
          if (sh) updater(sh);
        },
        recordUndo,
        skipRecalc
      );
    },
    [updateWorkbook]
  );

  const checkProtected = useCallback((): boolean => {
    if (activeSheet.protected) {
      showToast('This sheet is protected. Unlock it from the Review tab.');
      return true;
    }
    return false;
  }, [activeSheet.protected, showToast]);

  const getCellValue = useCallback(
    (sheetId: string, row: number, col: number): unknown => {
      // depend on calcRevision to invalidate memoized consumers cleanly
      void calcRevision;
      return formulaEngine.getCellValue(sheetId, row, col);
    },
    [calcRevision]
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, cloneWorkbook(workbook)]);
    formulaEngine.syncWorkbook(prev);
    setWorkbook(prev);
    setCalcRevision((c) => c + 1);
    showToast('Undid last action');
  }, [undoStack, workbook, showToast]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, cloneWorkbook(workbook)]);
    formulaEngine.syncWorkbook(next);
    setWorkbook(next);
    setCalcRevision((c) => c + 1);
    showToast('Redid action');
  }, [redoStack, workbook, showToast]);

  const handleSaveManual = useCallback(async () => {
    await saveWorkbookToDB(workbook);
    localStorage.setItem('ss_active_wb_id', workbook.id);
    setRecentWorkbooks(await listWorkbooksFromDB());
    setSaveStatus('saved');
    showToast('Workbook saved locally');
  }, [workbook, showToast]);

  // Selection Stats for Status Bar
  const selectionStats: SelectionStats = useMemo(() => {
    void calcRevision;
    let count = 0;
    let numCount = 0;
    let sum = 0;
    let min = Infinity;
    let max = -Infinity;

    selection.ranges.forEach((rng) => {
      const n = normalizeRange(rng);
      const cellLimit = Math.min(5000, (n.endRow - n.startRow + 1) * (n.endCol - n.startCol + 1));
      let seen = 0;
      for (let r = n.startRow; r <= n.endRow && seen < cellLimit; r++) {
        for (let c = n.startCol; c <= n.endCol && seen < cellLimit; c++) {
          seen++;
          const cell = activeSheet.cells[cellKey(r, c)];
          if (!cell || cell.raw === '') continue;
          count++;
          const val = cell.raw.startsWith('=') ? formulaEngine.getCellValue(activeSheet.id, r, c) : Number(cell.raw);
          if (typeof val === 'number' && Number.isFinite(val)) {
            numCount++;
            sum += val;
            if (val < min) min = val;
            if (val > max) max = val;
          }
        }
      }
    });

    return {
      count,
      numCount,
      sum,
      avg: numCount > 0 ? sum / numCount : 0,
      min: numCount > 0 ? min : 0,
      max: numCount > 0 ? max : 0,
    };
  }, [selection, activeSheet, calcRevision]);

  const activeCell = activeSheet.cells[cellKey(selection.activeRow, selection.activeCol)];
  const activeStyle = activeCell?.style || {};
  const activeEvalVal = activeCell?.raw?.startsWith('=')
    ? getCellValue(activeSheet.id, selection.activeRow, selection.activeCol)
    : null;
  const activeError = typeof activeEvalVal === 'string' && activeEvalVal.startsWith('#') ? activeEvalVal : null;

  // Editing handlers
  const startEdit = useCallback(
    (row: number, col: number, initial?: string) => {
      if (activeSheet.protected) {
        showToast('Sheet is protected.');
        return;
      }
      const existing = activeSheet.cells[cellKey(row, col)]?.raw ?? '';
      setEditingCell({ row, col });
      setEditingValue(initial !== undefined ? initial : existing);
    },
    [activeSheet, showToast]
  );

  const commitEdit = useCallback(
    (moveDir: 'down' | 'right' | 'up' | 'left' | 'none' = 'down') => {
      if (!editingCell) return;
      const { row, col } = editingCell;
      const newVal = editingValue;

      // Data Validation enforcement
      const rule = activeSheet.validations.find(
        (v) =>
          row >= v.range.startRow &&
          row <= v.range.endRow &&
          col >= v.range.startCol &&
          col <= v.range.endCol
      );
      if (rule && newVal !== '' && !newVal.startsWith('=')) {
        if (rule.type === 'list' && rule.values && !rule.values.includes(newVal)) {
          showToast(rule.errorMessage || `Allowed values: ${rule.values.join(', ')}`);
          return;
        }
        if (rule.type === 'number') {
          const n = Number(newVal);
          const min = Number(rule.values?.[0] ?? -Infinity);
          const max = Number(rule.values?.[1] ?? Infinity);
          if (Number.isNaN(n) || n < min || n > max) {
            showToast(rule.errorMessage || `Enter a number between ${min} and ${max}.`);
            return;
          }
        }
        if (rule.type === 'textLength') {
          const min = Number(rule.values?.[0] ?? 0);
          const max = Number(rule.values?.[1] ?? 999);
          if (newVal.length < min || newVal.length > max) {
            showToast(rule.errorMessage || `Text length must be between ${min} and ${max}.`);
            return;
          }
        }
      }

      updateActiveSheet((sh) => {
        const k = cellKey(row, col);
        const existing = sh.cells[k];
        if (newVal === '' && !existing?.style && !existing?.comment && !existing?.hyperlink) {
          delete sh.cells[k];
        } else {
          sh.cells[k] = { ...existing, raw: newVal };
        }
      });

      setEditingCell(null);
      if (moveDir !== 'none') {
        const dr = moveDir === 'down' ? 1 : moveDir === 'up' ? -1 : 0;
        const dc = moveDir === 'right' ? 1 : moveDir === 'left' ? -1 : 0;
        const nr = Math.max(0, Math.min(activeSheet.totalRows - 1, row + dr));
        const nc = Math.max(0, Math.min(activeSheet.totalCols - 1, col + dc));
        setSelection({
          activeRow: nr,
          activeCol: nc,
          ranges: [{ startRow: nr, startCol: nc, endRow: nr, endCol: nc }],
        });
      }
    },
    [editingCell, editingValue, activeSheet, updateActiveSheet, showToast]
  );

  const cancelEdit = useCallback(() => {
    setEditingCell(null);
    setEditingValue('');
  }, []);

  // Apply style patch to all selected cells
  const applyStyle = useCallback(
    (patch: Partial<CellStyle>) => {
      if (checkProtected()) return;
      updateActiveSheet(
        (sh) => {
          selection.ranges.forEach((rng) => {
            const n = normalizeRange(rng);
            for (let r = n.startRow; r <= Math.min(n.endRow, n.startRow + 250); r++) {
              for (let c = n.startCol; c <= Math.min(n.endCol, n.startCol + 50); c++) {
                const k = cellKey(r, c);
                const existing = sh.cells[k] || { raw: '' };
                sh.cells[k] = { ...existing, style: { ...existing.style, ...patch } };
              }
            }
          });
        },
        true,
        true
      );
    },
    [selection, updateActiveSheet, checkProtected]
  );

  const applyBorder = useCallback(
    (mode: 'all' | 'outer' | 'thickOuter' | 'bottom' | 'top' | 'left' | 'right' | 'none', color = '#334155', style: BorderLineStyle = 'thin') => {
      if (checkProtected()) return;
      updateActiveSheet(
        (sh) => {
          const n = primaryRange;
          const edge = { style: mode === 'thickOuter' ? ('medium' as BorderLineStyle) : style, color };
          for (let r = n.startRow; r <= n.endRow; r++) {
            for (let c = n.startCol; c <= n.endCol; c++) {
              const k = cellKey(r, c);
              const existing = sh.cells[k] || { raw: '' };
              const borders = { ...(existing.style?.borders || {}) };
              if (mode === 'none') {
                sh.cells[k] = { ...existing, style: { ...existing.style, borders: undefined } };
                continue;
              }
              if (mode === 'all') {
                borders.top = edge;
                borders.right = edge;
                borders.bottom = edge;
                borders.left = edge;
              } else if (mode === 'outer' || mode === 'thickOuter') {
                if (r === n.startRow) borders.top = edge;
                if (r === n.endRow) borders.bottom = edge;
                if (c === n.startCol) borders.left = edge;
                if (c === n.endCol) borders.right = edge;
              } else if (mode === 'bottom' && r === n.endRow) borders.bottom = edge;
              else if (mode === 'top' && r === n.startRow) borders.top = edge;
              else if (mode === 'left' && c === n.startCol) borders.left = edge;
              else if (mode === 'right' && c === n.endCol) borders.right = edge;

              sh.cells[k] = { ...existing, style: { ...existing.style, borders } };
            }
          }
        },
        true,
        true
      );
    },
    [primaryRange, updateActiveSheet, checkProtected]
  );

  // Format Painter click apply
  const handleSelectionChange = useCallback(
    (next: SelectionState) => {
      setSelection(next);
      setTracePrecedents([]);
      setTraceDependents([]);
      if (formatPainterStyle) {
        const n = normalizeRange(next.ranges[next.ranges.length - 1]);
        updateActiveSheet((sh) => {
          for (let r = n.startRow; r <= n.endRow; r++) {
            for (let c = n.startCol; c <= n.endCol; c++) {
              const k = cellKey(r, c);
              sh.cells[k] = { ...(sh.cells[k] || { raw: '' }), style: { ...formatPainterStyle } };
            }
          }
        }, true, true);
        setFormatPainterStyle(null);
        showToast('Applied copied formatting');
      }
    },
    [formatPainterStyle, updateActiveSheet, showToast]
  );

  // Copy / Cut / Paste
  const doCopy = useCallback(
    (mode: 'copy' | 'cut') => {
      const cells: Record<string, CellData> = {};
      for (let r = primaryRange.startRow; r <= primaryRange.endRow; r++) {
        for (let c = primaryRange.startCol; c <= primaryRange.endCol; c++) {
          const k = cellKey(r, c);
          if (activeSheet.cells[k]) {
            cells[cellKey(r - primaryRange.startRow, c - primaryRange.startCol)] = JSON.parse(
              JSON.stringify(activeSheet.cells[k])
            );
          }
        }
      }
      setClipboard({ mode, sheetId: activeSheet.id, range: primaryRange, cells });
      // Also write plain TSV to system clipboard when allowed
      const tsvLines: string[] = [];
      for (let r = primaryRange.startRow; r <= primaryRange.endRow; r++) {
        const rowArr: string[] = [];
        for (let c = primaryRange.startCol; c <= primaryRange.endCol; c++) {
          const cell = activeSheet.cells[cellKey(r, c)];
          const v = cell?.raw?.startsWith('=') ? getCellValue(activeSheet.id, r, c) : cell?.raw ?? '';
          rowArr.push(String(v ?? ''));
        }
        tsvLines.push(rowArr.join('\t'));
      }
      navigator.clipboard?.writeText(tsvLines.join('\n')).catch(() => {});
      showToast(mode === 'copy' ? 'Selection copied' : 'Selection cut');
    },
    [primaryRange, activeSheet, getCellValue, showToast]
  );

  const doPaste = useCallback(async () => {
    if (checkProtected()) return;
    if (clipboard) {
      const dRow = selection.activeRow - clipboard.range.startRow;
      const dCol = selection.activeCol - clipboard.range.startCol;
      updateWorkbook((wb) => {
        const destSheet = wb.sheets.find((s) => s.id === wb.activeSheetId);
        if (!destSheet) return;
        if (clipboard.mode === 'cut') {
          const srcSheet = wb.sheets.find((s) => s.id === clipboard.sheetId);
          if (srcSheet) {
            for (let r = clipboard.range.startRow; r <= clipboard.range.endRow; r++) {
              for (let c = clipboard.range.startCol; c <= clipboard.range.endCol; c++) {
                delete srcSheet.cells[cellKey(r, c)];
              }
            }
          }
        }
        Object.entries(clipboard.cells).forEach(([relKey, cell]) => {
          const { row: rr, col: rc } = parseCellKey(relKey);
          const tr = selection.activeRow + rr;
          const tc = selection.activeCol + rc;
          destSheet.cells[cellKey(tr, tc)] = {
            ...JSON.parse(JSON.stringify(cell)),
            raw: cell.raw?.startsWith('=') ? shiftFormulaRefs(cell.raw, dRow, dCol) : cell.raw,
          };
        });
      });
      if (clipboard.mode === 'cut') setClipboard(null);
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (!text) return;
      const lines = text.split(/\r?\n/);
      updateActiveSheet((sh) => {
        lines.forEach((line, rOff) => {
          line.split('\t').forEach((val, cOff) => {
            sh.cells[cellKey(selection.activeRow + rOff, selection.activeCol + cOff)] = { raw: val };
          });
        });
      });
    } catch {
      showToast('Clipboard empty or permission denied');
    }
  }, [clipboard, selection, updateWorkbook, updateActiveSheet, checkProtected, showToast]);

  // Auto-Fill engine (detects numeric linear step & shifts formulas!)
  const handleAutoFill = useCallback(
    (source: CellRange, target: CellRange) => {
      if (checkProtected()) return;
      updateActiveSheet((sh) => {
        const sH = source.endRow - source.startRow + 1;
        const sW = source.endCol - source.startCol + 1;

        for (let r = target.startRow; r <= target.endRow; r++) {
          for (let c = target.startCol; c <= target.endCol; c++) {
            if (r >= source.startRow && r <= source.endRow && c >= source.startCol && c <= source.endCol) continue;
            const srcRow = source.startRow + ((r - source.startRow) % sH);
            const srcCol = source.startCol + ((c - source.startCol) % sW);
            const srcCell = sh.cells[cellKey(srcRow, srcCol)];
            if (!srcCell) continue;

            if (srcCell.raw.startsWith('=')) {
              sh.cells[cellKey(r, c)] = {
                ...JSON.parse(JSON.stringify(srcCell)),
                raw: shiftFormulaRefs(srcCell.raw, r - srcRow, c - srcCol),
              };
            } else {
              const numVal = Number(srcCell.raw);
              let nextRaw = srcCell.raw;
              if (srcCell.raw.trim() !== '' && !Number.isNaN(numVal)) {
                if (sH >= 2 && r > source.endRow) {
                  const prev1 = Number(sh.cells[cellKey(source.endRow, srcCol)]?.raw);
                  const prev2 = Number(sh.cells[cellKey(source.endRow - 1, srcCol)]?.raw);
                  if (!Number.isNaN(prev1) && !Number.isNaN(prev2)) {
                    nextRaw = String(prev1 + (prev1 - prev2) * (r - source.endRow));
                  }
                } else if (sW >= 2 && c > source.endCol) {
                  const prev1 = Number(sh.cells[cellKey(srcRow, source.endCol)]?.raw);
                  const prev2 = Number(sh.cells[cellKey(srcRow, source.endCol - 1)]?.raw);
                  if (!Number.isNaN(prev1) && !Number.isNaN(prev2)) {
                    nextRaw = String(prev1 + (prev1 - prev2) * (c - source.endCol));
                  }
                }
              }
              sh.cells[cellKey(r, c)] = {
                ...JSON.parse(JSON.stringify(srcCell)),
                raw: nextRaw,
              };
            }
          }
        }
      });
    },
    [updateActiveSheet, checkProtected]
  );

  // Move selection via drag-and-drop
  const handleMoveRange = useCallback(
    (source: CellRange, destRow: number, destCol: number) => {
      if (checkProtected()) return;
      const dR = destRow - source.startRow;
      const dC = destCol - source.startCol;
      updateActiveSheet((sh) => {
        const moved: { r: number; c: number; data: CellData }[] = [];
        for (let r = source.startRow; r <= source.endRow; r++) {
          for (let c = source.startCol; c <= source.endCol; c++) {
            const k = cellKey(r, c);
            if (sh.cells[k]) {
              moved.push({ r: r + dR, c: c + dC, data: sh.cells[k] });
              delete sh.cells[k];
            }
          }
        }
        moved.forEach((m) => {
          sh.cells[cellKey(m.r, m.c)] = m.data;
        });
      });
      setSelection({
        activeRow: destRow,
        activeCol: destCol,
        ranges: [
          {
            startRow: destRow,
            startCol: destCol,
            endRow: destRow + (source.endRow - source.startRow),
            endCol: destCol + (source.endCol - source.startCol),
          },
        ],
      });
    },
    [updateActiveSheet, checkProtected]
  );

  // AutoSum smart formula insertion
  const insertAutoSum = useCallback(
    (fnName = 'SUM') => {
      if (checkProtected()) return;
      const { activeRow, activeCol } = selection;
      let startR = activeRow - 1;
      while (startR >= 0 && activeSheet.cells[cellKey(startR, activeCol)]?.raw !== undefined && activeSheet.cells[cellKey(startR, activeCol)]?.raw !== '') {
        startR--;
      }
      startR++;
      if (startR < activeRow) {
        const formula = `=${fnName}(${colToLetter(activeCol)}${startR + 1}:${colToLetter(activeCol)}${activeRow})`;
        updateActiveSheet((sh) => {
          sh.cells[cellKey(activeRow, activeCol)] = {
            ...(sh.cells[cellKey(activeRow, activeCol)] || {}),
            raw: formula,
            style: { ...(sh.cells[cellKey(activeRow, activeCol)]?.style || {}), bold: true },
          };
        });
        showToast(`Inserted ${formula}`);
      } else {
        setEditingCell({ row: activeRow, col: activeCol });
        setEditingValue(`=${fnName}(`);
      }
    },
    [selection, activeSheet, updateActiveSheet, checkProtected, showToast]
  );

  // Sort range helper
  const sortRange = useCallback(
    (col: number, order: 'asc' | 'desc', hasHeader: boolean) => {
      if (checkProtected()) return;
      const rng = primaryRange.endRow > primaryRange.startRow
        ? primaryRange
        : { startRow: 0, startCol: 0, endRow: 50, endCol: 10 };
      const dataStart = hasHeader ? rng.startRow + 1 : rng.startRow;
      updateActiveSheet((sh) => {
        const rowBlocks: (CellData | undefined)[][] = [];
        for (let r = dataStart; r <= rng.endRow; r++) {
          const hasAny = Array.from({ length: rng.endCol - rng.startCol + 1 }, (_, i) => sh.cells[cellKey(r, rng.startCol + i)]).some(Boolean);
          if (!hasAny) continue;
          const rowArr: (CellData | undefined)[] = [];
          for (let c = rng.startCol; c <= rng.endCol; c++) {
            rowArr.push(sh.cells[cellKey(r, c)]);
          }
          rowBlocks.push(rowArr);
        }
        const relCol = Math.max(0, col - rng.startCol);
        rowBlocks.sort((a, b) => {
          const av = a[relCol]?.raw ?? '';
          const bv = b[relCol]?.raw ?? '';
          const an = Number(av);
          const bn = Number(bv);
          let cmp = 0;
          if (!Number.isNaN(an) && !Number.isNaN(bn) && av !== '' && bv !== '') {
            cmp = an - bn;
          } else {
            cmp = av.localeCompare(bv, undefined, { numeric: true });
          }
          return order === 'asc' ? cmp : -cmp;
        });
        for (let r = dataStart; r <= rng.endRow; r++) {
          for (let c = rng.startCol; c <= rng.endCol; c++) {
            delete sh.cells[cellKey(r, c)];
          }
        }
        rowBlocks.forEach((arr, rOff) => {
          arr.forEach((cell, cOff) => {
            if (cell) sh.cells[cellKey(dataStart + rOff, rng.startCol + cOff)] = cell;
          });
        });
      });
      showToast(`Sorted ${order === 'asc' ? 'A to Z' : 'Z to A'}`);
    },
    [primaryRange, updateActiveSheet, checkProtected, showToast]
  );

  // Ribbon & Context menu central action dispatcher
  const handleAction = useCallback(
    (action: string, payload?: unknown) => {
      switch (action) {
        case 'openFileMenu':
          setFileMenuOpen(true);
          break;
        case 'paste':
          doPaste();
          break;
        case 'copy':
          doCopy('copy');
          break;
        case 'cut':
          doCopy('cut');
          break;
        case 'formatPainter':
          setFormatPainterStyle(formatPainterStyle ? null : { ...activeStyle });
          showToast(formatPainterStyle ? 'Format Painter cancelled' : 'Select destination cells to apply style');
          break;
        case 'mergeCenter': {
          if (checkProtected()) return;
          updateActiveSheet((sh) => {
            const existsIdx = sh.mergedCells.findIndex(
              (m) =>
                m.startRow === primaryRange.startRow &&
                m.startCol === primaryRange.startCol &&
                m.endRow === primaryRange.endRow &&
                m.endCol === primaryRange.endCol
            );
            if (existsIdx >= 0) {
              sh.mergedCells.splice(existsIdx, 1);
            } else if (primaryRange.endRow > primaryRange.startRow || primaryRange.endCol > primaryRange.startCol) {
              sh.mergedCells.push(primaryRange);
              const k = cellKey(primaryRange.startRow, primaryRange.startCol);
              sh.cells[k] = {
                ...(sh.cells[k] || { raw: '' }),
                style: { ...(sh.cells[k]?.style || {}), hAlign: 'center', vAlign: 'middle' },
              };
            }
          });
          break;
        }
        case 'insertRow': {
          if (checkProtected()) return;
          const targetRow = selection.activeRow;
          updateActiveSheet((sh) => {
            const nextCells: Record<string, CellData> = {};
            Object.entries(sh.cells).forEach(([k, v]) => {
              const { row, col } = parseCellKey(k);
              nextCells[cellKey(row >= targetRow ? row + 1 : row, col)] = v;
            });
            sh.cells = nextCells;
          });
          showToast(`Inserted row at ${targetRow + 1}`);
          break;
        }
        case 'deleteRow': {
          if (checkProtected()) return;
          const targetRow = selection.activeRow;
          updateActiveSheet((sh) => {
            const nextCells: Record<string, CellData> = {};
            Object.entries(sh.cells).forEach(([k, v]) => {
              const { row, col } = parseCellKey(k);
              if (row === targetRow) return;
              nextCells[cellKey(row > targetRow ? row - 1 : row, col)] = v;
            });
            sh.cells = nextCells;
          });
          break;
        }
        case 'insertCol': {
          if (checkProtected()) return;
          const targetCol = selection.activeCol;
          updateActiveSheet((sh) => {
            const nextCells: Record<string, CellData> = {};
            Object.entries(sh.cells).forEach(([k, v]) => {
              const { row, col } = parseCellKey(k);
              nextCells[cellKey(row, col >= targetCol ? col + 1 : col)] = v;
            });
            sh.cells = nextCells;
          });
          showToast(`Inserted column at ${colToLetter(targetCol)}`);
          break;
        }
        case 'deleteCol': {
          if (checkProtected()) return;
          const targetCol = selection.activeCol;
          updateActiveSheet((sh) => {
            const nextCells: Record<string, CellData> = {};
            Object.entries(sh.cells).forEach(([k, v]) => {
              const { row, col } = parseCellKey(k);
              if (col === targetCol) return;
              nextCells[cellKey(row, col > targetCol ? col - 1 : col)] = v;
            });
            sh.cells = nextCells;
          });
          break;
        }
        case 'hideRow':
          updateActiveSheet((sh) => {
            if (!sh.hiddenRows.includes(selection.activeRow)) sh.hiddenRows.push(selection.activeRow);
          });
          break;
        case 'clearCells': {
          if (checkProtected()) return;
          updateActiveSheet((sh) => {
            selection.ranges.forEach((rng) => {
              const n = normalizeRange(rng);
              for (let r = n.startRow; r <= n.endRow; r++) {
                for (let c = n.startCol; c <= n.endCol; c++) {
                  delete sh.cells[cellKey(r, c)];
                }
              }
            });
          });
          break;
        }
        case 'fillDown':
          if (primaryRange.endRow > primaryRange.startRow) {
            handleAutoFill(
              { ...primaryRange, endRow: primaryRange.startRow },
              primaryRange
            );
          }
          break;
        case 'selectAll':
          setSelection({
            activeRow: 0,
            activeCol: 0,
            ranges: [{ startRow: 0, startCol: 0, endRow: 99, endCol: 25 }],
          });
          break;
        case 'autoSum':
          insertAutoSum((payload as string) || 'SUM');
          break;
        case 'formatAsTable': {
          if (checkProtected()) return;
          const n = primaryRange.endRow > primaryRange.startRow ? primaryRange : { startRow: 0, startCol: 0, endRow: 8, endCol: 4 };
          updateActiveSheet((sh) => {
            for (let c = n.startCol; c <= n.endCol; c++) {
              const hk = cellKey(n.startRow, c);
              sh.cells[hk] = {
                ...(sh.cells[hk] || { raw: `Col ${c + 1}` }),
                style: { bold: true, color: '#ffffff', fillColor: '#107c41', vAlign: 'middle' },
              };
            }
            for (let r = n.startRow + 1; r <= n.endRow; r++) {
              const bg = (r - n.startRow) % 2 === 0 ? '#eef7f1' : '#ffffff';
              for (let c = n.startCol; c <= n.endCol; c++) {
                const k = cellKey(r, c);
                sh.cells[k] = {
                  ...(sh.cells[k] || { raw: '' }),
                  style: { ...(sh.cells[k]?.style || {}), fillColor: bg, borders: { bottom: { style: 'thin', color: '#cfe3d7' } } },
                };
              }
            }
            sh.filter = { range: n, columnFilters: {} };
          });
          showToast('Formatted selection as table with filters');
          break;
        }
        case 'insertChart': {
          const chartType = (payload as ChartType) || 'column';
          const rangeStr =
            primaryRange.endRow > primaryRange.startRow || primaryRange.endCol > primaryRange.startCol
              ? formatRangeRef(primaryRange)
              : 'A4:D9';
          const newChart: ChartObject = {
            id: uid('ch'),
            kind: 'chart',
            chartType,
            title: `${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart`,
            range: rangeStr,
            x: 160 + activeSheet.objects.length * 24,
            y: 120 + activeSheet.objects.length * 24,
            width: 440,
            height: 260,
            palette: settings.theme === 'blue' ? 'ocean' : settings.theme === 'purple' ? 'violet' : 'green',
            legendPosition: 'bottom',
          };
          updateActiveSheet((sh) => {
            sh.objects.push(newChart);
          }, true, true);
          setSelectedObjectId(newChart.id);
          showToast(`Inserted ${chartType} chart (${rangeStr})`);
          break;
        }
        case 'insertShape': {
          const shapeType = (payload as 'rect') || 'rect';
          const obj: FloatingObject = {
            id: uid('shp'),
            kind: 'shape',
            shapeType,
            text: '',
            fillColor: '#e6f4ec',
            strokeColor: '#107c41',
            textColor: '#0a522a',
            x: 200,
            y: 140,
            width: 140,
            height: 90,
          };
          updateActiveSheet((sh) => { sh.objects.push(obj); }, true, true);
          setSelectedObjectId(obj.id);
          break;
        }
        case 'insertIcon': {
          const iconName = (payload as string) || 'Star';
          const obj: FloatingObject = {
            id: uid('ico'),
            kind: 'icon',
            iconName,
            color: '#107c41',
            x: 220,
            y: 140,
            width: 64,
            height: 64,
          };
          updateActiveSheet((sh) => { sh.objects.push(obj); }, true, true);
          setSelectedObjectId(obj.id);
          break;
        }
        case 'insertTextBox': {
          const obj: FloatingObject = {
            id: uid('tb'),
            kind: 'textbox',
            text: 'Double-click to edit text note',
            fillColor: '#fef9c3',
            borderColor: '#eab308',
            textColor: '#422006',
            fontSize: 12,
            x: 200,
            y: 140,
            width: 210,
            height: 86,
          };
          updateActiveSheet((sh) => { sh.objects.push(obj); }, true, true);
          setSelectedObjectId(obj.id);
          break;
        }
        case 'insertImage':
          imageInputRef.current?.click();
          break;
        case 'insertSymbol': {
          const sym = String(payload || '');
          if (editingCell) setEditingValue((v) => v + sym);
          else {
            updateActiveSheet((sh) => {
              const k = cellKey(selection.activeRow, selection.activeCol);
              sh.cells[k] = { ...(sh.cells[k] || { raw: '' }), raw: (sh.cells[k]?.raw || '') + sym };
            });
          }
          break;
        }
        case 'setTheme': {
          const next = { ...settings, theme: payload as ThemeMode };
          setSettings(next);
          saveSettingsToDB(next);
          break;
        }
        case 'toggleOrientation':
          updateActiveSheet((sh) => {
            sh.pageSetup.orientation = sh.pageSetup.orientation === 'landscape' ? 'portrait' : 'landscape';
          }, false, true);
          showToast('Updated page orientation');
          break;
        case 'setPrintArea':
          updateActiveSheet((sh) => {
            sh.pageSetup.printArea = formatRangeRef(primaryRange);
          }, false, true);
          showToast(`Print area set to ${formatRangeRef(primaryRange)}`);
          break;
        case 'tracePrecedents': {
          const pre = formulaEngine.getPrecedents(activeSheet, selection.activeRow, selection.activeCol);
          setTracePrecedents(pre);
          showToast(pre.length > 0 ? `Showing ${pre.length} precedent reference(s)` : 'No precedents on this sheet');
          break;
        }
        case 'traceDependents': {
          const deps = formulaEngine.getDependents(activeSheet, selection.activeRow, selection.activeCol);
          setTraceDependents(deps);
          showToast(deps.length > 0 ? `Showing ${deps.length} dependent cell(s)` : 'No dependents found');
          break;
        }
        case 'clearArrows':
          setTracePrecedents([]);
          setTraceDependents([]);
          break;
        case 'toggleShowFormulas':
          setShowFormulas((v) => !v);
          break;
        case 'toggleCalcMode':
          updateWorkbook((wb) => {
            wb.calcMode = wb.calcMode === 'auto' ? 'manual' : 'auto';
          }, false);
          break;
        case 'recalculate':
          recalcWorkbook(workbook);
          showToast('All formulas recalculated');
          break;
        case 'importFile':
          fileInputRef.current?.click();
          break;
        case 'sortAsc':
          sortRange(selection.activeCol, 'asc', true);
          break;
        case 'sortDesc':
          sortRange(selection.activeCol, 'desc', true);
          break;
        case 'toggleFilter':
          updateActiveSheet((sh) => {
            sh.filter = sh.filter ? undefined : { range: primaryRange.endRow > primaryRange.startRow ? primaryRange : { startRow: 0, startCol: 0, endRow: 30, endCol: 10 }, columnFilters: {} };
          }, false, true);
          break;
        case 'clearFilter':
          updateActiveSheet((sh) => {
            if (sh.filter) sh.filter.columnFilters = {};
          }, false, true);
          showToast('Cleared column filters');
          break;
        case 'openRemoveDuplicates': {
          if (checkProtected()) return;
          let removed = 0;
          updateActiveSheet((sh) => {
            const seen = new Set<string>();
            const kept: (CellData | undefined)[][] = [];
            for (let r = primaryRange.startRow; r <= primaryRange.endRow; r++) {
              const vals = [];
              for (let c = primaryRange.startCol; c <= primaryRange.endCol; c++) {
                vals.push(sh.cells[cellKey(r, c)]?.raw ?? '');
              }
              const sig = vals.join('||');
              if (seen.has(sig) && vals.some((x) => x !== '')) {
                removed++;
              } else {
                seen.add(sig);
                kept.push(
                  Array.from({ length: primaryRange.endCol - primaryRange.startCol + 1 }, (_, i) => sh.cells[cellKey(r, primaryRange.startCol + i)])
                );
              }
              for (let c = primaryRange.startCol; c <= primaryRange.endCol; c++) delete sh.cells[cellKey(r, c)];
            }
            kept.forEach((arr, rOff) => {
              arr.forEach((cell, cOff) => {
                if (cell) sh.cells[cellKey(primaryRange.startRow + rOff, primaryRange.startCol + cOff)] = cell;
              });
            });
          });
          showToast(`Removed ${removed} duplicate row(s)`);
          break;
        }
        case 'flashFill': {
          if (checkProtected()) return;
          // Simple pattern copy: uppercase/first-word inference from previous column
          const c = selection.activeCol;
          if (c === 0) return;
          const seed = activeSheet.cells[cellKey(selection.activeRow, c)]?.raw;
          const srcSeed = activeSheet.cells[cellKey(selection.activeRow, c - 1)]?.raw;
          if (!seed || !srcSeed) {
            showToast('Type 1 example in the target column next to your source data first.');
            return;
          }
          const isUpper = seed === srcSeed.toUpperCase();
          const isLower = seed === srcSeed.toLowerCase();
          const isFirstWord = seed === srcSeed.split(' ')[0];
          updateActiveSheet((sh) => {
            for (let r = selection.activeRow + 1; r <= selection.activeRow + 40; r++) {
              const src = sh.cells[cellKey(r, c - 1)]?.raw;
              if (!src) break;
              const filled = isUpper ? src.toUpperCase() : isLower ? src.toLowerCase() : isFirstWord ? src.split(' ')[0] : src;
              sh.cells[cellKey(r, c)] = { raw: filled };
            }
          });
          showToast('Flash Fill applied');
          break;
        }
        case 'groupRows':
          updateActiveSheet((sh) => {
            sh.rowGroups.push({ start: primaryRange.startRow, end: primaryRange.endRow, collapsed: false });
          }, false, true);
          showToast(`Grouped rows ${primaryRange.startRow + 1}–${primaryRange.endRow + 1}`);
          break;
        case 'ungroupRows':
          updateActiveSheet((sh) => { sh.rowGroups = []; }, false, true);
          showToast('Cleared row groups');
          break;
        case 'openSubtotal': {
          const rEnd = primaryRange.endRow;
          const col = selection.activeCol;
          updateActiveSheet((sh) => {
            const kLabel = cellKey(rEnd + 1, Math.max(0, col - 1));
            sh.cells[kLabel] = { raw: 'Subtotal', style: { bold: true, fillColor: '#e6f4ec' } };
            sh.cells[cellKey(rEnd + 1, col)] = {
              raw: `=SUM(${colToLetter(col)}${primaryRange.startRow + 1}:${colToLetter(col)}${rEnd + 1})`,
              style: { bold: true, fillColor: '#e6f4ec', borders: { top: { style: 'thin', color: '#107c41' } } },
            };
          });
          showToast('Inserted Subtotal formula row');
          break;
        }
        case 'spellCheck': {
          let fixes = 0;
          updateActiveSheet((sh) => {
            Object.values(sh.cells).forEach((cell) => {
              if (!cell?.raw || cell.raw.startsWith('=')) return;
              Object.entries(COMMON_TYPOS).forEach(([bad, good]) => {
                const re = new RegExp(`\\b${bad}\\b`, 'gi');
                if (re.test(cell.raw)) {
                  cell.raw = cell.raw.replace(re, good);
                  fixes++;
                }
              });
            });
          });
          showToast(fixes > 0 ? `Fixed ${fixes} spelling issue(s)` : 'Spell check complete — no typos found');
          break;
        }
        case 'deleteComment':
          updateActiveSheet((sh) => {
            const k = cellKey(selection.activeRow, selection.activeCol);
            if (sh.cells[k]) delete sh.cells[k].comment;
          }, true, true);
          break;
        case 'toggleProtectWorkbook':
          updateWorkbook((wb) => {
            wb.protectedStructure = !wb.protectedStructure;
          }, false, true);
          showToast(workbook.protectedStructure ? 'Workbook unlocked' : 'Workbook structure protected');
          break;
        case 'setViewMode':
          setViewMode(payload as ViewMode);
          break;
        case 'toggleGridlines':
          updateActiveSheet((sh) => { sh.showGridlines = !sh.showGridlines; }, false, true);
          break;
        case 'toggleHeadings':
          updateActiveSheet((sh) => { sh.showHeadings = !sh.showHeadings; }, false, true);
          break;
        case 'toggleFormulaBar':
          setSettings((s) => {
            const next = { ...s, showFormulaBar: !s.showFormulaBar };
            saveSettingsToDB(next);
            return next;
          });
          break;
        case 'setZoom':
          setZoom(Number(payload));
          break;
        case 'toggleFullscreen':
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => {});
            setIsFullscreen(true);
          } else {
            document.exitFullscreen?.().catch(() => {});
            setIsFullscreen(false);
          }
          break;
        case 'freezeAtActive':
          updateActiveSheet((sh) => {
            if (sh.freezeRows > 0 || sh.freezeCols > 0) {
              sh.freezeRows = 0;
              sh.freezeCols = 0;
            } else {
              sh.freezeRows = selection.activeRow;
              sh.freezeCols = selection.activeCol;
            }
          }, false, true);
          break;
        case 'freezeTopRow':
          updateActiveSheet((sh) => { sh.freezeRows = sh.freezeRows === 1 ? 0 : 1; }, false, true);
          break;
        case 'freezeFirstCol':
          updateActiveSheet((sh) => { sh.freezeCols = sh.freezeCols === 1 ? 0 : 1; }, false, true);
          break;
        case 'toggleSplit':
          setSplitWindow((v) => !v);
          break;
        case 'newWindow':
          showToast('New Window opens a separate view — use Split Window to view two areas side by side.');
          setSplitWindow(true);
          break;
        // Modals
        case 'openFind': setActiveModal({ type: 'find' }); break;
        case 'openReplace': setActiveModal({ type: 'replace' }); break;
        case 'openSettings': setActiveModal({ type: 'settings' }); break;
        case 'openConditional': setActiveModal({ type: 'conditional' }); break;
        case 'openFormatCells': setActiveModal({ type: 'formatCells' }); break;
        case 'openSizeModal': setActiveModal({ type: 'size' }); break;
        case 'openPivot': setActiveModal({ type: 'pivot' }); break;
        case 'openHyperlink': setActiveModal({ type: 'hyperlink' }); break;
        case 'openPageSetup': setActiveModal({ type: 'pageSetup' }); break;
        case 'openInsertFunction': setActiveModal({ type: 'insertFunction', category: payload as string | undefined }); break;
        case 'openNameManager': setActiveModal({ type: 'nameManager' }); break;
        case 'openErrorCheck': setActiveModal({ type: 'errorCheck' }); break;
        case 'openCustomSort': setActiveModal({ type: 'customSort' }); break;
        case 'openTextToColumns': setActiveModal({ type: 'textToColumns' }); break;
        case 'openValidation': setActiveModal({ type: 'validation' }); break;
        case 'openAccessibility': setActiveModal({ type: 'accessibility' }); break;
        case 'openComment':
        case 'comment':
          setActiveModal({ type: 'comment', isNote: false });
          break;
        case 'hyperlink':
          setActiveModal({ type: 'hyperlink' });
          break;
        case 'clear':
          handleAction('clearCells');
          break;
        case 'openNote': setActiveModal({ type: 'comment', isNote: true }); break;
        case 'openProtectSheet': setActiveModal({ type: 'protectSheet' }); break;
        case 'printPreview': setActiveModal({ type: 'printPreview' }); break;
        case 'openHelp': setActiveModal({ type: 'help', tab: 'guide' }); break;
        case 'openShortcuts': setActiveModal({ type: 'help', tab: 'shortcuts' }); break;
        case 'openAbout': setActiveModal({ type: 'help', tab: 'about' }); break;
      }
    },
    [
      doPaste,
      doCopy,
      formatPainterStyle,
      activeStyle,
      checkProtected,
      updateActiveSheet,
      primaryRange,
      selection,
      handleAutoFill,
      insertAutoSum,
      activeSheet,
      settings,
      editingCell,
      updateWorkbook,
      recalcWorkbook,
      workbook,
      sortRange,
      showToast,
    ]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveManual();
        return;
      }
      if (mod && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setActiveModal({ type: 'printPreview' });
        return;
      }
      if (mod && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        const wb = createTemplateWorkbook('blank');
        formulaEngine.syncWorkbook(wb);
        setWorkbook(wb);
        saveWorkbookToDB(wb);
        showToast('Created new workbook');
        return;
      }
      if (mod && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setFileMenuOpen(true);
        return;
      }
      if (mod && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setActiveModal({ type: 'find' });
        return;
      }
      if (mod && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setActiveModal({ type: 'replace' });
        return;
      }

      if (inInput || activeModal || fileMenuOpen || screen !== 'editor') return;

      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); handleUndo(); return; }
      if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); handleRedo(); return; }
      if (mod && e.key.toLowerCase() === 'c') { e.preventDefault(); doCopy('copy'); return; }
      if (mod && e.key.toLowerCase() === 'x') { e.preventDefault(); doCopy('cut'); return; }
      if (mod && e.key.toLowerCase() === 'v') { e.preventDefault(); doPaste(); return; }
      if (mod && e.key.toLowerCase() === 'b') { e.preventDefault(); applyStyle({ bold: !activeStyle.bold }); return; }
      if (mod && e.key.toLowerCase() === 'i') { e.preventDefault(); applyStyle({ italic: !activeStyle.italic }); return; }
      if (mod && e.key.toLowerCase() === 'u') { e.preventDefault(); applyStyle({ underline: !activeStyle.underline }); return; }
      if (mod && e.key.toLowerCase() === 'a') { e.preventDefault(); handleAction('selectAll'); return; }
      if (e.altKey && e.key === '=') { e.preventDefault(); insertAutoSum('SUM'); return; }

      if (e.key === 'F2') {
        e.preventDefault();
        startEdit(selection.activeRow, selection.activeCol);
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedObjectId) {
          updateActiveSheet((sh) => { sh.objects = sh.objects.filter((o) => o.id !== selectedObjectId); }, true, true);
          setSelectedObjectId(null);
        } else {
          handleAction('clearCells');
        }
        return;
      }

      // Navigation
      let dr = 0;
      let dc = 0;
      if (e.key === 'ArrowDown' || e.key === 'Enter') dr = 1;
      else if (e.key === 'ArrowUp') dr = -1;
      else if (e.key === 'ArrowRight' || e.key === 'Tab') dc = 1;
      else if (e.key === 'ArrowLeft') dc = -1;

      if (dr !== 0 || dc !== 0) {
        e.preventDefault();
        const nr = Math.max(0, Math.min(activeSheet.totalRows - 1, selection.activeRow + dr));
        const nc = Math.max(0, Math.min(activeSheet.totalCols - 1, selection.activeCol + dc));
        if (e.shiftKey && (e.key.startsWith('Arrow'))) {
          setSelection((s) => ({
            ...s,
            ranges: [{ ...primaryRange, endRow: nr, endCol: nc }],
          }));
        } else {
          setSelection({
            activeRow: nr,
            activeCol: nc,
            ranges: [{ startRow: nr, startCol: nc, endRow: nr, endCol: nc }],
          });
        }
        return;
      }

      // Direct type-to-edit on printable character
      if (!mod && !e.altKey && e.key.length === 1) {
        e.preventDefault();
        startEdit(selection.activeRow, selection.activeCol, e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleSaveManual,
    handleUndo,
    handleRedo,
    doCopy,
    doPaste,
    applyStyle,
    activeStyle,
    handleAction,
    insertAutoSum,
    startEdit,
    selection,
    primaryRange,
    activeSheet.totalRows,
    activeSheet.totalCols,
    activeModal,
    fileMenuOpen,
    selectedObjectId,
    updateActiveSheet,
    showToast,
  ]);

  // File import handler
  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = await importFileToWorkbook(file);
      formulaEngine.syncWorkbook(imported);
      setWorkbook(imported);
      await saveWorkbookToDB(imported);
      localStorage.setItem('ss_active_wb_id', imported.id);
      setRecentWorkbooks(await listWorkbooksFromDB());
      setCalcRevision((r) => r + 1);
      setUndoStack([]);
      setRedoStack([]);
      setSelection({ activeRow: 0, activeCol: 0, ranges: [{ startRow: 0, startCol: 0, endRow: 0, endCol: 0 }] });
      setScreen('editor');
      showToast(`Imported ${file.name}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Import failed');
    }
  };

  // Start Screen / Recent Files CRUD helpers
  const openWorkbookInEditor = useCallback(async (id: string) => {
    const loaded = await getWorkbookFromDB(id);
    if (!loaded) return;
    // Unhide from recent & clear trash if user explicitly opens it
    if (loaded.hiddenFromRecent || loaded.trashedAt) {
      loaded.hiddenFromRecent = false;
      loaded.trashedAt = undefined;
    }
    loaded.updatedAt = Date.now();
    await saveWorkbookToDB(loaded);
    formulaEngine.syncWorkbook(loaded);
    setWorkbook(loaded);
    localStorage.setItem('ss_active_wb_id', loaded.id);
    setRecentWorkbooks(await listWorkbooksFromDB());
    setCalcRevision((r) => r + 1);
    setUndoStack([]);
    setRedoStack([]);
    setSelection({ activeRow: 0, activeCol: 0, ranges: [{ startRow: 0, startCol: 0, endRow: 0, endCol: 0 }] });
    setEditingCell(null);
    setScreen('editor');
    showToast(`Opened ${loaded.name}`);
  }, [showToast]);

  const createFromTemplateId = useCallback(async (templateId: string) => {
    const wb = buildWorkbookFromTemplate(templateId);
    formulaEngine.syncWorkbook(wb);
    setWorkbook(wb);
    await saveWorkbookToDB(wb);
    localStorage.setItem('ss_active_wb_id', wb.id);
    setRecentWorkbooks(await listWorkbooksFromDB());
    setCalcRevision((r) => r + 1);
    setUndoStack([]);
    setRedoStack([]);
    setSelection({ activeRow: 0, activeCol: 0, ranges: [{ startRow: 0, startCol: 0, endRow: 0, endCol: 0 }] });
    setEditingCell(null);
    setScreen('editor');
    showToast(`Created ${wb.name}`);
  }, [showToast]);

  const returnToWelcome = useCallback(async () => {
    setEditingCell(null);
    setFileMenuOpen(false);
    await saveWorkbookToDB(workbook);
    setRecentWorkbooks(await listWorkbooksFromDB());
    setScreen('welcome');
  }, [workbook]);

  const renameStoredWorkbook = useCallback(async (id: string, newName: string) => {
    const target = await getWorkbookFromDB(id);
    if (!target) return;
    target.name = newName;
    target.updatedAt = Date.now();
    await saveWorkbookToDB(target);
    if (workbook.id === id) setWorkbook(target);
    setRecentWorkbooks(await listWorkbooksFromDB());
    showToast(`Renamed to ${newName}`);
  }, [workbook.id, showToast]);

  const duplicateStoredWorkbook = useCallback(async (id: string) => {
    const src = await getWorkbookFromDB(id);
    if (!src) return;
    const dup: WorkbookData = {
      ...cloneWorkbook(src),
      id: uid('wb'),
      name: `${src.name} (Copy)`,
      updatedAt: Date.now(),
      trashedAt: undefined,
      hiddenFromRecent: false,
    };
    await saveWorkbookToDB(dup);
    setRecentWorkbooks(await listWorkbooksFromDB());
    showToast('Duplicated workbook');
  }, [showToast]);

  const removeFromRecent = useCallback(async (id: string) => {
    const target = await getWorkbookFromDB(id);
    if (!target) return;
    target.hiddenFromRecent = true;
    await saveWorkbookToDB(target);
    setRecentWorkbooks(await listWorkbooksFromDB());
    showToast('Removed from Recent Files');
  }, [showToast]);

  const moveToTrash = useCallback(async (id: string) => {
    const target = await getWorkbookFromDB(id);
    if (!target) return;
    target.trashedAt = Date.now();
    await saveWorkbookToDB(target);
    setRecentWorkbooks(await listWorkbooksFromDB());
    showToast('Moved workbook to Trash');
  }, [showToast]);

  const restoreFromTrash = useCallback(async (id: string) => {
    const target = await getWorkbookFromDB(id);
    if (!target) return;
    target.trashedAt = undefined;
    target.hiddenFromRecent = false;
    await saveWorkbookToDB(target);
    setRecentWorkbooks(await listWorkbooksFromDB());
    showToast('Restored workbook');
  }, [showToast]);

  const deletePermanently = useCallback(async (id: string) => {
    await deleteWorkbookFromDB(id);
    setRecentWorkbooks(await listWorkbooksFromDB());
    showToast('Workbook deleted permanently');
  }, [showToast]);

  // Image insert handler
  const handleImageSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const obj: FloatingObject = {
        id: uid('img'),
        kind: 'image',
        src,
        alt: file.name,
        x: 160,
        y: 120,
        width: 240,
        height: 160,
      };
      updateActiveSheet((sh) => { sh.objects.push(obj); }, true, true);
      setSelectedObjectId(obj.id);
    };
    reader.readAsDataURL(file);
  };

  // Filter popover unique values
  const filterUniqueValues = useMemo(() => {
    if (!filterPopover || !activeSheet.filter) return [];
    const { range } = activeSheet.filter;
    const vals = new Set<string>();
    for (let r = range.startRow + 1; r <= range.endRow; r++) {
      const v = getCellValue(activeSheet.id, r, filterPopover.col);
      const raw = activeSheet.cells[cellKey(r, filterPopover.col)]?.raw ?? '';
      vals.add(String(v !== null && v !== undefined && v !== '' ? v : raw));
    }
    return Array.from(vals).sort();
  }, [filterPopover, activeSheet, getCellValue]);

  const formulaBarValue = editingCell
    ? editingValue
    : activeCell?.raw ?? '';

  if (screen === 'welcome') {
    return (
      <>
        <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv,.json" className="hidden" onChange={handleFileSelected} />
        <WelcomeScreen
          workbooks={recentWorkbooks}
          onCreateBlank={() => createFromTemplateId('blank')}
          onCreateFromTemplate={createFromTemplateId}
          onOpenFromDevice={() => fileInputRef.current?.click()}
          onOpenWorkbook={openWorkbookInEditor}
          onRenameWorkbook={renameStoredWorkbook}
          onDuplicateWorkbook={duplicateStoredWorkbook}
          onRemoveFromRecent={removeFromRecent}
          onMoveToTrash={moveToTrash}
          onRestoreFromTrash={restoreFromTrash}
          onDeletePermanently={deletePermanently}
          onOpenSettings={() => setActiveModal({ type: 'settings' })}
          onOpenThemeStudio={() => setThemeStudioOpen(true)}
          onOpenInstall={() => setInstallModalOpen(true)}
          isPWAInstalled={pwa.isInstalled}
          isPWAInstallable={pwa.isInstallable}
          activeThemeName={activeTheme.name}
        />
        {themeStudioOpen && (
          <ThemeStudio
            activeTheme={activeTheme}
            customThemes={customThemes}
            onApplyTheme={handleApplyTheme}
            onSaveCustomTheme={handleSaveCustomTheme}
            onDeleteCustomTheme={handleDeleteCustomTheme}
            onClose={() => setThemeStudioOpen(false)}
            onToast={showToast}
          />
        )}
        {installModalOpen && (
          <InstallGuideModal
            isInstalled={pwa.isInstalled}
            isInstallable={pwa.isInstallable}
            platform={pwa.platform}
            swReady={pwa.swReady}
            onInstall={pwa.install}
            onClose={() => setInstallModalOpen(false)}
          />
        )}
        {activeModal?.type === 'settings' && (
          <SettingsModal
            settings={settings}
            onSave={(next) => {
              syncSettingsThemeToStudio(next);
              showToast('Settings saved');
            }}
            onOpenThemeStudio={() => setThemeStudioOpen(true)}
            onClose={() => setActiveModal(null)}
          />
        )}
        <OfflineIndicator />
        {toast && (
          <div
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-3.5 py-1.5 rounded-md text-xs font-medium text-white shadow-lg no-print pointer-events-none"
            style={{ backgroundColor: 'var(--ss-primary-dark)' }}
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col">
      {/* Hidden file inputs */}
      <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv,.json" className="hidden" onChange={handleFileSelected} />
      <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelected} />

      {/* 1. Top Title Bar */}
      <TitleBar
        workbookName={workbook.name}
        saveStatus={saveStatus}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        theme={settings.theme}
        isFullscreen={isFullscreen}
        onRenameWorkbook={(name) => updateWorkbook((wb) => { wb.name = name; }, false, true)}
        onSave={handleSaveManual}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onPrint={() => setActiveModal({ type: 'printPreview' })}
        onNewWorkbook={() => createFromTemplateId('blank')}
        onToggleTheme={() => {
          const isCurrentlyDark = resolveIsDark(activeTheme);
          handleApplyTheme(isCurrentlyDark ? BUILT_IN_THEMES[0] : BUILT_IN_THEMES[2]);
        }}
        onToggleFullscreen={() => handleAction('toggleFullscreen')}
        onMinimizeRibbon={() => {
          const next = { ...settings, ribbonCollapsed: !settings.ribbonCollapsed };
          setSettings(next);
          saveSettingsToDB(next);
        }}
        onOpenFileMenu={() => setFileMenuOpen(true)}
        onGoHome={returnToWelcome}
        onOpenThemeStudio={() => setThemeStudioOpen(true)}
      />

      {/* 2 & 3. Ribbon Tabs + Ribbon Commands */}
      <Ribbon
        activeTab={activeTab}
        collapsed={settings.ribbonCollapsed}
        activeStyle={activeStyle}
        formatPainterActive={!!formatPainterStyle}
        showFormulas={showFormulas}
        showGridlines={activeSheet.showGridlines}
        showHeadings={activeSheet.showHeadings}
        showFormulaBar={settings.showFormulaBar}
        viewMode={viewMode}
        splitWindow={splitWindow}
        calcMode={workbook.calcMode}
        theme={settings.theme}
        settings={settings}
        activeSheet={activeSheet}
        onSelectTab={setActiveTab}
        onToggleCollapse={() => {
          const next = { ...settings, ribbonCollapsed: !settings.ribbonCollapsed };
          setSettings(next);
          saveSettingsToDB(next);
        }}
        onApplyStyle={applyStyle}
        onApplyBorder={applyBorder}
        onAction={handleAction}
      />

      {/* 4. Formula Bar */}
      {settings.showFormulaBar && (
        <FormulaBar
          nameBoxValue={
            primaryRange.startRow === primaryRange.endRow && primaryRange.startCol === primaryRange.endCol
              ? formatCellRef(selection.activeRow, selection.activeCol)
              : formatRangeRef(primaryRange)
          }
          formulaValue={formulaBarValue}
          isEditing={!!editingCell}
          errorValue={activeError}
          namedRanges={workbook.namedRanges}
          onNameBoxSubmit={(val) => {
            const matchedName = workbook.namedRanges.find((nr) => nr.name.toLowerCase() === val.toLowerCase());
            const targetRef = matchedName ? matchedName.ref : val;
            const rng = parseRangeRef(targetRef);
            if (rng) {
              setSelection({ activeRow: rng.startRow, activeCol: rng.startCol, ranges: [rng] });
            } else {
              const single = parseCellRef(targetRef);
              if (single) {
                setSelection({
                  activeRow: single.row,
                  activeCol: single.col,
                  ranges: [{ startRow: single.row, startCol: single.col, endRow: single.row, endCol: single.col }],
                });
              }
            }
          }}
          onFormulaFocus={() => {
            if (!editingCell) {
              startEdit(selection.activeRow, selection.activeCol);
            }
          }}
          onFormulaChange={(val) => {
            if (!editingCell) setEditingCell({ row: selection.activeRow, col: selection.activeCol });
            setEditingValue(val);
          }}
          onCommit={() => commitEdit('down')}
          onCancel={cancelEdit}
          onOpenInsertFunction={() => setActiveModal({ type: 'insertFunction' })}
          onJumpToNamedRange={(nr: NamedRange) => {
            const sheetMatch = nr.ref.match(/^'?([^'!]+)'?!/);
            if (sheetMatch) {
              const sh = workbook.sheets.find((s) => s.name === sheetMatch[1]);
              if (sh) updateWorkbook((wb) => { wb.activeSheetId = sh.id; }, false, true);
            }
            const rng = parseRangeRef(nr.ref);
            if (rng) setSelection({ activeRow: rng.startRow, activeCol: rng.startCol, ranges: [rng] });
          }}
        />
      )}

      {/* 5. Main Spreadsheet Grid Workspace */}
      <SmartGrid
        sheet={activeSheet}
        allSheets={workbook.sheets}
        selection={selection}
        clipboard={clipboard}
        viewMode={viewMode}
        zoom={zoom}
        showFormulas={showFormulas}
        darkMode={resolveIsDark(activeTheme)}
        defaultCurrency={settings.currencySymbol}
        defaultFontFamily={activeTheme.customization.fontFamily}
        defaultFontSize={activeTheme.customization.fontSize}
        gridlineColor={activeTheme.customization.gridlinesVisible ? activeTheme.colors.gridlineColor : 'transparent'}
        editingCell={editingCell}
        editingValue={editingValue}
        tracePrecedents={tracePrecedents}
        traceDependents={traceDependents}
        selectedObjectId={selectedObjectId}
        splitWindow={splitWindow}
        getCellValue={getCellValue}
        onSelectionChange={handleSelectionChange}
        onStartEdit={startEdit}
        onEditingValueChange={setEditingValue}
        onCommitEdit={commitEdit}
        onCancelEdit={cancelEdit}
        onResizeCol={(col, width) =>
          updateActiveSheet((sh) => { sh.colWidths[col] = width; }, false, true)
        }
        onResizeRow={(row, height) =>
          updateActiveSheet((sh) => { sh.rowHeights[row] = height; }, false, true)
        }
        onAutoFill={handleAutoFill}
        onMoveRange={handleMoveRange}
        onSelectObject={setSelectedObjectId}
        onUpdateObject={(id, patch) =>
          updateActiveSheet((sh) => {
            const idx = sh.objects.findIndex((o) => o.id === id);
            if (idx >= 0) sh.objects[idx] = { ...sh.objects[idx], ...patch } as FloatingObject;
          }, false, true)
        }
        onDeleteObject={(id) => {
          updateActiveSheet((sh) => {
            sh.objects = sh.objects.filter((o) => o.id !== id);
          }, true, true);
          setSelectedObjectId(null);
        }}
        onEditChart={(chart) => setActiveModal({ type: 'chartEditor', chart })}
        onContextAction={(act) => handleAction(act)}
        onOpenFilterMenu={(col, rect) => setFilterPopover({ col, rect })}
      />

      {/* 6. Sheet Tabs Bar */}
      <SheetTabs
        sheets={workbook.sheets}
        activeSheetId={activeSheet.id}
        onSelectSheet={(id) => {
          setEditingCell(null);
          setSelectedObjectId(null);
          updateWorkbook((wb) => { wb.activeSheetId = id; }, false, true);
        }}
        onAddSheet={() => {
          const nextNum = workbook.sheets.length + 1;
          const sh = createBlankSheet(`Sheet${nextNum}`);
          updateWorkbook((wb) => {
            wb.sheets.push(sh);
            wb.activeSheetId = sh.id;
          });
        }}
        onRenameSheet={(id, name) => {
          updateWorkbook((wb) => {
            const sh = wb.sheets.find((s) => s.id === id);
            if (sh) sh.name = name;
          });
        }}
        onDuplicateSheet={(id) => {
          updateWorkbook((wb) => {
            const src = wb.sheets.find((s) => s.id === id);
            if (!src) return;
            const dup = JSON.parse(JSON.stringify(src)) as SheetData;
            dup.id = uid('sh');
            dup.name = `${src.name} (Copy)`;
            wb.sheets.push(dup);
            wb.activeSheetId = dup.id;
          });
        }}
        onDeleteSheet={(id) => {
          if (workbook.sheets.length <= 1) return;
          updateWorkbook((wb) => {
            wb.sheets = wb.sheets.filter((s) => s.id !== id);
            if (wb.activeSheetId === id) wb.activeSheetId = wb.sheets[0].id;
          });
        }}
        onMoveSheet={(id, dir) => {
          updateWorkbook((wb) => {
            const idx = wb.sheets.findIndex((s) => s.id === id);
            const target = dir === 'left' ? idx - 1 : idx + 1;
            if (idx < 0 || target < 0 || target >= wb.sheets.length) return;
            const [moved] = wb.sheets.splice(idx, 1);
            wb.sheets.splice(target, 0, moved);
          }, false, true);
        }}
        onChangeTabColor={(id, color) => {
          updateWorkbook((wb) => {
            const sh = wb.sheets.find((s) => s.id === id);
            if (sh) sh.tabColor = color;
          }, false, true);
        }}
        onToggleHideSheet={(id, hide) => {
          updateWorkbook((wb) => {
            const sh = wb.sheets.find((s) => s.id === id);
            if (sh) sh.hidden = hide;
            if (hide && wb.activeSheetId === id) {
              const firstVisible = wb.sheets.find((s) => !s.hidden);
              if (firstVisible) wb.activeSheetId = firstVisible.id;
            }
          }, false, true);
        }}
      />

      {/* 7. Bottom Status Bar */}
      <StatusBar
        mode={activeSheet.protected ? 'Protected' : editingCell ? 'Edit' : 'Ready'}
        stats={selectionStats}
        viewMode={viewMode}
        zoom={zoom}
        onSetViewMode={setViewMode}
        onSetZoom={setZoom}
        onRunAccessibilityCheck={() => setActiveModal({ type: 'accessibility' })}
      />

      {/* Filter Dropdown Popover */}
      {filterPopover && activeSheet.filter && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setFilterPopover(null)} />
          <div
            className="fixed z-50 w-52 max-h-64 overflow-y-auto rounded border p-2 text-xs"
            style={{
              left: Math.min(filterPopover.rect.left, window.innerWidth - 220),
              top: filterPopover.rect.bottom + 4,
              backgroundColor: 'var(--ss-panel-bg)',
              borderColor: 'var(--ss-panel-border)',
              boxShadow: 'var(--ss-shadow)',
            }}
          >
            <div className="font-semibold mb-1.5 pb-1 border-b" style={{ borderColor: 'var(--ss-panel-border)' }}>
              Filter Column {colToLetter(filterPopover.col)}
            </div>
            <div className="flex gap-1 mb-2">
              <button
                onClick={() => { sortRange(filterPopover.col, 'asc', true); setFilterPopover(null); }}
                className="flex-1 py-1 rounded border hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                style={{ borderColor: 'var(--ss-panel-border)' }}
              >
                A → Z
              </button>
              <button
                onClick={() => { sortRange(filterPopover.col, 'desc', true); setFilterPopover(null); }}
                className="flex-1 py-1 rounded border hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                style={{ borderColor: 'var(--ss-panel-border)' }}
              >
                Z → A
              </button>
            </div>
            <div className="space-y-1 max-h-36 overflow-y-auto">
              {filterUniqueValues.map((val) => {
                const current = activeSheet.filter!.columnFilters[filterPopover.col];
                const checked = !current || current.includes(val);
                return (
                  <label key={val} className="flex items-center gap-2 cursor-pointer py-0.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        updateActiveSheet((sh) => {
                          if (!sh.filter) return;
                          const prev = sh.filter.columnFilters[filterPopover.col] || [...filterUniqueValues];
                          const next = checked ? prev.filter((x) => x !== val) : [...prev, val];
                          if (next.length === filterUniqueValues.length) delete sh.filter.columnFilters[filterPopover.col];
                          else sh.filter.columnFilters[filterPopover.col] = next;
                        }, false, true);
                      }}
                      className="accent-[var(--ss-primary)]"
                    />
                    <span className="truncate">{val || '(Blanks)'}</span>
                  </label>
                );
              })}
            </div>
            <button
              onClick={() => {
                updateActiveSheet((sh) => {
                  if (sh.filter) delete sh.filter.columnFilters[filterPopover.col];
                }, false, true);
                setFilterPopover(null);
              }}
              className="w-full mt-2 py-1 rounded border text-[11px] hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
              style={{ borderColor: 'var(--ss-panel-border)' }}
            >
              Clear Column Filter
            </button>
          </div>
        </>
      )}

      {/* File Menu Backstage */}
      {fileMenuOpen && (
        <FileBackstage
          currentWorkbook={workbook}
          recentWorkbooks={recentWorkbooks}
          onClose={() => setFileMenuOpen(false)}
          onNewTemplate={(tpl) => {
            const wb = createTemplateWorkbook(tpl);
            formulaEngine.syncWorkbook(wb);
            setWorkbook(wb);
            saveWorkbookToDB(wb);
            setCalcRevision((r) => r + 1);
            showToast(`Opened ${wb.name}`);
          }}
          onOpenWorkbook={async (id) => {
            const loaded = await getWorkbookFromDB(id);
            if (loaded) {
              formulaEngine.syncWorkbook(loaded);
              setWorkbook(loaded);
              localStorage.setItem('ss_active_wb_id', loaded.id);
              setCalcRevision((r) => r + 1);
              showToast(`Opened ${loaded.name}`);
            }
          }}
          onDeleteWorkbook={async (id) => {
            await deleteWorkbookFromDB(id);
            setRecentWorkbooks(await listWorkbooksFromDB());
            showToast('Deleted workbook');
          }}
          onDuplicateWorkbook={async (id) => {
            const src = await getWorkbookFromDB(id);
            if (!src) return;
            const dup: WorkbookData = {
              ...cloneWorkbook(src),
              id: uid('wb'),
              name: `${src.name} (Copy)`,
              updatedAt: Date.now(),
            };
            await saveWorkbookToDB(dup);
            setRecentWorkbooks(await listWorkbooksFromDB());
            showToast('Duplicated workbook');
          }}
          onSave={handleSaveManual}
          onSaveAs={async (newName) => {
            const copy: WorkbookData = {
              ...cloneWorkbook(workbook),
              id: uid('wb'),
              name: newName,
              updatedAt: Date.now(),
            };
            await saveWorkbookToDB(copy);
            setWorkbook(copy);
            setRecentWorkbooks(await listWorkbooksFromDB());
            showToast(`Saved as ${newName}`);
          }}
          onImportFile={() => fileInputRef.current?.click()}
          onExport={(fmt) => {
            if (fmt === 'xlsx') exportWorkbookXLSX(workbook, formulaEngine);
            else if (fmt === 'csv') exportSheetCSV(activeSheet, workbook.name, formulaEngine);
            else if (fmt === 'pdf') exportSheetPDF(activeSheet, workbook.name, formulaEngine, settings.currencySymbol);
            else exportWorkbookJSON(workbook);
            showToast(`Exported .${fmt.toUpperCase()} file`);
          }}
          onPrintPreview={() => setActiveModal({ type: 'printPreview' })}
          onPrint={() => window.print()}
          onShare={() => {
            navigator.clipboard?.writeText(JSON.stringify(workbook)).catch(() => {});
            showToast('Copied workbook JSON backup to clipboard');
          }}
          onOpenSettings={() => setActiveModal({ type: 'settings' })}
          onOpenThemeStudio={() => setThemeStudioOpen(true)}
          onCloseWorkbook={returnToWelcome}
          onGoHome={returnToWelcome}
        />
      )}

      {/* Active Modals */}
      {activeModal?.type === 'settings' && (
        <SettingsModal
          settings={settings}
          onSave={(next) => {
            syncSettingsThemeToStudio(next);
            showToast('Settings saved');
          }}
          onOpenThemeStudio={() => setThemeStudioOpen(true)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal?.type === 'find' || activeModal?.type === 'replace') && (
        <FindReplaceModal
          mode={activeModal.type}
          sheet={activeSheet}
          onJumpTo={(row, col) =>
            setSelection({
              activeRow: row,
              activeCol: col,
              ranges: [{ startRow: row, startCol: col, endRow: row, endCol: col }],
            })
          }
          onReplaceOne={(row, col, find, replace, matchCase) => {
            updateActiveSheet((sh) => {
              const k = cellKey(row, col);
              if (sh.cells[k]) {
                const re = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), matchCase ? 'g' : 'gi');
                sh.cells[k].raw = sh.cells[k].raw.replace(re, replace);
              }
            });
          }}
          onReplaceAll={(find, replace, matchCase) => {
            let count = 0;
            const re = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), matchCase ? 'g' : 'gi');
            updateActiveSheet((sh) => {
              Object.values(sh.cells).forEach((cell) => {
                if (cell?.raw && re.test(cell.raw)) {
                  cell.raw = cell.raw.replace(re, replace);
                  count++;
                }
              });
            });
            return count;
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'insertFunction' && (
        <InsertFunctionModal
          initialCategory={activeModal.category}
          onInsert={(tpl) => {
            setEditingCell({ row: selection.activeRow, col: selection.activeCol });
            setEditingValue(tpl);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'nameManager' && (
        <NameManagerModal
          namedRanges={workbook.namedRanges}
          activeSheet={activeSheet}
          selectedRange={primaryRange}
          onAdd={(name, ref) =>
            updateWorkbook((wb) => {
              wb.namedRanges.push({ id: uid('nr'), name, ref, sheetId: activeSheet.id });
            })
          }
          onDelete={(id) =>
            updateWorkbook((wb) => {
              wb.namedRanges = wb.namedRanges.filter((n) => n.id !== id);
            })
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'conditional' && (
        <ConditionalFormattingModal
          range={primaryRange}
          existingRules={activeSheet.conditionalRules}
          onAddRule={(rule) =>
            updateActiveSheet((sh) => { sh.conditionalRules.push(rule); }, true, true)
          }
          onDeleteRule={(id) =>
            updateActiveSheet((sh) => {
              sh.conditionalRules = sh.conditionalRules.filter((r) => r.id !== id);
            }, true, true)
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'validation' && (
        <DataValidationModal
          range={primaryRange}
          onSave={(rule) =>
            updateActiveSheet((sh) => { sh.validations.push(rule); }, true, true)
          }
          onClear={() =>
            updateActiveSheet((sh) => { sh.validations = []; }, true, true)
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'chartEditor' && (
        <ChartEditorModal
          chart={activeModal.chart}
          onSave={(patch) =>
            updateActiveSheet((sh) => {
              const idx = sh.objects.findIndex((o) => o.id === activeModal.chart.id);
              if (idx >= 0) sh.objects[idx] = { ...sh.objects[idx], ...patch } as ChartObject;
            }, true, true)
          }
          onDelete={() =>
            updateActiveSheet((sh) => {
              sh.objects = sh.objects.filter((o) => o.id !== activeModal.chart.id);
            }, true, true)
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'pageSetup' && (
        <PageSetupModal
          pageSetup={activeSheet.pageSetup}
          onSave={(ps) =>
            updateActiveSheet((sh) => { sh.pageSetup = ps; }, false, true)
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'formatCells' && (
        <FormatCellsModal
          style={activeStyle}
          onApply={applyStyle}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'size' && (
        <SizeModal
          row={selection.activeRow}
          col={selection.activeCol}
          currentHeight={activeSheet.rowHeights[selection.activeRow] ?? DEFAULT_ROW_HEIGHT}
          currentWidth={activeSheet.colWidths[selection.activeCol] ?? DEFAULT_COL_WIDTH}
          onSave={(h, w) =>
            updateActiveSheet((sh) => {
              sh.rowHeights[selection.activeRow] = h;
              sh.colWidths[selection.activeCol] = w;
            }, true, true)
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'comment' && (
        <CommentModal
          isNote={activeModal.isNote}
          cellRefLabel={formatCellRef(selection.activeRow, selection.activeCol)}
          initialAuthor={activeCell?.comment?.author || 'User'}
          initialText={activeCell?.comment?.text || ''}
          onSave={(author, text) =>
            updateActiveSheet((sh) => {
              const k = cellKey(selection.activeRow, selection.activeCol);
              sh.cells[k] = {
                ...(sh.cells[k] || { raw: '' }),
                comment: { author, text, createdAt: Date.now(), isNote: activeModal.isNote },
              };
            }, true, true)
          }
          onDelete={() =>
            updateActiveSheet((sh) => {
              const k = cellKey(selection.activeRow, selection.activeCol);
              if (sh.cells[k]) delete sh.cells[k].comment;
            }, true, true)
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'hyperlink' && (
        <HyperlinkModal
          initialUrl={activeCell?.hyperlink?.url || ''}
          initialLabel={activeCell?.hyperlink?.label || activeCell?.raw || ''}
          onSave={(url, label) =>
            updateActiveSheet((sh) => {
              const k = cellKey(selection.activeRow, selection.activeCol);
              sh.cells[k] = { ...(sh.cells[k] || { raw: label }), raw: label, hyperlink: { url, label } };
            }, true, true)
          }
          onRemove={() =>
            updateActiveSheet((sh) => {
              const k = cellKey(selection.activeRow, selection.activeCol);
              if (sh.cells[k]) delete sh.cells[k].hyperlink;
            }, true, true)
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'protectSheet' && (
        <ProtectSheetModal
          isProtected={!!activeSheet.protected}
          onProtect={async (pw) => {
            const hash = pw ? await sha256Hex(pw) : '';
            updateActiveSheet((sh) => {
              sh.protected = true;
              sh.passwordHash = hash;
            }, false, true);
            showToast('Worksheet protected');
          }}
          onUnprotect={async (pw) => {
            if (!activeSheet.passwordHash || (await sha256Hex(pw)) === activeSheet.passwordHash) {
              updateActiveSheet((sh) => {
                sh.protected = false;
                sh.passwordHash = undefined;
              }, false, true);
              showToast('Worksheet unprotected');
              return true;
            }
            return false;
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'customSort' && (
        <CustomSortModal
          range={primaryRange.endRow > primaryRange.startRow ? primaryRange : { startRow: 0, startCol: 0, endRow: 30, endCol: 8 }}
          onSort={sortRange}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'textToColumns' && (
        <TextToColumnsModal
          onApply={(delimiter) => {
            updateActiveSheet((sh) => {
              for (let r = primaryRange.startRow; r <= primaryRange.endRow; r++) {
                const raw = sh.cells[cellKey(r, primaryRange.startCol)]?.raw ?? '';
                if (!raw) continue;
                raw.split(delimiter).forEach((part, idx) => {
                  sh.cells[cellKey(r, primaryRange.startCol + idx)] = { raw: part.trim() };
                });
              }
            });
            showToast('Text split into columns');
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'pivot' && (
        <PivotTableModal
          sheet={activeSheet}
          range={primaryRange.endRow > primaryRange.startRow ? primaryRange : { startRow: 2, startCol: 0, endRow: 12, endCol: 6 }}
          onCreatePivot={(rowCol, valCol, agg) => {
            const rng = primaryRange.endRow > primaryRange.startRow ? primaryRange : { startRow: 2, startCol: 0, endRow: 12, endCol: 6 };
            const groups = new Map<string, number[]>();
            for (let r = rng.startRow + 1; r <= rng.endRow; r++) {
              const keyVal = String(getCellValue(activeSheet.id, r, rowCol) ?? activeSheet.cells[cellKey(r, rowCol)]?.raw ?? '');
              const numRaw = getCellValue(activeSheet.id, r, valCol) ?? activeSheet.cells[cellKey(r, valCol)]?.raw;
              const num = Number(numRaw);
              if (!keyVal) continue;
              if (!groups.has(keyVal)) groups.set(keyVal, []);
              if (Number.isFinite(num)) groups.get(keyVal)!.push(num);
            }
            const pivotSheet = createBlankSheet(`Pivot_${workbook.sheets.length + 1}`, '#0284c7');
            pivotSheet.colWidths = { 0: 170, 1: 140 };
            pivotSheet.cells[cellKey(0, 0)] = {
              raw: activeSheet.cells[cellKey(rng.startRow, rowCol)]?.raw || 'Category',
              style: { bold: true, color: '#ffffff', fillColor: '#107c41' },
            };
            pivotSheet.cells[cellKey(0, 1)] = {
              raw: `${agg.toUpperCase()} of ${activeSheet.cells[cellKey(rng.startRow, valCol)]?.raw || 'Value'}`,
              style: { bold: true, color: '#ffffff', fillColor: '#107c41', hAlign: 'right' },
            };
            let idx = 1;
            groups.forEach((vals, label) => {
              let out = 0;
              if (agg === 'count') out = vals.length;
              else if (agg === 'sum') out = vals.reduce((a, b) => a + b, 0);
              else if (agg === 'avg') out = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
              else if (agg === 'max') out = vals.length ? Math.max(...vals) : 0;
              else if (agg === 'min') out = vals.length ? Math.min(...vals) : 0;
              pivotSheet.cells[cellKey(idx, 0)] = { raw: label };
              pivotSheet.cells[cellKey(idx, 1)] = { raw: String(Math.round(out * 100) / 100), style: { hAlign: 'right', numberFormat: agg === 'count' ? 'general' : 'number' } };
              idx++;
            });
            pivotSheet.cells[cellKey(idx, 0)] = { raw: 'Grand Total', style: { bold: true, fillColor: '#e6f4ec' } };
            pivotSheet.cells[cellKey(idx, 1)] = { raw: `=SUM(B2:B${idx})`, style: { bold: true, fillColor: '#e6f4ec', hAlign: 'right', numberFormat: 'number' } };
            updateWorkbook((wb) => {
              wb.sheets.push(pivotSheet);
              wb.activeSheetId = pivotSheet.id;
            });
            showToast('Created PivotTable worksheet');
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'errorCheck' && (
        <ErrorCheckModal
          errors={formulaEngine.getSheetErrorList(activeSheet)}
          onJump={(row, col) =>
            setSelection({
              activeRow: row,
              activeCol: col,
              ranges: [{ startRow: row, startCol: col, endRow: row, endCol: col }],
            })
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'accessibility' && (
        <AccessibilityModal sheet={activeSheet} onClose={() => setActiveModal(null)} />
      )}

      {activeModal?.type === 'printPreview' && (
        <PrintPreviewModal
          sheet={activeSheet}
          workbookName={workbook.name}
          getCellValue={getCellValue}
          defaultCurrency={settings.currencySymbol}
          onPrint={() => window.print()}
          onExportPDF={() => exportSheetPDF(activeSheet, workbook.name, formulaEngine, settings.currencySymbol)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'help' && (
        <HelpModal tab={activeModal.tab} onClose={() => setActiveModal(null)} />
      )}

      {/* Theme Studio Overlay */}
      {themeStudioOpen && (
        <ThemeStudio
          activeTheme={activeTheme}
          customThemes={customThemes}
          onApplyTheme={handleApplyTheme}
          onSaveCustomTheme={handleSaveCustomTheme}
          onDeleteCustomTheme={handleDeleteCustomTheme}
          onClose={() => setThemeStudioOpen(false)}
          onToast={showToast}
        />
      )}

      {/* PWA Install Guide */}
      {installModalOpen && (
        <InstallGuideModal
          isInstalled={pwa.isInstalled}
          isInstallable={pwa.isInstallable}
          platform={pwa.platform}
          swReady={pwa.swReady}
          onInstall={pwa.install}
          onClose={() => setInstallModalOpen(false)}
        />
      )}

      <OfflineIndicator />

      {/* Subtle transient toast */}
      {toast && (
        <div
          className="fixed bottom-11 left-1/2 -translate-x-1/2 z-[70] px-3.5 py-1.5 rounded-md text-xs font-medium text-white shadow-lg no-print pointer-events-none"
          style={{ backgroundColor: 'var(--ss-primary-dark)' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
