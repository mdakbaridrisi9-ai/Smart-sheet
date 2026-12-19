import React, { useMemo, useState } from 'react';
import { X, Search, AlertCircle, CheckCircle2, Printer, Trash2, Palette } from 'lucide-react';
import {
  AppSettings,
  CellRange,
  CellStyle,
  ChartObject,
  ChartType,
  ConditionalRule,
  ConditionalRuleType,
  DataValidationRule,
  NamedRange,
  NumberFormatType,
  PageSetup,
  SheetData,
  ThemeMode,
} from '../types/spreadsheet';
import { FUNCTION_LIBRARY } from '../engine/formulaEngine';
import { cellKey, colToLetter, formatCellValue, formatRangeRef, parseCellKey, uid } from '../utils/cellRef';
import { BrandLogo } from './BrandLogo';
import { DEFAULT_SETTINGS } from '../storage/workbookDB';

export const ModalShell: React.FC<{
  title: string;
  onClose: () => void;
  width?: string;
  children: React.ReactNode;
}> = ({ title, onClose, width = 'max-w-lg', children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[1px]" onClick={onClose}>
    <div
      onClick={(e) => e.stopPropagation()}
      className={`w-full ${width} max-h-[88vh] flex flex-col rounded-lg border overflow-hidden`}
      style={{
        backgroundColor: 'var(--ss-panel-bg)',
        borderColor: 'var(--ss-panel-border)',
        color: 'var(--ss-panel-text)',
        boxShadow: 'var(--ss-shadow)',
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b shrink-0" style={{ borderColor: 'var(--ss-panel-border)' }}>
        <h3 className="text-sm font-bold">{title}</h3>
        <button onClick={onClose} className="p-1 rounded hover:bg-[var(--ss-ribbon-hover)] cursor-pointer" title="Close">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 overflow-y-auto flex-1 text-xs">{children}</div>
    </div>
  </div>
);

const inputCls = 'w-full px-2.5 py-1.5 rounded border text-xs outline-none focus:border-[var(--ss-primary)]';
const inputStyle = {
  backgroundColor: 'var(--ss-input-bg)',
  borderColor: 'var(--ss-input-border)',
  color: 'var(--ss-cell-text)',
};
const primaryBtn = 'px-4 py-1.5 rounded text-xs font-semibold text-white cursor-pointer';
const secondaryBtn = 'px-3.5 py-1.5 rounded text-xs font-medium border cursor-pointer hover:bg-[var(--ss-ribbon-hover)]';

/* ============ SETTINGS MODAL ============ */
export const SettingsModal: React.FC<{
  settings: AppSettings;
  onSave: (next: AppSettings) => void;
  onOpenThemeStudio?: () => void;
  onClose: () => void;
}> = ({ settings, onSave, onOpenThemeStudio, onClose }) => {
  const [draft, setDraft] = useState<AppSettings>({ ...settings });
  return (
    <ModalShell title="SMART SHEET Settings" onClose={onClose} width="max-w-xl">
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="font-semibold">Application Theme</label>
            {onOpenThemeStudio && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenThemeStudio();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold ss-btn-primary cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5" /> Open Theme Studio
              </button>
            )}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {(
              [
                ['green', 'Green', '#107c41'],
                ['dark', 'Dark', '#1b2420'],
                ['blue', 'Blue', '#185abd'],
                ['purple', 'Purple', '#6b3fa0'],
                ['custom', 'Custom', draft.customPrimary],
              ] as [ThemeMode, string, string][]
            ).map(([t, label, swatch]) => (
              <button
                key={t}
                onClick={() => setDraft({ ...draft, theme: t })}
                className="flex flex-col items-center gap-1 p-2 rounded border cursor-pointer"
                style={{
                  borderColor: draft.theme === t ? 'var(--ss-primary)' : 'var(--ss-panel-border)',
                  backgroundColor: draft.theme === t ? 'var(--ss-primary-soft)' : 'transparent',
                }}
              >
                <span className="w-6 h-6 rounded-full border border-black/15" style={{ backgroundColor: swatch }} />
                <span className="text-[11px] font-medium">{label}</span>
              </button>
            ))}
          </div>
          {draft.theme === 'custom' && (
            <div className="grid grid-cols-2 gap-3 mt-3">
              <label className="flex items-center justify-between border rounded px-2.5 py-1.5" style={{ borderColor: 'var(--ss-panel-border)' }}>
                <span>Primary Color</span>
                <input type="color" value={draft.customPrimary} onChange={(e) => setDraft({ ...draft, customPrimary: e.target.value })} />
              </label>
              <label className="flex items-center justify-between border rounded px-2.5 py-1.5" style={{ borderColor: 'var(--ss-panel-border)' }}>
                <span>Ribbon Surface</span>
                <input type="color" value={draft.customRibbonBg} onChange={(e) => setDraft({ ...draft, customRibbonBg: e.target.value })} />
              </label>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">Default Font Family</label>
            <select value={draft.fontFamily} onChange={(e) => setDraft({ ...draft, fontFamily: e.target.value })} className={inputCls} style={inputStyle}>
              {['Plus Jakarta Sans', 'Arial', 'Calibri', 'Georgia', 'Verdana', 'IBM Plex Mono'].map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Default Font Size (px)</label>
            <input type="number" min={9} max={24} value={draft.fontSize} onChange={(e) => setDraft({ ...draft, fontSize: Number(e.target.value) })} className={inputCls} style={inputStyle} />
          </div>
          <div>
            <label className="block font-semibold mb-1">Currency Symbol</label>
            <select value={draft.currencySymbol} onChange={(e) => setDraft({ ...draft, currencySymbol: e.target.value })} className={inputCls} style={inputStyle}>
              <option value="$">$ (USD)</option>
              <option value="€">€ (EUR)</option>
              <option value="£">£ (GBP)</option>
              <option value="₹">₹ (INR)</option>
              <option value="¥">¥ (JPY)</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Language</label>
            <select value={draft.language} onChange={(e) => setDraft({ ...draft, language: e.target.value as 'en' })} className={inputCls} style={inputStyle}>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="hi">हिन्दी</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Gridline Color</label>
            <input type="color" value={draft.gridlineColor} onChange={(e) => setDraft({ ...draft, gridlineColor: e.target.value })} className="w-full h-8 rounded border cursor-pointer" style={inputStyle} />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer pb-1.5">
              <input type="checkbox" checked={draft.autoSave} onChange={(e) => setDraft({ ...draft, autoSave: e.target.checked })} className="accent-[var(--ss-primary)]" />
              <span className="font-semibold">AutoSave to IndexedDB</span>
            </label>
          </div>
        </div>

        <div className="p-3 rounded border flex items-center justify-between" style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-ribbon-bg)' }}>
          <div className="flex items-center gap-3">
            <BrandLogo inverted={false} size={26} />
            <div>
              <div className="text-[11px] opacity-70">Create • Calculate • Organize • Analyze</div>
              <div className="text-[10px] opacity-55">Local-first spreadsheet engine · IndexedDB + Built-in Formula Engine + SheetJS</div>
            </div>
          </div>
          <button
            onClick={() => setDraft({ ...DEFAULT_SETTINGS })}
            className={secondaryBtn}
            style={{ borderColor: 'var(--ss-panel-border)' }}
          >
            Reset Defaults
          </button>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={onClose} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Cancel</button>
          <button
            onClick={() => { onSave(draft); onClose(); }}
            className={primaryBtn}
            style={{ backgroundColor: 'var(--ss-primary)' }}
          >
            Apply Settings
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ============ FIND & REPLACE MODAL ============ */
export const FindReplaceModal: React.FC<{
  mode: 'find' | 'replace';
  sheet: SheetData;
  onJumpTo: (row: number, col: number) => void;
  onReplaceAll: (find: string, replace: string, matchCase: boolean) => number;
  onReplaceOne: (row: number, col: number, find: string, replace: string, matchCase: boolean) => void;
  onClose: () => void;
}> = ({ mode, sheet, onJumpTo, onReplaceAll, onReplaceOne, onClose }) => {
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [status, setStatus] = useState('');
  const [cursor, setCursor] = useState(0);

  const matches = useMemo(() => {
    if (!query) return [];
    const q = matchCase ? query : query.toLowerCase();
    const list: { row: number; col: number }[] = [];
    Object.entries(sheet.cells).forEach(([k, cell]) => {
      if (!cell?.raw) return;
      const hay = matchCase ? cell.raw : cell.raw.toLowerCase();
      if (hay.includes(q)) list.push(parseCellKey(k));
    });
    return list;
  }, [query, matchCase, sheet.cells]);

  const findNext = () => {
    if (matches.length === 0) {
      setStatus('No matches found.');
      return;
    }
    const idx = cursor % matches.length;
    onJumpTo(matches[idx].row, matches[idx].col);
    setStatus(`Match ${idx + 1} of ${matches.length} (${colToLetter(matches[idx].col)}${matches[idx].row + 1})`);
    setCursor(idx + 1);
  };

  return (
    <ModalShell title={mode === 'replace' ? 'Find & Replace' : 'Find in Sheet'} onClose={onClose} width="max-w-md">
      <div className="space-y-3">
        <div>
          <label className="block font-semibold mb-1">Find what</label>
          <input autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setCursor(0); }} onKeyDown={(e) => e.key === 'Enter' && findNext()} className={inputCls} style={inputStyle} placeholder="Text, number, or formula..." />
        </div>
        {mode === 'replace' && (
          <div>
            <label className="block font-semibold mb-1">Replace with</label>
            <input value={replacement} onChange={(e) => setReplacement(e.target.value)} className={inputCls} style={inputStyle} />
          </div>
        )}
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={matchCase} onChange={(e) => setMatchCase(e.target.checked)} className="accent-[var(--ss-primary)]" />
          <span>Match case</span>
        </label>
        {status && <div className="text-[11px] font-medium" style={{ color: 'var(--ss-primary)' }}>{status}</div>}
        <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={findNext} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Find Next</button>
          {mode === 'replace' && (
            <>
              <button
                onClick={() => {
                  if (matches.length === 0) return;
                  const target = matches[Math.max(0, (cursor - 1) % matches.length)];
                  onReplaceOne(target.row, target.col, query, replacement, matchCase);
                  setStatus('Replaced 1 occurrence.');
                }}
                className={secondaryBtn}
                style={{ borderColor: 'var(--ss-panel-border)' }}
              >
                Replace
              </button>
              <button
                onClick={() => {
                  const count = onReplaceAll(query, replacement, matchCase);
                  setStatus(`Replaced ${count} occurrence(s).`);
                }}
                className={primaryBtn}
                style={{ backgroundColor: 'var(--ss-primary)' }}
              >
                Replace All
              </button>
            </>
          )}
        </div>
      </div>
    </ModalShell>
  );
};

/* ============ INSERT FUNCTION MODAL ============ */
export const InsertFunctionModal: React.FC<{
  initialCategory?: string;
  onInsert: (formulaTemplate: string) => void;
  onClose: () => void;
}> = ({ initialCategory = 'All', onInsert, onClose }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const categories = ['All', 'Mathematical', 'Statistical', 'Logical', 'Conditional', 'Lookup', 'Text', 'Date & Time'];

  const filtered = FUNCTION_LIBRARY.filter((fn) => {
    const matchCat = category === 'All' || fn.category === category;
    const matchQ = !search || fn.name.toLowerCase().includes(search.toLowerCase()) || fn.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  const [selected, setSelected] = useState(filtered[0] || FUNCTION_LIBRARY[0]);

  return (
    <ModalShell title="Insert Function (fx)" onClose={onClose} width="max-w-2xl">
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 opacity-50" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search functions (e.g. SUMIF, XLOOKUP)..." className={`${inputCls} pl-8`} style={inputStyle} />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputCls} sm:w-44`} style={inputStyle}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="border rounded h-52 overflow-y-auto divide-y" style={{ borderColor: 'var(--ss-panel-border)' }}>
          {filtered.map((fn) => (
            <button
              key={fn.name}
              onClick={() => setSelected(fn)}
              onDoubleClick={() => { onInsert(`=${fn.name}(`); onClose(); }}
              className="w-full text-left px-3 py-2 flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--ss-ribbon-hover)]"
              style={{ backgroundColor: selected?.name === fn.name ? 'var(--ss-primary-soft)' : undefined }}
            >
              <div>
                <span className="font-mono-num font-bold" style={{ color: 'var(--ss-primary)' }}>{fn.name}</span>
                <span className="ml-2 text-[10px] opacity-60">{fn.category}</span>
              </div>
              <span className="opacity-70 truncate max-w-[300px]">{fn.description}</span>
            </button>
          ))}
        </div>

        {selected && (
          <div className="p-3 rounded border" style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-ribbon-bg)' }}>
            <div className="font-mono-num font-bold mb-1" style={{ color: 'var(--ss-primary)' }}>{selected.syntax}</div>
            <div className="opacity-80 mb-1">{selected.description}</div>
            <div className="font-mono-num text-[11px] opacity-65">Example: {selected.example}</div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button onClick={onClose} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Cancel</button>
          <button
            onClick={() => {
              if (selected) {
                onInsert(`=${selected.name}(`);
                onClose();
              }
            }}
            className={primaryBtn}
            style={{ backgroundColor: 'var(--ss-primary)' }}
          >
            Insert Function
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ============ NAME MANAGER MODAL ============ */
export const NameManagerModal: React.FC<{
  namedRanges: NamedRange[];
  activeSheet: SheetData;
  selectedRange: CellRange;
  onAdd: (name: string, ref: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}> = ({ namedRanges, activeSheet, selectedRange, onAdd, onDelete, onClose }) => {
  const [name, setName] = useState('');
  const [ref, setRef] = useState(`${activeSheet.name}!${formatRangeRef(selectedRange)}`);

  return (
    <ModalShell title="Name Manager" onClose={onClose} width="max-w-lg">
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (e.g. Sales_Total)" className={`${inputCls} sm:col-span-2`} style={inputStyle} />
          <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Sheet1!A1:A10" className={`${inputCls} sm:col-span-2 font-mono-num`} style={inputStyle} />
          <button
            onClick={() => {
              if (name.trim() && ref.trim()) {
                onAdd(name.trim(), ref.trim());
                setName('');
              }
            }}
            className={primaryBtn}
            style={{ backgroundColor: 'var(--ss-primary)' }}
          >
            Define
          </button>
        </div>

        <div className="border rounded divide-y max-h-56 overflow-y-auto" style={{ borderColor: 'var(--ss-panel-border)' }}>
          {namedRanges.length === 0 ? (
            <div className="p-4 text-center opacity-60">No named ranges defined yet.</div>
          ) : (
            namedRanges.map((nr) => (
              <div key={nr.id} className="flex items-center justify-between px-3 py-2">
                <div>
                  <span className="font-semibold font-mono-num">{nr.name}</span>
                  <span className="ml-2 opacity-65 font-mono-num">{nr.ref}</span>
                </div>
                <button onClick={() => onDelete(nr.id)} className="p-1 text-red-600 hover:bg-red-500/10 rounded cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </ModalShell>
  );
};

/* ============ CONDITIONAL FORMATTING MODAL ============ */
export const ConditionalFormattingModal: React.FC<{
  range: CellRange;
  existingRules: ConditionalRule[];
  onAddRule: (rule: ConditionalRule) => void;
  onDeleteRule: (id: string) => void;
  onClose: () => void;
}> = ({ range, existingRules, onAddRule, onDeleteRule, onClose }) => {
  const [type, setType] = useState<ConditionalRuleType>('dataBar');
  const [val1, setVal1] = useState('100');
  const [val2, setVal2] = useState('500');
  const [fillColor, setFillColor] = useState('#dcfce7');
  const [textColor, setTextColor] = useState('#166534');
  const [barColor, setBarColor] = useState('#22a35d');

  return (
    <ModalShell title={`Conditional Formatting (${formatRangeRef(range)})`} onClose={onClose}>
      <div className="space-y-3">
        <div>
          <label className="block font-semibold mb-1">Rule Type</label>
          <select value={type} onChange={(e) => setType(e.target.value as ConditionalRuleType)} className={inputCls} style={inputStyle}>
            <option value="dataBar">Data Bars (inline horizontal bars)</option>
            <option value="colorScale">Color Scale (Green + / Red -)</option>
            <option value="negativeRed">Highlight Negative Numbers Red</option>
            <option value="gt">Greater Than Value</option>
            <option value="lt">Less Than Value</option>
            <option value="between">Between Two Values</option>
            <option value="eq">Equal To</option>
            <option value="contains">Text Contains</option>
          </select>
        </div>

        {(type === 'gt' || type === 'lt' || type === 'between' || type === 'eq' || type === 'contains') && (
          <div className="grid grid-cols-2 gap-2">
            <input value={val1} onChange={(e) => setVal1(e.target.value)} placeholder="Value 1" className={inputCls} style={inputStyle} />
            {type === 'between' && <input value={val2} onChange={(e) => setVal2(e.target.value)} placeholder="Value 2" className={inputCls} style={inputStyle} />}
          </div>
        )}

        {type === 'dataBar' ? (
          <label className="flex items-center justify-between border rounded px-3 py-1.5" style={{ borderColor: 'var(--ss-panel-border)' }}>
            <span>Bar Color</span>
            <input type="color" value={barColor} onChange={(e) => setBarColor(e.target.value)} />
          </label>
        ) : type !== 'colorScale' ? (
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between border rounded px-3 py-1.5" style={{ borderColor: 'var(--ss-panel-border)' }}>
              <span>Fill Color</span>
              <input type="color" value={fillColor} onChange={(e) => setFillColor(e.target.value)} />
            </label>
            <label className="flex items-center justify-between border rounded px-3 py-1.5" style={{ borderColor: 'var(--ss-panel-border)' }}>
              <span>Text Color</span>
              <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} />
            </label>
          </div>
        ) : null}

        <button
          onClick={() => {
            onAddRule({
              id: uid('cf'),
              range,
              type,
              value1: val1,
              value2: val2,
              fillColor,
              textColor,
              barColor,
            });
          }}
          className={primaryBtn}
          style={{ backgroundColor: 'var(--ss-primary)' }}
        >
          Add Rule to {formatRangeRef(range)}
        </button>

        <div className="pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <div className="font-semibold mb-1.5">Active Rules ({existingRules.length})</div>
          {existingRules.length === 0 ? (
            <div className="opacity-60">No conditional formatting rules on this sheet.</div>
          ) : (
            <div className="space-y-1 max-h-36 overflow-y-auto">
              {existingRules.map((r) => (
                <div key={r.id} className="flex items-center justify-between px-2.5 py-1.5 rounded border" style={{ borderColor: 'var(--ss-panel-border)' }}>
                  <span className="font-mono-num">{r.type} · {formatRangeRef(r.range)}</span>
                  <button onClick={() => onDeleteRule(r.id)} className="text-red-600 hover:underline cursor-pointer">Remove</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
};

/* ============ DATA VALIDATION MODAL ============ */
export const DataValidationModal: React.FC<{
  range: CellRange;
  onSave: (rule: DataValidationRule) => void;
  onClear: () => void;
  onClose: () => void;
}> = ({ range, onSave, onClear, onClose }) => {
  const [type, setType] = useState<'list' | 'number' | 'textLength'>('list');
  const [listStr, setListStr] = useState('Approved, Pending, Rejected');
  const [min, setMin] = useState('0');
  const [max, setMax] = useState('100');
  const [errorMsg, setErrorMsg] = useState('Value does not match validation criteria.');

  return (
    <ModalShell title={`Data Validation (${formatRangeRef(range)})`} onClose={onClose}>
      <div className="space-y-3">
        <div>
          <label className="block font-semibold mb-1">Allow</label>
          <select value={type} onChange={(e) => setType(e.target.value as 'list')} className={inputCls} style={inputStyle}>
            <option value="list">Dropdown List</option>
            <option value="number">Number Range</option>
            <option value="textLength">Text Length</option>
          </select>
        </div>

        {type === 'list' ? (
          <div>
            <label className="block font-semibold mb-1">Source Items (comma-separated)</label>
            <input value={listStr} onChange={(e) => setListStr(e.target.value)} className={inputCls} style={inputStyle} />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Minimum</label>
              <input value={min} onChange={(e) => setMin(e.target.value)} className={inputCls} style={inputStyle} />
            </div>
            <div>
              <label className="block font-semibold mb-1">Maximum</label>
              <input value={max} onChange={(e) => setMax(e.target.value)} className={inputCls} style={inputStyle} />
            </div>
          </div>
        )}

        <div>
          <label className="block font-semibold mb-1">Error Alert Message</label>
          <input value={errorMsg} onChange={(e) => setErrorMsg(e.target.value)} className={inputCls} style={inputStyle} />
        </div>

        <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={() => { onClear(); onClose(); }} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Clear Validation</button>
          <button
            onClick={() => {
              onSave({
                id: uid('dv'),
                range,
                type,
                operator: 'between',
                values: type === 'list' ? listStr.split(',').map((s) => s.trim()).filter(Boolean) : [min, max],
                errorMessage: errorMsg,
                showDropdown: type === 'list',
              });
              onClose();
            }}
            className={primaryBtn}
            style={{ backgroundColor: 'var(--ss-primary)' }}
          >
            Save Rule
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ============ CHART EDITOR MODAL ============ */
export const ChartEditorModal: React.FC<{
  chart: ChartObject;
  onSave: (patch: Partial<ChartObject>) => void;
  onDelete: () => void;
  onClose: () => void;
}> = ({ chart, onSave, onDelete, onClose }) => {
  const [title, setTitle] = useState(chart.title);
  const [chartType, setChartType] = useState<ChartType>(chart.chartType);
  const [range, setRange] = useState(chart.range);
  const [palette, setPalette] = useState<ChartObject['palette']>(chart.palette);
  const [legendPosition, setLegendPosition] = useState<ChartObject['legendPosition']>(chart.legendPosition);
  const [width, setWidth] = useState(chart.width);
  const [height, setHeight] = useState(chart.height);

  return (
    <ModalShell title="Edit Chart" onClose={onClose} width="max-w-md">
      <div className="space-y-3">
        <div>
          <label className="block font-semibold mb-1">Chart Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} style={inputStyle} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block font-semibold mb-1">Chart Type</label>
            <select value={chartType} onChange={(e) => setChartType(e.target.value as ChartType)} className={inputCls} style={inputStyle}>
              <option value="column">Column Chart</option>
              <option value="bar">Bar Chart</option>
              <option value="line">Line Chart</option>
              <option value="pie">Pie Chart</option>
              <option value="doughnut">Doughnut Chart</option>
              <option value="area">Area Chart</option>
              <option value="scatter">Scatter Chart</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Data Range</label>
            <input value={range} onChange={(e) => setRange(e.target.value.toUpperCase())} className={`${inputCls} font-mono-num`} style={inputStyle} placeholder="A4:D9" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Color Palette</label>
            <select value={palette} onChange={(e) => setPalette(e.target.value as ChartObject['palette'])} className={inputCls} style={inputStyle}>
              <option value="green">Emerald Green</option>
              <option value="ocean">Ocean Blue</option>
              <option value="sunset">Sunset Amber</option>
              <option value="violet">Royal Violet</option>
              <option value="monochrome">Monochrome Slate</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Legend Position</label>
            <select value={legendPosition} onChange={(e) => setLegendPosition(e.target.value as ChartObject['legendPosition'])} className={inputCls} style={inputStyle}>
              <option value="bottom">Bottom</option>
              <option value="top">Top</option>
              <option value="left">Left</option>
              <option value="right">Right</option>
              <option value="none">Hidden</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Width (px)</label>
            <input type="number" min={180} max={960} value={width} onChange={(e) => setWidth(Number(e.target.value))} className={inputCls} style={inputStyle} />
          </div>
          <div>
            <label className="block font-semibold mb-1">Height (px)</label>
            <input type="number" min={140} max={700} value={height} onChange={(e) => setHeight(Number(e.target.value))} className={inputCls} style={inputStyle} />
          </div>
        </div>
        <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={() => { onDelete(); onClose(); }} className="px-3 py-1.5 rounded text-xs font-semibold text-red-600 border border-red-300 hover:bg-red-500/10 cursor-pointer">Delete Chart</button>
          <button
            onClick={() => {
              onSave({ title, chartType, range, palette, legendPosition, width, height });
              onClose();
            }}
            className={primaryBtn}
            style={{ backgroundColor: 'var(--ss-primary)' }}
          >
            Update Chart
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ============ PAGE SETUP MODAL ============ */
export const PageSetupModal: React.FC<{
  pageSetup: PageSetup;
  onSave: (ps: PageSetup) => void;
  onClose: () => void;
}> = ({ pageSetup, onSave, onClose }) => {
  const [draft, setDraft] = useState<PageSetup>({ ...pageSetup });
  return (
    <ModalShell title="Page Layout & Setup" onClose={onClose}>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">Orientation</label>
            <select value={draft.orientation} onChange={(e) => setDraft({ ...draft, orientation: e.target.value as 'portrait' })} className={inputCls} style={inputStyle}>
              <option value="landscape">Landscape</option>
              <option value="portrait">Portrait</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Paper Size</label>
            <select value={draft.paperSize} onChange={(e) => setDraft({ ...draft, paperSize: e.target.value as 'A4' })} className={inputCls} style={inputStyle}>
              <option value="A4">A4</option>
              <option value="Letter">Letter</option>
              <option value="Legal">Legal</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Margins</label>
            <select value={draft.margins} onChange={(e) => setDraft({ ...draft, margins: e.target.value as 'normal' })} className={inputCls} style={inputStyle}>
              <option value="normal">Normal</option>
              <option value="narrow">Narrow</option>
              <option value="wide">Wide</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Scale to Fit (%)</label>
            <input type="number" min={50} max={200} value={draft.scaleToFit} onChange={(e) => setDraft({ ...draft, scaleToFit: Number(e.target.value) })} className={inputCls} style={inputStyle} />
          </div>
        </div>
        <div>
          <label className="block font-semibold mb-1">Header Text</label>
          <input value={draft.headerText} onChange={(e) => setDraft({ ...draft, headerText: e.target.value })} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className="block font-semibold mb-1">Footer Text</label>
          <input value={draft.footerText} onChange={(e) => setDraft({ ...draft, footerText: e.target.value })} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className="block font-semibold mb-1">Print Area (optional)</label>
          <input value={draft.printArea || ''} onChange={(e) => setDraft({ ...draft, printArea: e.target.value })} placeholder="e.g. A1:H20" className={`${inputCls} font-mono-num`} style={inputStyle} />
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={draft.printGridlines} onChange={(e) => setDraft({ ...draft, printGridlines: e.target.checked })} className="accent-[var(--ss-primary)]" />
            <span>Print Gridlines</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <span>Sheet Background:</span>
            <input type="color" value={draft.backgroundColor || '#ffffff'} onChange={(e) => setDraft({ ...draft, backgroundColor: e.target.value })} />
          </label>
          {draft.backgroundColor && (
            <button onClick={() => setDraft({ ...draft, backgroundColor: undefined })} className="underline text-[11px] cursor-pointer">Clear BG</button>
          )}
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={onClose} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Cancel</button>
          <button onClick={() => { onSave(draft); onClose(); }} className={primaryBtn} style={{ backgroundColor: 'var(--ss-primary)' }}>Save Layout</button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ============ SIMPLE UTILITY MODALS ============ */
export const FormatCellsModal: React.FC<{
  style: CellStyle;
  onApply: (patch: Partial<CellStyle>) => void;
  onClose: () => void;
}> = ({ style, onApply, onClose }) => {
  const [draft, setDraft] = useState<CellStyle>({ ...style });
  return (
    <ModalShell title="Format Cells" onClose={onClose}>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">Number Format</label>
            <select value={draft.numberFormat || 'general'} onChange={(e) => setDraft({ ...draft, numberFormat: e.target.value as NumberFormatType })} className={inputCls} style={inputStyle}>
              <option value="general">General</option>
              <option value="number">Number</option>
              <option value="currency">Currency</option>
              <option value="accounting">Accounting</option>
              <option value="percentage">Percentage</option>
              <option value="date">Date</option>
              <option value="time">Time</option>
              <option value="fraction">Fraction</option>
              <option value="scientific">Scientific</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Decimal Places</label>
            <input type="number" min={0} max={8} value={draft.decimals ?? 2} onChange={(e) => setDraft({ ...draft, decimals: Number(e.target.value) })} className={inputCls} style={inputStyle} />
          </div>
          <div>
            <label className="block font-semibold mb-1">Horizontal Align</label>
            <select value={draft.hAlign || 'left'} onChange={(e) => setDraft({ ...draft, hAlign: e.target.value as 'left' })} className={inputCls} style={inputStyle}>
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Rotation (deg)</label>
            <input type="number" min={-90} max={90} value={draft.rotation || 0} onChange={(e) => setDraft({ ...draft, rotation: Number(e.target.value) })} className={inputCls} style={inputStyle} />
          </div>
          <label className="flex items-center justify-between border rounded px-2.5 py-1.5" style={{ borderColor: 'var(--ss-panel-border)' }}>
            <span>Text Color</span>
            <input type="color" value={draft.color || '#151a17'} onChange={(e) => setDraft({ ...draft, color: e.target.value })} />
          </label>
          <label className="flex items-center justify-between border rounded px-2.5 py-1.5" style={{ borderColor: 'var(--ss-panel-border)' }}>
            <span>Fill Color</span>
            <input type="color" value={draft.fillColor || '#ffffff'} onChange={(e) => setDraft({ ...draft, fillColor: e.target.value })} />
          </label>
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={onClose} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Cancel</button>
          <button onClick={() => { onApply(draft); onClose(); }} className={primaryBtn} style={{ backgroundColor: 'var(--ss-primary)' }}>Apply Format</button>
        </div>
      </div>
    </ModalShell>
  );
};

export const SizeModal: React.FC<{
  row: number;
  col: number;
  currentHeight: number;
  currentWidth: number;
  onSave: (height: number, width: number) => void;
  onClose: () => void;
}> = ({ row, col, currentHeight, currentWidth, onSave, onClose }) => {
  const [h, setH] = useState(currentHeight);
  const [w, setW] = useState(currentWidth);
  return (
    <ModalShell title={`Size — Row ${row + 1} / Column ${colToLetter(col)}`} onClose={onClose} width="max-w-sm">
      <div className="space-y-3">
        <div>
          <label className="block font-semibold mb-1">Row Height (px)</label>
          <input type="number" min={18} max={300} value={h} onChange={(e) => setH(Number(e.target.value))} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className="block font-semibold mb-1">Column Width (px)</label>
          <input type="number" min={36} max={600} value={w} onChange={(e) => setW(Number(e.target.value))} className={inputCls} style={inputStyle} />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={onClose} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Cancel</button>
          <button onClick={() => { onSave(h, w); onClose(); }} className={primaryBtn} style={{ backgroundColor: 'var(--ss-primary)' }}>Apply</button>
        </div>
      </div>
    </ModalShell>
  );
};

export const CommentModal: React.FC<{
  isNote?: boolean;
  initialText: string;
  initialAuthor: string;
  cellRefLabel: string;
  onSave: (author: string, text: string) => void;
  onDelete: () => void;
  onClose: () => void;
}> = ({ isNote, initialText, initialAuthor, cellRefLabel, onSave, onDelete, onClose }) => {
  const [author, setAuthor] = useState(initialAuthor || 'User');
  const [text, setText] = useState(initialText);
  return (
    <ModalShell title={`${isNote ? 'Cell Note' : 'Cell Comment'} — ${cellRefLabel}`} onClose={onClose} width="max-w-sm">
      <div className="space-y-3">
        <div>
          <label className="block font-semibold mb-1">Author</label>
          <input value={author} onChange={(e) => setAuthor(e.target.value)} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className="block font-semibold mb-1">Message</label>
          <textarea autoFocus rows={4} value={text} onChange={(e) => setText(e.target.value)} className={inputCls} style={inputStyle} />
        </div>
        <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={() => { onDelete(); onClose(); }} className="text-red-600 font-medium cursor-pointer hover:underline">Delete</button>
          <button onClick={() => { if (text.trim()) { onSave(author, text.trim()); onClose(); } }} className={primaryBtn} style={{ backgroundColor: 'var(--ss-primary)' }}>Save</button>
        </div>
      </div>
    </ModalShell>
  );
};

export const HyperlinkModal: React.FC<{
  initialUrl: string;
  initialLabel: string;
  onSave: (url: string, label: string) => void;
  onRemove: () => void;
  onClose: () => void;
}> = ({ initialUrl, initialLabel, onSave, onRemove, onClose }) => {
  const [url, setUrl] = useState(initialUrl || 'https://');
  const [label, setLabel] = useState(initialLabel);
  return (
    <ModalShell title="Insert Hyperlink" onClose={onClose} width="max-w-sm">
      <div className="space-y-3">
        <div>
          <label className="block font-semibold mb-1">Display Text</label>
          <input value={label} onChange={(e) => setLabel(e.target.value)} className={inputCls} style={inputStyle} placeholder="Link label..." />
        </div>
        <div>
          <label className="block font-semibold mb-1">URL Address</label>
          <input value={url} onChange={(e) => setUrl(e.target.value)} className={inputCls} style={inputStyle} placeholder="https://example.com" />
        </div>
        <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={() => { onRemove(); onClose(); }} className="text-red-600 font-medium cursor-pointer">Remove Link</button>
          <button onClick={() => { if (url.trim()) { onSave(url.trim(), label.trim() || url.trim()); onClose(); } }} className={primaryBtn} style={{ backgroundColor: 'var(--ss-primary)' }}>Save Link</button>
        </div>
      </div>
    </ModalShell>
  );
};

export const ProtectSheetModal: React.FC<{
  isProtected: boolean;
  onProtect: (password: string) => void;
  onUnprotect: (password: string) => Promise<boolean>;
  onClose: () => void;
}> = ({ isProtected, onProtect, onUnprotect, onClose }) => {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  return (
    <ModalShell title={isProtected ? 'Unprotect Sheet' : 'Protect Sheet'} onClose={onClose} width="max-w-sm">
      <div className="space-y-3">
        <p className="opacity-75">
          {isProtected
            ? 'Enter the worksheet password to unlock cell editing.'
            : 'Lock this worksheet against accidental edits. Password hash is stored locally only.'}
        </p>
        <input autoFocus type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password (optional for lock)" className={inputCls} style={inputStyle} />
        {err && <div className="text-red-600 text-[11px]">{err}</div>}
        <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={onClose} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Cancel</button>
          <button
            onClick={async () => {
              if (isProtected) {
                const ok = await onUnprotect(pw);
                if (ok) onClose();
                else setErr('Incorrect password.');
              } else {
                onProtect(pw);
                onClose();
              }
            }}
            className={primaryBtn}
            style={{ backgroundColor: isProtected ? '#dc2626' : 'var(--ss-primary)' }}
          >
            {isProtected ? 'Unlock Sheet' : 'Protect Sheet'}
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

export const CustomSortModal: React.FC<{
  range: CellRange;
  onSort: (col: number, order: 'asc' | 'desc', hasHeader: boolean) => void;
  onClose: () => void;
}> = ({ range, onSort, onClose }) => {
  const cols = [];
  for (let c = range.startCol; c <= range.endCol; c++) cols.push(c);
  const [col, setCol] = useState(range.startCol);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [hasHeader, setHasHeader] = useState(true);

  return (
    <ModalShell title="Custom Sort" onClose={onClose} width="max-w-sm">
      <div className="space-y-3">
        <div>
          <label className="block font-semibold mb-1">Sort by Column</label>
          <select value={col} onChange={(e) => setCol(Number(e.target.value))} className={inputCls} style={inputStyle}>
            {cols.map((c) => <option key={c} value={c}>Column {colToLetter(c)}</option>)}
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Order</label>
          <select value={order} onChange={(e) => setOrder(e.target.value as 'asc')} className={inputCls} style={inputStyle}>
            <option value="asc">A to Z / Smallest to Largest</option>
            <option value="desc">Z to A / Largest to Smallest</option>
          </select>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} className="accent-[var(--ss-primary)]" />
          <span>My data has headers</span>
        </label>
        <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={onClose} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Cancel</button>
          <button onClick={() => { onSort(col, order, hasHeader); onClose(); }} className={primaryBtn} style={{ backgroundColor: 'var(--ss-primary)' }}>Sort Range</button>
        </div>
      </div>
    </ModalShell>
  );
};

export const TextToColumnsModal: React.FC<{
  onApply: (delimiter: string) => void;
  onClose: () => void;
}> = ({ onApply, onClose }) => {
  const [delimiter, setDelimiter] = useState(',');
  return (
    <ModalShell title="Text to Columns" onClose={onClose} width="max-w-sm">
      <div className="space-y-3">
        <p className="opacity-75">Splits text in the selected column across adjacent columns using a delimiter.</p>
        <select value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className={inputCls} style={inputStyle}>
          <option value=",">Comma (,)</option>
          <option value=";">Semicolon (;)</option>
          <option value={'\t'}>Tab</option>
          <option value=" ">Space</option>
          <option value="|">Pipe (|)</option>
        </select>
        <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={onClose} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Cancel</button>
          <button onClick={() => { onApply(delimiter); onClose(); }} className={primaryBtn} style={{ backgroundColor: 'var(--ss-primary)' }}>Split Text</button>
        </div>
      </div>
    </ModalShell>
  );
};

export const PivotTableModal: React.FC<{
  sheet: SheetData;
  range: CellRange;
  onCreatePivot: (rowCol: number, valCol: number, agg: 'sum' | 'count' | 'avg' | 'max' | 'min') => void;
  onClose: () => void;
}> = ({ sheet, range, onCreatePivot, onClose }) => {
  const headers: { col: number; label: string }[] = [];
  for (let c = range.startCol; c <= range.endCol; c++) {
    headers.push({ col: c, label: sheet.cells[cellKey(range.startRow, c)]?.raw || `Column ${colToLetter(c)}` });
  }
  const [rowCol, setRowCol] = useState(headers[0]?.col ?? 0);
  const [valCol, setValCol] = useState(headers[headers.length - 1]?.col ?? 1);
  const [agg, setAgg] = useState<'sum' | 'count' | 'avg' | 'max' | 'min'>('sum');

  return (
    <ModalShell title={`Create PivotTable (${formatRangeRef(range)})`} onClose={onClose} width="max-w-md">
      <div className="space-y-3">
        <p className="opacity-75">Generates a summarized PivotTable on a new worksheet from your selected table range.</p>
        <div>
          <label className="block font-semibold mb-1">Group By (Row Field)</label>
          <select value={rowCol} onChange={(e) => setRowCol(Number(e.target.value))} className={inputCls} style={inputStyle}>
            {headers.map((h) => <option key={h.col} value={h.col}>{h.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Values Field</label>
          <select value={valCol} onChange={(e) => setValCol(Number(e.target.value))} className={inputCls} style={inputStyle}>
            {headers.map((h) => <option key={h.col} value={h.col}>{h.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Summarize Values By</label>
          <select value={agg} onChange={(e) => setAgg(e.target.value as 'sum')} className={inputCls} style={inputStyle}>
            <option value="sum">Sum</option>
            <option value="count">Count</option>
            <option value="avg">Average</option>
            <option value="max">Max</option>
            <option value="min">Min</option>
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--ss-panel-border)' }}>
          <button onClick={onClose} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Cancel</button>
          <button onClick={() => { onCreatePivot(rowCol, valCol, agg); onClose(); }} className={primaryBtn} style={{ backgroundColor: 'var(--ss-primary)' }}>Generate PivotTable</button>
        </div>
      </div>
    </ModalShell>
  );
};

export const ErrorCheckModal: React.FC<{
  errors: { ref: string; row: number; col: number; error: string; formula: string }[];
  onJump: (row: number, col: number) => void;
  onClose: () => void;
}> = ({ errors, onJump, onClose }) => (
  <ModalShell title="Formula Error Checking" onClose={onClose} width="max-w-md">
    {errors.length === 0 ? (
      <div className="flex items-center gap-2 text-emerald-600 py-4 justify-center font-medium">
        <CheckCircle2 className="w-5 h-5" /> No formula errors detected on this sheet.
      </div>
    ) : (
      <div className="space-y-2">
        {errors.map((e, idx) => (
          <button
            key={idx}
            onClick={() => { onJump(e.row, e.col); onClose(); }}
            className="w-full text-left p-2.5 rounded border flex items-center justify-between hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
            style={{ borderColor: 'var(--ss-panel-border)' }}
          >
            <div>
              <span className="font-mono-num font-bold text-red-600">{e.error}</span>
              <span className="ml-2 font-mono-num font-semibold">{e.ref}</span>
              <div className="text-[11px] font-mono-num opacity-65">{e.formula}</div>
            </div>
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          </button>
        ))}
      </div>
    )}
  </ModalShell>
);

export const AccessibilityModal: React.FC<{
  sheet: SheetData;
  onClose: () => void;
}> = ({ sheet, onClose }) => {
  const issues: string[] = [];
  if (sheet.name.length < 3) issues.push(`Sheet tab name "${sheet.name}" is very short; consider a descriptive title.`);
  sheet.objects.forEach((o, i) => {
    if (o.kind === 'image' && !o.alt) issues.push(`Image #${i + 1} is missing alt text.`);
    if (o.kind === 'chart' && !o.title) issues.push(`Chart #${i + 1} is missing a descriptive title.`);
  });
  return (
    <ModalShell title="Accessibility Checker" onClose={onClose} width="max-w-md">
      {issues.length === 0 ? (
        <div className="flex items-center gap-2 text-emerald-600 py-4 justify-center font-medium">
          <CheckCircle2 className="w-5 h-5" /> Good to go! No accessibility issues found on {sheet.name}.
        </div>
      ) : (
        <ul className="space-y-2">
          {issues.map((iss, i) => (
            <li key={i} className="p-2.5 rounded border flex items-start gap-2" style={{ borderColor: 'var(--ss-panel-border)' }}>
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>{iss}</span>
            </li>
          ))}
        </ul>
      )}
    </ModalShell>
  );
};

export const PrintPreviewModal: React.FC<{
  sheet: SheetData;
  workbookName: string;
  getCellValue: (sheetId: string, row: number, col: number) => unknown;
  defaultCurrency: string;
  onPrint: () => void;
  onExportPDF: () => void;
  onClose: () => void;
}> = ({ sheet, workbookName, getCellValue, defaultCurrency, onPrint, onExportPDF, onClose }) => {
  let maxRow = 10;
  let maxCol = 6;
  Object.keys(sheet.cells).forEach((k) => {
    const { row, col } = parseCellKey(k);
    if (row > maxRow) maxRow = Math.min(row, 60);
    if (col > maxCol) maxCol = Math.min(col, 14);
  });

  return (
    <ModalShell title={`Print Preview — ${workbookName} (${sheet.name})`} onClose={onClose} width="max-w-4xl">
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-[11px] opacity-70">
            {sheet.pageSetup.paperSize} · {sheet.pageSetup.orientation} · Margins: {sheet.pageSetup.margins} · Scale: {sheet.pageSetup.scaleToFit}%
          </span>
          <div className="flex gap-2">
            <button onClick={onExportPDF} className={secondaryBtn} style={{ borderColor: 'var(--ss-panel-border)' }}>Download PDF</button>
            <button onClick={onPrint} className={`${primaryBtn} flex items-center gap-1.5`} style={{ backgroundColor: 'var(--ss-primary)' }}>
              <Printer className="w-3.5 h-3.5" /> Print Now
            </button>
          </div>
        </div>
        <div className="bg-white text-slate-900 p-6 rounded border border-slate-300 shadow-inner overflow-auto max-h-[60vh]">
          <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-300">
            <strong className="text-sm text-emerald-800">{sheet.pageSetup.headerText || workbookName}</strong>
            <span className="text-xs text-slate-500">{sheet.name}</span>
          </div>
          <table className="w-full border-collapse text-[11px] tabular-nums">
            <tbody>
              {Array.from({ length: maxRow + 1 }, (_, r) => (
                <tr key={r}>
                  {Array.from({ length: maxCol + 1 }, (_, c) => {
                    const cell = sheet.cells[cellKey(r, c)];
                    const val = cell?.raw?.startsWith('=') ? getCellValue(sheet.id, r, c) : cell?.raw ?? '';
                    return (
                      <td
                        key={c}
                        className="px-2 py-1"
                        style={{
                          border: sheet.pageSetup.printGridlines ? '1px solid #d1d5db' : 'none',
                          fontWeight: cell?.style?.bold ? 700 : 400,
                          backgroundColor: cell?.style?.fillColor || 'transparent',
                          color: cell?.style?.color || '#111827',
                          textAlign: cell?.style?.hAlign || 'left',
                        }}
                      >
                        {formatCellValue(val, cell?.style, defaultCurrency)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 pt-2 border-t border-slate-200 text-[10px] text-slate-500 text-right">
            {sheet.pageSetup.footerText || 'Page 1'}
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

export const HelpModal: React.FC<{ tab?: 'guide' | 'shortcuts' | 'about'; onClose: () => void }> = ({ tab = 'shortcuts', onClose }) => {
  const [section, setSection] = useState(tab);
  return (
    <ModalShell title="SMART SHEET Help & Shortcuts" onClose={onClose} width="max-w-xl">
      <div className="flex gap-1 mb-3 border-b pb-2" style={{ borderColor: 'var(--ss-panel-border)' }}>
        {(['guide', 'shortcuts', 'about'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSection(s)}
            className="px-3 py-1 rounded text-xs font-medium capitalize cursor-pointer"
            style={{
              backgroundColor: section === s ? 'var(--ss-primary-soft)' : 'transparent',
              color: section === s ? 'var(--ss-primary)' : undefined,
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {section === 'shortcuts' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 font-mono-num text-[11px]">
          {[
            ['Ctrl + N', 'New Workbook'],
            ['Ctrl + O', 'Open Workbook'],
            ['Ctrl + S', 'Save Workbook'],
            ['Ctrl + P', 'Print Preview'],
            ['Ctrl + C / X / V', 'Copy / Cut / Paste'],
            ['Ctrl + Z / Y', 'Undo / Redo'],
            ['Ctrl + B / I / U', 'Bold / Italic / Underline'],
            ['Ctrl + F / H', 'Find / Replace'],
            ['Ctrl + A', 'Select All'],
            ['F2', 'Edit Active Cell'],
            ['Delete', 'Clear Cell Contents'],
            ['Alt + =', 'AutoSum'],
            ['Enter / Tab', 'Move Down / Right'],
            ['Esc', 'Cancel Edit'],
          ].map(([key, desc]) => (
            <div key={key} className="flex justify-between border-b py-1" style={{ borderColor: 'var(--ss-panel-border)' }}>
              <span className="font-bold" style={{ color: 'var(--ss-primary)' }}>{key}</span>
              <span className="font-sans opacity-80">{desc}</span>
            </div>
          ))}
        </div>
      )}

      {section === 'guide' && (
        <div className="space-y-2 leading-relaxed">
          <p><strong>Formulas:</strong> Start any cell with <code className="font-mono-num">=</code> (e.g., <code className="font-mono-num">=SUM(B5:B9)</code>, <code className="font-mono-num">=XLOOKUP(A2,D2:D10,E2:E10,"N/A")</code>). Click other cells while editing a formula to insert references.</p>
          <p><strong>Auto-Fill & Move:</strong> Drag the green square at the bottom-right corner of the selection to auto-fill numbers or shift formulas. Drag the top edge of the selection border to move cells.</p>
          <p><strong>Charts:</strong> Select your data range, then open the <strong>Insert</strong> tab and click Column, Bar, Line, Pie, Doughnut, Area, or Scatter. Double-click any chart to customize title, range, and colors.</p>
          <p><strong>Local Storage:</strong> All workbooks automatically save to IndexedDB in your browser and persist across refreshes without uploading any data.</p>
        </div>
      )}

      {section === 'about' && (
        <div className="py-4 flex flex-col items-center text-center gap-2">
          <BrandLogo inverted={false} size={38} />
          <p className="text-xs font-medium opacity-75">Create • Calculate • Organize • Analyze</p>
          <p className="text-xs opacity-65 max-w-sm mt-1">
            Professional browser-based spreadsheet application built with React, TypeScript, a built-in Formula Engine, SheetJS, Chart.js, jsPDF, and IndexedDB.
          </p>
          <p className="text-[11px] opacity-55 mt-2">
            Note: Spell check checks common English typos locally without sending sheet contents to external servers.
          </p>
        </div>
      )}
    </ModalShell>
  );
};
