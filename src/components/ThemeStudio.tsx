import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Palette,
  Layers,
  SlidersHorizontal,
  Type,
  LayoutTemplate,
  Check,
  Copy,
  Trash2,
  Edit3,
  Download,
  Upload,
  RotateCcw,
  Save,
  Sun,
  Moon,
  Monitor,
  Bold,
  Italic,
  AlignLeft,
  BarChart3,
  Plus,
  Search,
  Menu,
  X,
} from 'lucide-react';
import {
  ButtonStyleMode,
  ColorAppearanceMode,
  DensityMode,
  IconStyleMode,
  SmartTheme,
  ThemeColors,
} from '../types/spreadsheet';
import {
  BUILT_IN_THEMES,
  cloneTheme,
  isLightColor,
  isValidImportedTheme,
  THEME_COLOR_FIELDS,
} from '../utils/themes';
import { uid } from '../utils/cellRef';

type StudioSection = 'gallery' | 'my-themes' | 'colors' | 'typography' | 'interface';

interface ThemeStudioProps {
  activeTheme: SmartTheme;
  customThemes: SmartTheme[];
  onApplyTheme: (theme: SmartTheme) => void;
  onSaveCustomTheme: (theme: SmartTheme) => void;
  onDeleteCustomTheme: (id: string) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const FONT_OPTIONS = [
  'Plus Jakarta Sans',
  'Inter',
  'Roboto',
  'Arial',
  'Calibri',
  'Georgia',
  'Verdana',
  'IBM Plex Mono',
];

const ThemeMiniSwatch: React.FC<{ theme: SmartTheme; active: boolean; onClick: () => void }> = ({
  theme,
  active,
  onClick,
}) => {
  const c = theme.colors;
  return (
    <button
      onClick={onClick}
      className="text-left rounded-lg border overflow-hidden transition-all cursor-pointer hover:shadow-md flex flex-col group"
      style={{
        borderColor: active ? c.primary : 'var(--ss-panel-border)',
        boxShadow: active ? `0 0 0 2px ${c.primary}` : undefined,
        backgroundColor: 'var(--ss-panel-bg)',
        borderRadius: 'var(--ss-radius)',
      }}
    >
      {/* Miniature app frame */}
      <div className="w-full h-[86px] flex flex-col overflow-hidden" style={{ backgroundColor: c.background }}>
        <div className="h-3.5 px-2 flex items-center justify-between" style={{ backgroundColor: c.toolbar }}>
          <span className="w-8 h-1 rounded-full bg-white/80" />
          <span className="flex gap-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
            <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
          </span>
        </div>
        <div
          className="h-4 px-2 flex items-center gap-1.5 border-b"
          style={{ backgroundColor: c.ribbon, borderColor: c.border }}
        >
          <span className="w-5 h-2 rounded-sm" style={{ backgroundColor: c.buttonBg }} />
          <span className="w-4 h-1.5 rounded-sm opacity-45" style={{ backgroundColor: c.ribbonText }} />
          <span className="w-4 h-1.5 rounded-sm opacity-35" style={{ backgroundColor: c.ribbonText }} />
        </div>
        <div className="flex-1 flex">
          <div className="w-4 border-r" style={{ backgroundColor: c.sidebar, borderColor: c.border }} />
          <div className="flex-1 p-1.5 grid grid-cols-3 gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={`h-${i}`}
                className="h-2 rounded-[2px]"
                style={{ backgroundColor: c.headerBg, border: `1px solid ${c.border}` }}
              />
            ))}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={`c-${i}`}
                className="h-2.5 rounded-[2px]"
                style={{
                  backgroundColor: i === 0 ? `${c.primary}22` : c.background,
                  border: `1px solid ${i === 0 ? c.primary : c.gridlineColor}`,
                }}
              />
            ))}
          </div>
        </div>
        <div
          className="h-2.5 px-2 flex items-center justify-between border-t"
          style={{ backgroundColor: c.statusBarBg, borderColor: c.border }}
        >
          <span className="w-6 h-1 rounded-full opacity-50" style={{ backgroundColor: c.primary }} />
          <span className="w-4 h-1 rounded-full opacity-40" style={{ backgroundColor: c.ribbonText }} />
        </div>
      </div>

      <div className="p-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-bold truncate flex items-center gap-1.5">
            <span>{theme.name}</span>
            {active && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: c.primary }} />}
          </div>
          <div className="text-[11px] opacity-60 truncate">{theme.description || (theme.customization.colorMode === 'dark' ? 'Dark' : 'Light') + ' custom theme'}</div>
        </div>
        <div className="flex -space-x-1 shrink-0">
          {[c.primary, c.accent, c.ribbon].map((sw, idx) => (
            <span
              key={idx}
              className="w-3.5 h-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: sw }}
            />
          ))}
        </div>
      </div>
    </button>
  );
};

/** Live interactive preview driven directly by the draft theme object */
const LiveThemePreview: React.FC<{ theme: SmartTheme }> = ({ theme }) => {
  const c = theme.colors;
  const cu = theme.customization;
  const isDark = cu.colorMode === 'dark' || (cu.colorMode === 'system' && typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  const toolbarText = isLightColor(c.toolbar) ? '#111827' : '#ffffff';
  const cellText = isDark ? '#e8efeb' : '#18201b';
  const strokeW = cu.iconStyle === 'bold' ? 2.4 : cu.iconStyle === 'thin' ? 1.45 : 1.9;
  const radius = `${cu.borderRadius}px`;
  const rowPad = cu.density === 'compact' ? '3px 8px' : cu.density === 'spacious' ? '7px 10px' : '5px 9px';

  const primaryBtnStyle: React.CSSProperties =
    cu.buttonStyle === 'soft'
      ? { backgroundColor: `${c.primary}22`, color: c.primary, border: `1px solid ${c.primary}66`, borderRadius: radius }
      : cu.buttonStyle === 'outline'
      ? { backgroundColor: 'transparent', color: c.primary, border: `1.5px solid ${c.primary}`, borderRadius: radius }
      : { backgroundColor: c.buttonBg, color: c.buttonText, border: `1px solid ${c.buttonBg}`, borderRadius: radius };

  return (
    <div
      className="rounded-xl border overflow-hidden shadow-sm"
      style={{
        borderColor: 'var(--ss-panel-border)',
        fontFamily: `"${cu.fontFamily}", "Plus Jakarta Sans", sans-serif`,
      }}
    >
      {/* Label Bar */}
      <div
        className="px-3.5 py-2 flex items-center justify-between border-b text-[11px]"
        style={{ backgroundColor: 'var(--ss-ribbon-bg)', borderColor: 'var(--ss-panel-border)' }}
      >
        <span className="font-bold">Live Application Preview</span>
        <span className="opacity-65">
          {theme.name} · {cu.colorMode} · {cu.fontFamily} {cu.fontSize}px
        </span>
      </div>

      {/* Simulated App Shell */}
      <div className="flex flex-col" style={{ backgroundColor: c.background, color: cellText }}>
        {/* Title Bar */}
        <div
          className="h-8 px-3 flex items-center justify-between text-[11px] font-semibold"
          style={{ backgroundColor: c.toolbar, color: toolbarText }}
        >
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded flex items-center justify-center bg-white/95 text-[9px] font-black" style={{ color: c.primary }}>
              S
            </span>
            <span>SMART SHEET</span>
            <span className="opacity-65 font-normal hidden sm:inline">· Q4 Revenue Report</span>
          </div>
          <div className="flex items-center gap-1.5 opacity-85 text-[10px]">
            <span>Saved</span>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.accent }} />
          </div>
        </div>

        {/* Sample Ribbon */}
        <div
          className="px-3 border-b flex items-center justify-between gap-2 overflow-x-auto"
          style={{
            backgroundColor: c.ribbon,
            color: c.ribbonText,
            borderColor: c.border,
            minHeight: `${Math.min(72, Math.max(46, Math.round(cu.ribbonHeight * 0.62)))}px`,
          }}
        >
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              className="px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 cursor-default"
              style={primaryBtnStyle}
            >
              <Plus className="w-3 h-3" strokeWidth={strokeW} />
              New Sheet
            </button>
            <button
              type="button"
              className="px-2 py-1 text-[11px] font-medium border flex items-center gap-1 cursor-default"
              style={{ borderColor: c.border, borderRadius: radius, color: c.ribbonText, backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#ffffff' }}
            >
              <BarChart3 className="w-3 h-3" strokeWidth={strokeW} style={{ color: c.accent }} />
              Chart
            </button>
            <div className="flex items-center gap-1 pl-2 border-l" style={{ borderColor: c.border }}>
              <Bold className="w-3.5 h-3.5" strokeWidth={strokeW} />
              <Italic className="w-3.5 h-3.5 opacity-75" strokeWidth={strokeW} />
              <AlignLeft className="w-3.5 h-3.5 opacity-75" strokeWidth={strokeW} />
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[10px] opacity-75">
            <span>Home</span>
            <span>Insert</span>
            <span className="font-bold" style={{ color: c.primary }}>Formulas</span>
            <span>Data</span>
          </div>
        </div>

        {/* Formula Bar */}
        <div
          className="h-7 px-2.5 flex items-center gap-2 border-b text-[11px]"
          style={{ backgroundColor: c.formulaBarBg, borderColor: c.border }}
        >
          <span
            className="px-1.5 py-0.5 border font-mono-num text-[10px]"
            style={{ borderColor: c.border, borderRadius: `${Math.min(4, cu.borderRadius)}px` }}
          >
            D5
          </span>
          <span className="italic font-serif font-bold opacity-65">fx</span>
          <span className="font-mono-num text-[11px] truncate">=SUM(D2:D4)</span>
        </div>

        {/* Sidebar Strip + Sample Spreadsheet Grid */}
        <div className="flex min-h-[126px]">
          <div
            className="w-16 sm:w-28 shrink-0 border-r p-2 space-y-1 hidden sm:flex flex-col"
            style={{ backgroundColor: c.sidebar, borderColor: c.border }}
          >
            <div
              className="px-2 py-1 text-[10px] font-semibold truncate"
              style={{ backgroundColor: `${c.primary}20`, color: c.primary, borderRadius: radius }}
            >
              Overview
            </div>
            <div className="px-2 py-1 text-[10px] opacity-70 truncate" style={{ color: c.ribbonText }}>
              Templates
            </div>
            <div className="px-2 py-1 text-[10px] opacity-70 truncate" style={{ color: c.ribbonText }}>
              Themes
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full border-collapse" style={{ fontSize: `${Math.min(14, Math.max(10, cu.fontSize))}px` }}>
              <thead>
                <tr style={{ backgroundColor: c.headerBg, color: c.ribbonText }}>
                  <th className="w-7 border-b border-r text-[10px] font-semibold py-1" style={{ borderColor: c.border }} />
                  {['A', 'B', 'C', 'D'].map((col) => (
                    <th
                      key={col}
                      className="border-b border-r text-[10px] font-semibold py-1 px-2 text-center"
                      style={{
                        borderColor: c.border,
                        backgroundColor: col === 'D' ? `${c.primary}20` : c.headerBg,
                        color: col === 'D' ? c.primary : undefined,
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['1', 'Region', 'Orders', 'Target', 'Revenue'],
                  ['2', 'North', '412', '$45,000', '$52,400'],
                  ['3', 'South', '328', '$38,000', '$41,200'],
                  ['4', 'West', '495', '$50,000', '$54,600'],
                  ['5', 'Total', '1,235', '$133,000', '$148,200'],
                ].map((row, rIdx) => {
                  const isHeader = rIdx === 0;
                  const isTotal = rIdx === 4;
                  const gridBorder = cu.gridlinesVisible ? c.gridlineColor : 'transparent';
                  return (
                    <tr key={row[0]}>
                      <td
                        className="border-b border-r text-center text-[10px] font-mono-num"
                        style={{ backgroundColor: c.headerBg, borderColor: c.border, padding: rowPad, opacity: 0.8 }}
                      >
                        {row[0]}
                      </td>
                      {row.slice(1).map((val, cIdx) => {
                        const isActiveCell = rIdx === 4 && cIdx === 3;
                        return (
                          <td
                            key={cIdx}
                            className={`border-b border-r ${cIdx > 0 ? 'text-right font-mono-num' : ''} ${
                              isHeader || isTotal ? 'font-bold' : ''
                            }`}
                            style={{
                              padding: rowPad,
                              borderColor: gridBorder,
                              backgroundColor: isHeader
                                ? `${c.primary}14`
                                : isTotal
                                ? `${c.accent}12`
                                : c.background,
                              outline: isActiveCell ? `2px solid ${c.primary}` : undefined,
                              outlineOffset: isActiveCell ? '-1px' : undefined,
                            }}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sheet Tabs */}
        <div
          className="h-7 px-2.5 flex items-center gap-1 border-t text-[10px]"
          style={{ backgroundColor: c.sheetTabBg, borderColor: c.border }}
        >
          <span
            className="px-2.5 py-0.5 font-bold border-b-2"
            style={{
              backgroundColor: c.background,
              color: c.primary,
              borderColor: c.primary,
              borderRadius: `${Math.min(4, cu.borderRadius)}px ${Math.min(4, cu.borderRadius)}px 0 0`,
            }}
          >
            Summary
          </span>
          <span className="px-2 py-0.5 opacity-70" style={{ color: c.ribbonText }}>Sales Data</span>
          <span className="px-2 py-0.5 opacity-70" style={{ color: c.ribbonText }}>Charts</span>
        </div>

        {/* Status Bar */}
        <div
          className="h-6 px-3 flex items-center justify-between border-t text-[10px] font-mono-num"
          style={{ backgroundColor: c.statusBarBg, borderColor: c.border, color: c.ribbonText }}
        >
          <span className="opacity-75">Ready</span>
          <div className="flex items-center gap-3 opacity-80">
            <span>Sum: $148,200</span>
            <span>Avg: $49,400</span>
            <span>100%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ThemeStudio: React.FC<ThemeStudioProps> = ({
  activeTheme,
  customThemes,
  onApplyTheme,
  onSaveCustomTheme,
  onDeleteCustomTheme,
  onClose,
  onToast,
}) => {
  const [section, setSection] = useState<StudioSection>('gallery');
  const [draft, setDraft] = useState<SmartTheme>(() => cloneTheme(activeTheme));
  const [query, setQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // In-app dialogs (no window.prompt / window.confirm)
  const [saveDialog, setSaveDialog] = useState<{ mode: 'new' | 'rename'; name: string; targetId?: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SmartTheme | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(activeTheme),
    [draft, activeTheme]
  );

  const filteredBuiltIn = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BUILT_IN_THEMES.filter(
      (t) => !q || t.name.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q)
    );
  }, [query]);

  const filteredCustom = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customThemes.filter((t) => !q || t.name.toLowerCase().includes(q));
  }, [customThemes, query]);

  const updateColor = (key: keyof ThemeColors, value: string) => {
    setDraft((prev) => ({
      ...prev,
      colors: { ...prev.colors, [key]: value },
    }));
  };

  const updateCustom = <K extends keyof SmartTheme['customization']>(
    key: K,
    value: SmartTheme['customization'][K]
  ) => {
    setDraft((prev) => ({
      ...prev,
      customization: { ...prev.customization, [key]: value },
    }));
  };

  const handleSaveDialogConfirm = () => {
    if (!saveDialog || !saveDialog.name.trim()) return;
    const cleanName = saveDialog.name.trim();
    if (saveDialog.mode === 'rename' && saveDialog.targetId) {
      const existing = customThemes.find((t) => t.id === saveDialog.targetId);
      if (existing) {
        const renamed: SmartTheme = { ...cloneTheme(existing), name: cleanName, updatedAt: Date.now() };
        onSaveCustomTheme(renamed);
        if (draft.id === existing.id) setDraft(renamed);
        onToast(`Renamed theme to "${cleanName}"`);
      }
    } else {
      const saved: SmartTheme = {
        ...cloneTheme(draft),
        id: uid('theme'),
        name: cleanName,
        description: 'Custom saved theme',
        builtIn: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      onSaveCustomTheme(saved);
      onApplyTheme(saved);
      setDraft(saved);
      onToast(`Saved custom theme "${cleanName}"`);
    }
    setSaveDialog(null);
  };

  const handleExportTheme = (theme: SmartTheme) => {
    const blob = new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${theme.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-theme.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Exported "${theme.name}"`);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isValidImportedTheme(parsed)) {
          onToast('Invalid SMART SHEET theme JSON file');
          return;
        }
        const imported: SmartTheme = {
          ...cloneTheme(parsed),
          id: uid('theme'),
          builtIn: false,
          name: parsed.name || 'Imported Theme',
          description: 'Imported custom theme',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        onSaveCustomTheme(imported);
        setDraft(imported);
        onToast(`Imported theme "${imported.name}"`);
      } catch {
        onToast('Could not parse theme JSON file');
      }
    };
    reader.readAsText(file);
  };

  const handleDuplicate = (theme: SmartTheme) => {
    const copy: SmartTheme = {
      ...cloneTheme(theme),
      id: uid('theme'),
      name: `${theme.name} Copy`,
      description: 'Duplicated custom theme',
      builtIn: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    onSaveCustomTheme(copy);
    setDraft(copy);
    onToast(`Duplicated as "${copy.name}"`);
  };

  const navItems: { id: StudioSection; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'gallery', label: 'Theme Gallery', icon: <LayoutTemplate className="w-4 h-4" />, count: BUILT_IN_THEMES.length },
    { id: 'my-themes', label: 'My Themes', icon: <Layers className="w-4 h-4" />, count: customThemes.length },
    { id: 'colors', label: 'Custom Colors', icon: <Palette className="w-4 h-4" /> },
    { id: 'typography', label: 'Typography', icon: <Type className="w-4 h-4" /> },
    { id: 'interface', label: 'Interface Settings', icon: <SlidersHorizontal className="w-4 h-4" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden select-none"
      style={{ backgroundColor: 'var(--ss-ribbon-bg)', color: 'var(--ss-panel-text)' }}
    >
      <input ref={importInputRef} type="file" accept=".json" className="hidden" onChange={handleImportFile} />

      {/* Top Header */}
      <header
        className="h-14 shrink-0 px-3 sm:px-5 flex items-center justify-between gap-3 border-b"
        style={{
          backgroundColor: 'var(--ss-titlebar-bg)',
          color: 'var(--ss-titlebar-text)',
          borderColor: 'rgba(255,255,255,0.12)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setMobileNavOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded hover:bg-white/15 cursor-pointer"
            aria-label="Toggle Theme Studio menu"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded hover:bg-white/15 text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="h-4 w-px bg-white/25 hidden sm:block" />
          <div className="flex items-center gap-2 min-w-0">
            <Palette className="w-4 h-4 shrink-0" />
            <span className="font-bold text-sm truncate">Theme Studio</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/15 hover:bg-white/25 text-xs font-medium cursor-pointer"
            title="Import Theme JSON"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import</span>
          </button>
          <button
            onClick={() => handleExportTheme(draft)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/15 hover:bg-white/25 text-xs font-medium cursor-pointer"
            title="Export Current Theme JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </header>

      {/* Body: Left Sidebar + Main Preview & Controls */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <aside
          className={`${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } fixed lg:static inset-y-14 lg:inset-y-0 left-0 z-40 w-56 shrink-0 border-r flex flex-col p-3 gap-1 transition-transform duration-150 overflow-y-auto ss-themed-sidebar`}
          style={{
            backgroundColor: 'var(--ss-panel-bg)',
            borderColor: 'var(--ss-panel-border)',
          }}
        >
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSection(item.id);
                  setMobileNavOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--ss-primary-soft)' : 'transparent',
                  color: active ? 'var(--ss-primary)' : 'var(--ss-panel-text)',
                  fontWeight: active ? 600 : 500,
                  borderRadius: 'var(--ss-radius)',
                }}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span className="text-[11px] font-mono-num opacity-60">{item.count}</span>
                )}
              </button>
            );
          })}

          <div
            className="mt-auto pt-3 border-t text-[11px] opacity-65 space-y-1"
            style={{ borderColor: 'var(--ss-panel-border)' }}
          >
            <div className="font-semibold">Editing:</div>
            <div className="truncate">{draft.name}</div>
            <div>Themes save locally to IndexedDB & persist after refresh.</div>
          </div>
        </aside>

        {mobileNavOpen && (
          <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setMobileNavOpen(false)} />
        )}

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 overflow-y-auto ss-scroll p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Persistent Live Preview */}
            <LiveThemePreview theme={draft} />

            {/* Search bar for Theme Gallery & My Themes */}
            {(section === 'gallery' || section === 'my-themes') && (
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h2 className="text-base font-bold">
                    {section === 'gallery' ? 'Ready-Made Themes (10)' : `My Saved Themes (${customThemes.length})`}
                  </h2>
                  <p className="text-xs opacity-65">
                    {section === 'gallery'
                      ? 'Click any theme to preview it instantly, customize colors, or apply directly.'
                      : 'Manage your saved custom themes — duplicate, rename, export, or delete.'}
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-55" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter themes..."
                    className="w-full h-8 pl-8 pr-3 rounded border text-xs outline-none focus:border-[var(--ss-primary)]"
                    style={{
                      backgroundColor: 'var(--ss-input-bg)',
                      borderColor: 'var(--ss-input-border)',
                      color: 'var(--ss-cell-text)',
                    }}
                  />
                </div>
              </div>
            )}

            {/* ============ THEME GALLERY ============ */}
            {section === 'gallery' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredBuiltIn.map((theme) => (
                  <ThemeMiniSwatch
                    key={theme.id}
                    theme={theme}
                    active={draft.id === theme.id}
                    onClick={() => setDraft(cloneTheme(theme))}
                  />
                ))}
              </div>
            )}

            {/* ============ MY THEMES ============ */}
            {section === 'my-themes' && (
              <div className="space-y-4">
                {filteredCustom.length === 0 ? (
                  <div
                    className="rounded-xl border py-12 px-6 text-center space-y-3"
                    style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-panel-bg)' }}
                  >
                    <Palette className="w-8 h-8 mx-auto opacity-40" style={{ color: 'var(--ss-primary)' }} />
                    <div className="text-sm font-semibold">No custom themes saved yet</div>
                    <p className="text-xs opacity-65 max-w-sm mx-auto">
                      Customize any color, font, or layout setting, then click <strong>Save Custom Theme</strong> below to reuse it anytime.
                    </p>
                    <button
                      onClick={() => setSection('colors')}
                      className="px-4 py-1.5 text-xs font-semibold ss-btn-primary cursor-pointer"
                    >
                      Open Custom Colors
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCustom.map((theme) => (
                      <div key={theme.id} className="space-y-2">
                        <ThemeMiniSwatch
                          theme={theme}
                          active={draft.id === theme.id}
                          onClick={() => setDraft(cloneTheme(theme))}
                        />
                        <div className="flex items-center justify-end gap-1 text-[11px]">
                          <button
                            onClick={() => setSaveDialog({ mode: 'rename', name: theme.name, targetId: theme.id })}
                            className="px-2 py-1 rounded border hover:bg-[var(--ss-ribbon-hover)] inline-flex items-center gap-1 cursor-pointer"
                            style={{ borderColor: 'var(--ss-panel-border)' }}
                          >
                            <Edit3 className="w-3 h-3" /> Rename
                          </button>
                          <button
                            onClick={() => handleDuplicate(theme)}
                            className="px-2 py-1 rounded border hover:bg-[var(--ss-ribbon-hover)] inline-flex items-center gap-1 cursor-pointer"
                            style={{ borderColor: 'var(--ss-panel-border)' }}
                          >
                            <Copy className="w-3 h-3" /> Duplicate
                          </button>
                          <button
                            onClick={() => handleExportTheme(theme)}
                            className="p-1 rounded border hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                            style={{ borderColor: 'var(--ss-panel-border)' }}
                            title="Export Theme JSON"
                          >
                            <Download className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(theme)}
                            className="p-1 rounded border border-red-300 text-red-600 hover:bg-red-500/10 cursor-pointer"
                            title="Delete Theme"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ============ CUSTOM COLORS (16 PICKERS) ============ */}
            {section === 'colors' && (
              <div className="space-y-5">
                {(['brand', 'surfaces', 'grid'] as const).map((group) => {
                  const title =
                    group === 'brand'
                      ? 'Brand & Button Colors'
                      : group === 'surfaces'
                      ? 'Workspace Surfaces & Bars'
                      : 'Spreadsheet Grid & Tabs';
                  const items = THEME_COLOR_FIELDS.filter((f) => f.group === group);
                  return (
                    <section
                      key={group}
                      className="rounded-xl border p-4 space-y-3"
                      style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)' }}
                    >
                      <h3 className="text-xs font-bold uppercase tracking-wide opacity-70">{title}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {items.map((field) => (
                          <div
                            key={field.key}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-lg border"
                            style={{ borderColor: 'var(--ss-panel-border)' }}
                          >
                            <span className="text-xs font-medium truncate">{field.label}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <input
                                type="text"
                                value={draft.colors[field.key]}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  if (/^#[0-9a-fA-F]{0,6}$/.test(v)) updateColor(field.key, v);
                                }}
                                aria-label={`${field.label} hex code`}
                                className="w-[70px] px-1.5 py-0.5 text-[11px] font-mono-num rounded border outline-none"
                                style={{
                                  backgroundColor: 'var(--ss-input-bg)',
                                  borderColor: 'var(--ss-input-border)',
                                  color: 'var(--ss-cell-text)',
                                }}
                              />
                              <input
                                type="color"
                                value={draft.colors[field.key].length === 7 ? draft.colors[field.key] : '#107c41'}
                                onChange={(e) => updateColor(field.key, e.target.value)}
                                aria-label={`${field.label} picker`}
                                className="w-7 h-7 rounded border cursor-pointer p-0 bg-transparent"
                                style={{ borderColor: 'var(--ss-input-border)' }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {/* ============ TYPOGRAPHY ============ */}
            {section === 'typography' && (
              <section
                className="rounded-xl border p-5 space-y-5"
                style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)' }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Font Family</label>
                    <select
                      value={draft.customization.fontFamily}
                      onChange={(e) => updateCustom('fontFamily', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded border outline-none"
                      style={{
                        backgroundColor: 'var(--ss-input-bg)',
                        borderColor: 'var(--ss-input-border)',
                        color: 'var(--ss-cell-text)',
                      }}
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      Default Font Size: <span className="font-mono-num">{draft.customization.fontSize}px</span>
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={18}
                      value={draft.customization.fontSize}
                      onChange={(e) => updateCustom('fontSize', Number(e.target.value))}
                      className="w-full accent-[var(--ss-primary)] cursor-pointer mt-2"
                    />
                    <div className="flex justify-between text-[10px] opacity-55 mt-1 font-mono-num">
                      <span>10px</span>
                      <span>14px</span>
                      <span>18px</span>
                    </div>
                  </div>
                </div>

                <div
                  className="p-4 rounded-lg border space-y-1.5"
                  style={{
                    borderColor: 'var(--ss-panel-border)',
                    backgroundColor: draft.colors.background,
                    fontFamily: `"${draft.customization.fontFamily}", sans-serif`,
                    fontSize: `${draft.customization.fontSize}px`,
                  }}
                >
                  <div className="font-bold">SMART SHEET — Typography Specimen</div>
                  <div className="opacity-80">Create • Calculate • Organize • Analyze</div>
                  <div className="font-mono-num opacity-75">$1,248,590.45 · =SUM(B2:B24) · 98.4%</div>
                </div>
              </section>
            )}

            {/* ============ INTERFACE SETTINGS ============ */}
            {section === 'interface' && (
              <div className="space-y-4">
                <section
                  className="rounded-xl border p-5 space-y-5"
                  style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)' }}
                >
                  {/* Color Mode */}
                  <div>
                    <label className="block text-xs font-bold mb-2">Appearance Mode</label>
                    <div className="grid grid-cols-3 gap-2.5 max-w-md">
                      {(
                        [
                          ['light', 'Light Mode', <Sun className="w-4 h-4" key="l" />],
                          ['dark', 'Dark Mode', <Moon className="w-4 h-4" key="d" />],
                          ['system', 'System', <Monitor className="w-4 h-4" key="s" />],
                        ] as [ColorAppearanceMode, string, React.ReactNode][]
                      ).map(([mode, label, icon]) => {
                        const active = draft.customization.colorMode === mode;
                        return (
                          <button
                            key={mode}
                            onClick={() => updateCustom('colorMode', mode)}
                            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors"
                            style={{
                              borderColor: active ? 'var(--ss-primary)' : 'var(--ss-panel-border)',
                              backgroundColor: active ? 'var(--ss-primary-soft)' : 'transparent',
                              color: active ? 'var(--ss-primary)' : 'var(--ss-panel-text)',
                            }}
                          >
                            {icon} {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Segmented Option Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-2">Button Style</label>
                      <div className="flex gap-1.5">
                        {(['solid', 'soft', 'outline'] as ButtonStyleMode[]).map((st) => (
                          <button
                            key={st}
                            onClick={() => updateCustom('buttonStyle', st)}
                            className="flex-1 py-1.5 text-xs font-medium capitalize rounded border cursor-pointer"
                            style={{
                              borderColor: draft.customization.buttonStyle === st ? 'var(--ss-primary)' : 'var(--ss-panel-border)',
                              backgroundColor: draft.customization.buttonStyle === st ? 'var(--ss-primary-soft)' : 'transparent',
                              color: draft.customization.buttonStyle === st ? 'var(--ss-primary)' : undefined,
                            }}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-2">Icon Style</label>
                      <div className="flex gap-1.5">
                        {(['thin', 'regular', 'bold'] as IconStyleMode[]).map((st) => (
                          <button
                            key={st}
                            onClick={() => updateCustom('iconStyle', st)}
                            className="flex-1 py-1.5 text-xs font-medium capitalize rounded border cursor-pointer"
                            style={{
                              borderColor: draft.customization.iconStyle === st ? 'var(--ss-primary)' : 'var(--ss-panel-border)',
                              backgroundColor: draft.customization.iconStyle === st ? 'var(--ss-primary-soft)' : 'transparent',
                              color: draft.customization.iconStyle === st ? 'var(--ss-primary)' : undefined,
                            }}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-2">Interface Density</label>
                      <div className="flex gap-1.5">
                        {(['compact', 'comfortable', 'spacious'] as DensityMode[]).map((d) => (
                          <button
                            key={d}
                            onClick={() => updateCustom('density', d)}
                            className="flex-1 py-1.5 text-[11px] font-medium capitalize rounded border cursor-pointer"
                            style={{
                              borderColor: draft.customization.density === d ? 'var(--ss-primary)' : 'var(--ss-panel-border)',
                              backgroundColor: draft.customization.density === d ? 'var(--ss-primary-soft)' : 'transparent',
                              color: draft.customization.density === d ? 'var(--ss-primary)' : undefined,
                            }}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sliders */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        Border Radius: <span className="font-mono-num">{draft.customization.borderRadius}px</span>
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={16}
                        value={draft.customization.borderRadius}
                        onChange={(e) => updateCustom('borderRadius', Number(e.target.value))}
                        className="w-full accent-[var(--ss-primary)] cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        Ribbon Height: <span className="font-mono-num">{draft.customization.ribbonHeight}px</span>
                      </label>
                      <input
                        type="range"
                        min={68}
                        max={112}
                        value={draft.customization.ribbonHeight}
                        onChange={(e) => updateCustom('ribbonHeight', Number(e.target.value))}
                        className="w-full accent-[var(--ss-primary)] cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        Sidebar Width: <span className="font-mono-num">{draft.customization.sidebarWidth}px</span>
                      </label>
                      <input
                        type="range"
                        min={184}
                        max={280}
                        value={draft.customization.sidebarWidth}
                        onChange={(e) => updateCustom('sidebarWidth', Number(e.target.value))}
                        className="w-full accent-[var(--ss-primary)] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Gridline controls */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t"
                    style={{ borderColor: 'var(--ss-panel-border)' }}
                  >
                    <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.customization.gridlinesVisible}
                        onChange={(e) => updateCustom('gridlinesVisible', e.target.checked)}
                        className="w-4 h-4 accent-[var(--ss-primary)]"
                      />
                      Show Spreadsheet Gridlines
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <span>Gridline Color</span>
                      <input
                        type="color"
                        value={draft.colors.gridlineColor}
                        onChange={(e) => updateColor('gridlineColor', e.target.value)}
                        className="w-8 h-7 rounded border cursor-pointer"
                        style={{ borderColor: 'var(--ss-input-border)' }}
                      />
                    </label>
                  </div>
                </section>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Bottom Action Bar */}
      <footer
        className="h-14 shrink-0 px-4 sm:px-6 border-t flex items-center justify-between gap-3 ss-safe-bottom"
        style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)' }}
      >
        <div className="flex items-center gap-2 min-w-0 text-xs">
          <span
            className="w-3 h-3 rounded-full shrink-0 border border-black/15"
            style={{ backgroundColor: draft.colors.primary }}
          />
          <span className="font-semibold truncate">{draft.name}</span>
          {isDirty && <span className="text-[11px] opacity-65 hidden sm:inline">· Unsaved changes</span>}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setDraft(cloneTheme(activeTheme));
              onToast('Changes reset to active theme');
            }}
            className="px-3 py-1.5 rounded border text-xs font-medium hover:bg-[var(--ss-ribbon-hover)] inline-flex items-center gap-1.5 cursor-pointer"
            style={{ borderColor: 'var(--ss-panel-border)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Changes</span>
          </button>
          <button
            onClick={() => setSaveDialog({ mode: 'new', name: `${draft.name} Custom` })}
            className="px-3 py-1.5 rounded border text-xs font-semibold hover:bg-[var(--ss-ribbon-hover)] inline-flex items-center gap-1.5 cursor-pointer"
            style={{ borderColor: 'var(--ss-primary)', color: 'var(--ss-primary)' }}
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save Theme</span>
          </button>
          <button
            onClick={() => {
              onApplyTheme(draft);
              onToast(`Applied "${draft.name}" theme`);
            }}
            className="px-4 py-1.5 text-xs font-semibold ss-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Apply Theme
          </button>
        </div>
      </footer>

      {/* Save / Rename Custom Theme Modal */}
      {saveDialog && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSaveDialog(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--ss-panel-bg)',
              borderColor: 'var(--ss-panel-border)',
              boxShadow: 'var(--ss-shadow)',
            }}
          >
            <h3 className="text-sm font-bold">
              {saveDialog.mode === 'rename' ? 'Rename Custom Theme' : 'Save Custom Theme'}
            </h3>
            <input
              autoFocus
              value={saveDialog.name}
              onChange={(e) => setSaveDialog({ ...saveDialog, name: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveDialogConfirm();
                if (e.key === 'Escape') setSaveDialog(null);
              }}
              placeholder="e.g. Emerald Studio"
              className="w-full px-3 py-2 text-xs rounded border outline-none focus:border-[var(--ss-primary)]"
              style={{
                backgroundColor: 'var(--ss-input-bg)',
                borderColor: 'var(--ss-input-border)',
                color: 'var(--ss-cell-text)',
              }}
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setSaveDialog(null)}
                className="px-3 py-1.5 rounded border text-xs cursor-pointer"
                style={{ borderColor: 'var(--ss-panel-border)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveDialogConfirm}
                className="px-4 py-1.5 text-xs font-semibold ss-btn-primary cursor-pointer"
              >
                {saveDialog.mode === 'rename' ? 'Rename' : 'Save Theme'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Custom Theme Confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--ss-panel-bg)',
              borderColor: 'var(--ss-panel-border)',
              boxShadow: 'var(--ss-shadow)',
            }}
          >
            <h3 className="text-sm font-bold text-red-600">Delete custom theme?</h3>
            <p className="text-xs opacity-80 leading-relaxed">
              <strong>{deleteTarget.name}</strong> will be permanently deleted from local browser storage.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-3 py-1.5 rounded border text-xs cursor-pointer"
                style={{ borderColor: 'var(--ss-panel-border)' }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteCustomTheme(deleteTarget.id);
                  if (draft.id === deleteTarget.id) setDraft(cloneTheme(BUILT_IN_THEMES[0]));
                  setDeleteTarget(null);
                  onToast('Deleted custom theme');
                }}
                className="px-4 py-1.5 rounded text-xs font-semibold text-white bg-red-600 hover:bg-red-700 cursor-pointer"
              >
                Delete Theme
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
