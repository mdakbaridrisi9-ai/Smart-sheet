import React, { useState } from 'react';
import {
  ClipboardPaste,
  Scissors,
  Copy,
  Paintbrush,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  WrapText,
  Merge,
  RotateCw,
  IndentIncrease,
  IndentDecrease,
  Grid,
  ChevronDown,
  ChevronUp,
  PlusSquare,
  Trash2,
  SlidersHorizontal,
  Sigma,
  ArrowDownAZ,
  ArrowDownZA,
  Filter,
  Search,
  Replace,
  Table2,
  Image as ImageIcon,
  Shapes,
  Sparkles,
  Link2,
  Type,
  BarChart3,
  LineChart,
  PieChart,
  AreaChart,
  ScatterChart,
  Heading,
  Hash,
  Palette,
  FileSpreadsheet,
  Maximize,
  Printer,
  ScissorsLineDashed,
  FunctionSquare,
  BookOpen,
  GitBranch,
  Eye,
  AlertCircle,
  RefreshCw,
  Upload,
  CheckSquare,
  Columns,
  Zap,
  Shield,
  MessageSquare,
  MessageSquarePlus,
  StickyNote,
  Lock,
  Accessibility,
  Snowflake,
  PanelTop,
  PanelLeft,
  SplitSquareHorizontal,
  ExternalLink,
  HelpCircle,
  Keyboard,
  Info,
  Download,
  Eraser,
  ArrowDownToLine,
  FolderOpen,
  Layers,
  Calculator,
  FileText,
  LayoutGrid,
} from 'lucide-react';
import {
  AppSettings,
  BorderLineStyle,
  CellStyle,
  ChartType,
  NumberFormatType,
  RibbonTab,
  SheetData,
  ThemeMode,
  ViewMode,
} from '../types/spreadsheet';

export const RIBBON_TABS: RibbonTab[] = [
  'File',
  'Home',
  'Insert',
  'Page Layout',
  'Formulas',
  'Data',
  'Review',
  'View',
  'Help',
];

const COLORS = [
  '#151a17', '#475569', '#94a3b8', '#ffffff',
  '#107c41', '#22a35d', '#e6f4ec', '#0a522a',
  '#185abd', '#0284c7', '#e8f0fe', '#0f3875',
  '#6b3fa0', '#8b5cf6', '#f2ebf9', '#442569',
  '#dc2626', '#ea580c', '#f59e0b', '#fef3c7',
  '#fde8e8', '#e0f2fe', '#dcfce7', '#fef9c3',
];

const FONTS = ['Plus Jakarta Sans', 'Arial', 'Calibri', 'Georgia', 'Times New Roman', 'Verdana', 'IBM Plex Mono'];
const SIZES = [9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28];

const SYMBOLS = ['€', '£', '¥', '₹', '©', '®', '™', '±', '×', '÷', '≤', '≥', '≠', '°', 'π', '∑', '√', '∞', '→', '★'];

interface RibbonProps {
  activeTab: RibbonTab;
  collapsed: boolean;
  activeStyle: CellStyle;
  formatPainterActive: boolean;
  showFormulas: boolean;
  showGridlines: boolean;
  showHeadings: boolean;
  showFormulaBar: boolean;
  viewMode: ViewMode;
  splitWindow: boolean;
  calcMode: 'auto' | 'manual';
  theme: ThemeMode;
  settings: AppSettings;
  activeSheet: SheetData;
  onSelectTab: (tab: RibbonTab) => void;
  onToggleCollapse: () => void;
  onApplyStyle: (patch: Partial<CellStyle>) => void;
  onApplyBorder: (mode: 'all' | 'outer' | 'thickOuter' | 'bottom' | 'top' | 'left' | 'right' | 'none', color?: string, style?: BorderLineStyle) => void;
  onAction: (action: string, payload?: unknown) => void;
}

const RibbonGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div
    className="flex flex-col justify-between h-full px-2.5 border-r shrink-0"
    style={{ borderColor: 'var(--ss-ribbon-border)' }}
  >
    <div className="flex items-center gap-1 h-[66px]">{children}</div>
    <div className="text-[10px] text-center leading-tight pb-0.5 whitespace-nowrap" style={{ color: 'var(--ss-ribbon-muted)' }}>
      {label}
    </div>
  </div>
);

const BigBtn: React.FC<{
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  title?: string;
}> = ({ icon, label, active, onClick, title }) => (
  <button
    onClick={onClick}
    title={title || label}
    className="flex flex-col items-center justify-center gap-0.5 px-2 h-[58px] min-w-[46px] rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 text-[10px] font-medium hover:bg-[var(--ss-ribbon-hover)]"
    style={{
      backgroundColor: active ? 'var(--ss-ribbon-active)' : undefined,
      color: active ? 'var(--ss-primary)' : 'var(--ss-ribbon-text)',
    }}
  >
    <span className="shrink-0">{icon}</span>
    <span className="leading-none">{label}</span>
  </button>
);

const SmallBtn: React.FC<{
  icon?: React.ReactNode;
  label?: string;
  active?: boolean;
  onClick: () => void;
  title?: string;
  className?: string;
}> = ({ icon, label, active, onClick, title, className = '' }) => (
  <button
    onClick={onClick}
    title={title || label}
    className={`inline-flex items-center justify-center gap-1 px-1.5 h-6 rounded text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 hover:bg-[var(--ss-ribbon-hover)] ${className}`}
    style={{
      backgroundColor: active ? 'var(--ss-ribbon-active)' : undefined,
      color: active ? 'var(--ss-primary)' : 'var(--ss-ribbon-text)',
    }}
  >
    {icon}
    {label && <span>{label}</span>}
  </button>
);

export const Ribbon: React.FC<RibbonProps> = ({
  activeTab,
  collapsed,
  activeStyle,
  formatPainterActive,
  showFormulas,
  showGridlines,
  showHeadings,
  showFormulaBar,
  viewMode,
  splitWindow,
  calcMode,
  theme,
  activeSheet,
  onSelectTab,
  onToggleCollapse,
  onApplyStyle,
  onApplyBorder,
  onAction,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const toggleMenu = (name: string) => setOpenMenu((m) => (m === name ? null : name));
  const closeMenus = () => setOpenMenu(null);

  return (
    <div className="w-full shrink-0 no-print select-none relative z-30">
      {/* Ribbon Tab Bar */}
      <div
        className="h-8 min-h-[32px] w-full flex items-end justify-between px-2 overflow-x-auto ss-ribbon-scroll"
        style={{ backgroundColor: 'var(--ss-tabbar-bg)' }}
      >
        <nav className="flex items-end gap-0.5 h-full" aria-label="Ribbon Tabs">
          {RIBBON_TABS.map((tab) => {
            const isFile = tab === 'File';
            const isActive = !isFile && activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => {
                  closeMenus();
                  if (isFile) {
                    onAction('openFileMenu');
                  } else {
                    onSelectTab(tab);
                  }
                }}
                className={`px-3 h-7 text-xs font-medium rounded-t transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center ${
                  isFile ? 'font-semibold mr-1' : ''
                }`}
                style={{
                  backgroundColor: isActive
                    ? 'var(--ss-tabbar-active-bg)'
                    : isFile
                    ? 'rgba(255,255,255,0.16)'
                    : 'transparent',
                  color: isActive ? 'var(--ss-tabbar-active-text)' : 'var(--ss-tabbar-text)',
                }}
              >
                {tab}
              </button>
            );
          })}
        </nav>

        <button
          onClick={onToggleCollapse}
          className="h-6 w-6 mb-1 flex items-center justify-center rounded hover:bg-white/15 cursor-pointer shrink-0"
          style={{ color: 'var(--ss-tabbar-text)' }}
          title={collapsed ? 'Expand Ribbon' : 'Collapse Ribbon'}
        >
          {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Ribbon Commands Strip */}
      {!collapsed && (
        <div
          className="w-full flex items-center overflow-x-auto overflow-y-visible ss-ribbon-scroll border-b px-1"
          style={{
            height: 'var(--ss-ribbon-height, 88px)',
            backgroundColor: 'var(--ss-ribbon-bg)',
            borderColor: 'var(--ss-ribbon-border)',
            color: 'var(--ss-ribbon-text)',
          }}
        >
          {/* Click-outside backdrop for ribbon popovers */}
          {openMenu && <div className="fixed inset-0 z-30" onClick={closeMenus} />}

          {/* ================= HOME TAB ================= */}
          {activeTab === 'Home' && (
            <>
              <RibbonGroup label="Clipboard">
                <BigBtn
                  icon={<ClipboardPaste className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />}
                  label="Paste"
                  onClick={() => onAction('paste')}
                  title="Paste (Ctrl+V)"
                />
                <div className="flex flex-col gap-0.5">
                  <SmallBtn icon={<Scissors className="w-3.5 h-3.5" />} label="Cut" onClick={() => onAction('cut')} title="Cut (Ctrl+X)" />
                  <SmallBtn icon={<Copy className="w-3.5 h-3.5" />} label="Copy" onClick={() => onAction('copy')} title="Copy (Ctrl+C)" />
                  <SmallBtn
                    icon={<Paintbrush className="w-3.5 h-3.5" />}
                    label="Painter"
                    active={formatPainterActive}
                    onClick={() => onAction('formatPainter')}
                    title="Format Painter"
                  />
                </div>
              </RibbonGroup>

              <RibbonGroup label="Font">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <select
                      aria-label="Font Family"
                      value={activeStyle.fontFamily || 'Plus Jakarta Sans'}
                      onChange={(e) => onApplyStyle({ fontFamily: e.target.value })}
                      className="h-6 px-1.5 text-[11px] rounded border outline-none w-32"
                      style={{
                        backgroundColor: 'var(--ss-input-bg)',
                        borderColor: 'var(--ss-input-border)',
                        color: 'var(--ss-cell-text)',
                      }}
                    >
                      {FONTS.map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                    <select
                      aria-label="Font Size"
                      value={activeStyle.fontSize || 12}
                      onChange={(e) => onApplyStyle({ fontSize: Number(e.target.value) })}
                      className="h-6 px-1 text-[11px] rounded border outline-none w-12 font-mono-num"
                      style={{
                        backgroundColor: 'var(--ss-input-bg)',
                        borderColor: 'var(--ss-input-border)',
                        color: 'var(--ss-cell-text)',
                      }}
                    >
                      {SIZES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-0.5 relative">
                    <SmallBtn icon={<Bold className="w-3.5 h-3.5" />} active={activeStyle.bold} onClick={() => onApplyStyle({ bold: !activeStyle.bold })} title="Bold (Ctrl+B)" />
                    <SmallBtn icon={<Italic className="w-3.5 h-3.5" />} active={activeStyle.italic} onClick={() => onApplyStyle({ italic: !activeStyle.italic })} title="Italic (Ctrl+I)" />
                    <SmallBtn icon={<Underline className="w-3.5 h-3.5" />} active={activeStyle.underline} onClick={() => onApplyStyle({ underline: !activeStyle.underline })} title="Underline (Ctrl+U)" />
                    <SmallBtn icon={<Strikethrough className="w-3.5 h-3.5" />} active={activeStyle.strikethrough} onClick={() => onApplyStyle({ strikethrough: !activeStyle.strikethrough })} title="Strikethrough" />

                    {/* Font Color */}
                    <div className="relative">
                      <SmallBtn
                        onClick={() => toggleMenu('fontColor')}
                        title="Font Color"
                        icon={
                          <span className="flex flex-col items-center leading-none font-bold text-xs">
                            A
                            <span className="w-3.5 h-1 rounded-xs" style={{ backgroundColor: activeStyle.color || '#151a17' }} />
                          </span>
                        }
                      />
                      {openMenu === 'fontColor' && (
                        <div
                          className="absolute left-0 top-7 z-50 p-2 rounded border grid grid-cols-6 gap-1 w-44"
                          style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)', boxShadow: 'var(--ss-shadow)' }}
                        >
                          {COLORS.map((col) => (
                            <button
                              key={col}
                              onClick={() => {
                                onApplyStyle({ color: col });
                                closeMenus();
                              }}
                              className="w-5 h-5 rounded-sm border cursor-pointer hover:scale-110 transition-transform"
                              style={{ backgroundColor: col, borderColor: 'rgba(0,0,0,0.2)' }}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Fill Color */}
                    <div className="relative">
                      <SmallBtn
                        onClick={() => toggleMenu('fillColor')}
                        title="Fill Color"
                        icon={
                          <span className="flex flex-col items-center leading-none text-[10px]">
                            <Palette className="w-3 h-3" />
                            <span className="w-3.5 h-1 rounded-xs" style={{ backgroundColor: activeStyle.fillColor || '#e6f4ec' }} />
                          </span>
                        }
                      />
                      {openMenu === 'fillColor' && (
                        <div
                          className="absolute left-0 top-7 z-50 p-2 rounded border w-44"
                          style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)', boxShadow: 'var(--ss-shadow)' }}
                        >
                          <div className="grid grid-cols-6 gap-1 mb-1.5">
                            {COLORS.map((col) => (
                              <button
                                key={col}
                                onClick={() => {
                                  onApplyStyle({ fillColor: col });
                                  closeMenus();
                                }}
                                className="w-5 h-5 rounded-sm border cursor-pointer hover:scale-110 transition-transform"
                                style={{ backgroundColor: col, borderColor: 'rgba(0,0,0,0.2)' }}
                              />
                            ))}
                          </div>
                          <button
                            onClick={() => {
                              onApplyStyle({ fillColor: undefined });
                              closeMenus();
                            }}
                            className="w-full text-center text-[11px] py-1 rounded border hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                            style={{ borderColor: 'var(--ss-input-border)' }}
                          >
                            No Fill
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Borders */}
                    <div className="relative">
                      <SmallBtn icon={<Grid className="w-3.5 h-3.5" />} onClick={() => toggleMenu('borders')} title="Borders" />
                      {openMenu === 'borders' && (
                        <div
                          className="absolute left-0 top-7 z-50 w-44 py-1 rounded border text-xs"
                          style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)', boxShadow: 'var(--ss-shadow)' }}
                        >
                          {[
                            ['all', 'All Borders'],
                            ['outer', 'Outside Borders'],
                            ['thickOuter', 'Thick Box Border'],
                            ['bottom', 'Bottom Border'],
                            ['top', 'Top Border'],
                            ['left', 'Left Border'],
                            ['right', 'Right Border'],
                            ['none', 'No Border'],
                          ].map(([id, label]) => (
                            <button
                              key={id}
                              onClick={() => {
                                onApplyBorder(id as 'all');
                                closeMenus();
                              }}
                              className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Alignment">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-0.5">
                    <SmallBtn icon={<AlignVerticalJustifyStart className="w-3.5 h-3.5" />} active={activeStyle.vAlign === 'top'} onClick={() => onApplyStyle({ vAlign: 'top' })} title="Top Align" />
                    <SmallBtn icon={<AlignVerticalJustifyCenter className="w-3.5 h-3.5" />} active={!activeStyle.vAlign || activeStyle.vAlign === 'middle'} onClick={() => onApplyStyle({ vAlign: 'middle' })} title="Middle Align" />
                    <SmallBtn icon={<AlignVerticalJustifyEnd className="w-3.5 h-3.5" />} active={activeStyle.vAlign === 'bottom'} onClick={() => onApplyStyle({ vAlign: 'bottom' })} title="Bottom Align" />
                    <div className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--ss-ribbon-border)' }} />
                    <SmallBtn icon={<RotateCw className="w-3.5 h-3.5" />} onClick={() => onApplyStyle({ rotation: ((activeStyle.rotation || 0) + 45) % 135 === 0 ? 0 : (activeStyle.rotation || 0) - 45 })} title="Text Orientation" />
                    <SmallBtn icon={<IndentDecrease className="w-3.5 h-3.5" />} onClick={() => onApplyStyle({ indent: Math.max(0, (activeStyle.indent || 0) - 1) })} title="Decrease Indent" />
                    <SmallBtn icon={<IndentIncrease className="w-3.5 h-3.5" />} onClick={() => onApplyStyle({ indent: Math.min(6, (activeStyle.indent || 0) + 1) })} title="Increase Indent" />
                  </div>
                  <div className="flex items-center gap-0.5">
                    <SmallBtn icon={<AlignLeft className="w-3.5 h-3.5" />} active={activeStyle.hAlign === 'left'} onClick={() => onApplyStyle({ hAlign: 'left' })} title="Align Left" />
                    <SmallBtn icon={<AlignCenter className="w-3.5 h-3.5" />} active={activeStyle.hAlign === 'center'} onClick={() => onApplyStyle({ hAlign: 'center' })} title="Center" />
                    <SmallBtn icon={<AlignRight className="w-3.5 h-3.5" />} active={activeStyle.hAlign === 'right'} onClick={() => onApplyStyle({ hAlign: 'right' })} title="Align Right" />
                    <div className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--ss-ribbon-border)' }} />
                    <SmallBtn icon={<WrapText className="w-3.5 h-3.5" />} active={activeStyle.wrapText} onClick={() => onApplyStyle({ wrapText: !activeStyle.wrapText })} title="Wrap Text" />
                    <SmallBtn icon={<Merge className="w-3.5 h-3.5" />} label="Merge" onClick={() => onAction('mergeCenter')} title="Merge & Center" />
                  </div>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Number">
                <div className="flex flex-col gap-1">
                  <select
                    aria-label="Number Format"
                    value={activeStyle.numberFormat || 'general'}
                    onChange={(e) => onApplyStyle({ numberFormat: e.target.value as NumberFormatType })}
                    className="h-6 px-1.5 text-[11px] rounded border outline-none w-28"
                    style={{
                      backgroundColor: 'var(--ss-input-bg)',
                      borderColor: 'var(--ss-input-border)',
                      color: 'var(--ss-cell-text)',
                    }}
                  >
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
                  <div className="flex items-center gap-0.5 font-mono-num">
                    <SmallBtn label="$" onClick={() => onApplyStyle({ numberFormat: 'currency', decimals: 2 })} title="Currency" />
                    <SmallBtn label="%" onClick={() => onApplyStyle({ numberFormat: 'percentage', decimals: 1 })} title="Percentage" />
                    <SmallBtn label="," onClick={() => onApplyStyle({ numberFormat: 'number', decimals: 2 })} title="Comma Style" />
                    <SmallBtn label=".0+" onClick={() => onApplyStyle({ decimals: Math.min(8, (activeStyle.decimals ?? 2) + 1) })} title="Increase Decimal" />
                    <SmallBtn label=".0-" onClick={() => onApplyStyle({ decimals: Math.max(0, (activeStyle.decimals ?? 2) - 1) })} title="Decrease Decimal" />
                  </div>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Styles">
                <BigBtn icon={<SlidersHorizontal className="w-5 h-5" style={{ color: '#d97706' }} />} label="Conditional" onClick={() => onAction('openConditional')} />
                <BigBtn icon={<Table2 className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="As Table" onClick={() => onAction('formatAsTable')} />
                <div className="relative">
                  <BigBtn icon={<Palette className="w-5 h-5" style={{ color: '#6b3fa0' }} />} label="Cell Style" onClick={() => toggleMenu('cellStyle')} />
                  {openMenu === 'cellStyle' && (
                    <div
                      className="absolute left-0 top-[62px] z-50 w-44 py-1 rounded border text-xs"
                      style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)', boxShadow: 'var(--ss-shadow)' }}
                    >
                      {[
                        { label: 'Title Banner', style: { bold: true, fontSize: 15, fillColor: '#107c41', color: '#ffffff' } },
                        { label: 'Header Accent', style: { bold: true, fillColor: '#e6f4ec', color: '#0a522a' } },
                        { label: 'Good / Target', style: { fillColor: '#dcfce7', color: '#166534' } },
                        { label: 'Warning / Neutral', style: { fillColor: '#fef9c3', color: '#854d0e' } },
                        { label: 'Bad / Alert', style: { fillColor: '#fee2e2', color: '#991b1b' } },
                        { label: 'Total Row', style: { bold: true, fillColor: '#f1f5f9', borders: { top: { style: 'medium', color: '#334155' }, bottom: { style: 'double', color: '#334155' } } } },
                      ].map((cs) => (
                        <button
                          key={cs.label}
                          onClick={() => {
                            onApplyStyle(cs.style as Partial<CellStyle>);
                            closeMenus();
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                        >
                          {cs.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </RibbonGroup>

              <RibbonGroup label="Cells">
                <div className="flex flex-col gap-0.5">
                  <SmallBtn icon={<PlusSquare className="w-3.5 h-3.5" />} label="Insert Row" onClick={() => onAction('insertRow')} />
                  <SmallBtn icon={<Trash2 className="w-3.5 h-3.5" />} label="Delete Row" onClick={() => onAction('deleteRow')} />
                  <SmallBtn icon={<SlidersHorizontal className="w-3.5 h-3.5" />} label="Format" onClick={() => onAction('openFormatCells')} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <SmallBtn icon={<PlusSquare className="w-3.5 h-3.5" />} label="Insert Col" onClick={() => onAction('insertCol')} />
                  <SmallBtn icon={<Trash2 className="w-3.5 h-3.5" />} label="Delete Col" onClick={() => onAction('deleteCol')} />
                  <SmallBtn icon={<Columns className="w-3.5 h-3.5" />} label="Size" onClick={() => onAction('openSizeModal')} />
                </div>
              </RibbonGroup>

              <RibbonGroup label="Editing">
                <div className="relative">
                  <BigBtn icon={<Sigma className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="AutoSum" onClick={() => onAction('autoSum', 'SUM')} title="AutoSum (Alt+=)" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <SmallBtn icon={<ArrowDownToLine className="w-3.5 h-3.5" />} label="Fill Down" onClick={() => onAction('fillDown')} />
                  <SmallBtn icon={<Eraser className="w-3.5 h-3.5" />} label="Clear" onClick={() => onAction('clearCells')} />
                  <SmallBtn icon={<CheckSquare className="w-3.5 h-3.5" />} label="Select All" onClick={() => onAction('selectAll')} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <SmallBtn icon={<Filter className="w-3.5 h-3.5" />} label="Filter" active={!!activeSheet.filter} onClick={() => onAction('toggleFilter')} />
                  <SmallBtn icon={<Search className="w-3.5 h-3.5" />} label="Find" onClick={() => onAction('openFind')} title="Find (Ctrl+F)" />
                  <SmallBtn icon={<Replace className="w-3.5 h-3.5" />} label="Replace" onClick={() => onAction('openReplace')} title="Replace (Ctrl+H)" />
                </div>
              </RibbonGroup>
            </>
          )}

          {/* ================= INSERT TAB ================= */}
          {activeTab === 'Insert' && (
            <>
              <RibbonGroup label="Tables">
                <BigBtn icon={<LayoutGrid className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="PivotTable" onClick={() => onAction('openPivot')} />
                <BigBtn icon={<Table2 className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="Table" onClick={() => onAction('formatAsTable')} />
              </RibbonGroup>

              <RibbonGroup label="Illustrations">
                <BigBtn icon={<ImageIcon className="w-5 h-5" />} label="Pictures" onClick={() => onAction('insertImage')} />
                <div className="relative">
                  <BigBtn icon={<Shapes className="w-5 h-5" />} label="Shapes" onClick={() => toggleMenu('shapes')} />
                  {openMenu === 'shapes' && (
                    <div
                      className="absolute left-0 top-[62px] z-50 w-40 py-1 rounded border text-xs"
                      style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)', boxShadow: 'var(--ss-shadow)' }}
                    >
                      {[
                        ['rect', 'Rectangle'],
                        ['rounded', 'Rounded Box'],
                        ['circle', 'Circle / Oval'],
                        ['diamond', 'Diamond'],
                        ['triangle', 'Triangle'],
                        ['arrow', 'Arrow'],
                      ].map(([type, label]) => (
                        <button
                          key={type}
                          onClick={() => {
                            onAction('insertShape', type);
                            closeMenus();
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="relative">
                  <BigBtn icon={<Sparkles className="w-5 h-5" />} label="Icons" onClick={() => toggleMenu('icons')} />
                  {openMenu === 'icons' && (
                    <div
                      className="absolute left-0 top-[62px] z-50 w-48 p-2 rounded border grid grid-cols-3 gap-1 text-[10px]"
                      style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)', boxShadow: 'var(--ss-shadow)' }}
                    >
                      {['Star', 'TrendingUp', 'AlertTriangle', 'CheckCircle2', 'Target', 'Award', 'Calendar', 'DollarSign', 'Users', 'Zap', 'Flag', 'Heart'].map((ic) => (
                        <button
                          key={ic}
                          onClick={() => {
                            onAction('insertIcon', ic);
                            closeMenus();
                          }}
                          className="px-1.5 py-1.5 rounded hover:bg-[var(--ss-ribbon-hover)] cursor-pointer text-center truncate"
                        >
                          {ic}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </RibbonGroup>

              <RibbonGroup label="Charts">
                {(
                  [
                    ['column', 'Column', <BarChart3 className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />],
                    ['bar', 'Bar', <BarChart3 className="w-5 h-5 rotate-90" style={{ color: '#185abd' }} />],
                    ['line', 'Line', <LineChart className="w-5 h-5" style={{ color: '#0284c7' }} />],
                    ['pie', 'Pie', <PieChart className="w-5 h-5" style={{ color: '#d97706' }} />],
                    ['doughnut', 'Doughnut', <PieChart className="w-5 h-5" style={{ color: '#6b3fa0' }} />],
                    ['area', 'Area', <AreaChart className="w-5 h-5" style={{ color: '#0d9488' }} />],
                    ['scatter', 'Scatter', <ScatterChart className="w-5 h-5" style={{ color: '#dc2626' }} />],
                  ] as [ChartType, string, React.ReactNode][]
                ).map(([t, label, icon]) => (
                  <BigBtn key={t} icon={icon} label={label} onClick={() => onAction('insertChart', t)} />
                ))}
              </RibbonGroup>

              <RibbonGroup label="Links & Text">
                <BigBtn icon={<Link2 className="w-5 h-5" />} label="Hyperlink" onClick={() => onAction('openHyperlink')} />
                <BigBtn icon={<Type className="w-5 h-5" />} label="Text Box" onClick={() => onAction('insertTextBox')} />
                <BigBtn icon={<Heading className="w-5 h-5" />} label="Header/Ftr" onClick={() => onAction('openPageSetup')} />
                <div className="relative">
                  <BigBtn icon={<Hash className="w-5 h-5" />} label="Symbols" onClick={() => toggleMenu('symbols')} />
                  {openMenu === 'symbols' && (
                    <div
                      className="absolute right-0 top-[62px] z-50 w-52 p-2 rounded border grid grid-cols-5 gap-1"
                      style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)', boxShadow: 'var(--ss-shadow)' }}
                    >
                      {SYMBOLS.map((sym) => (
                        <button
                          key={sym}
                          onClick={() => {
                            onAction('insertSymbol', sym);
                            closeMenus();
                          }}
                          className="h-7 rounded hover:bg-[var(--ss-ribbon-hover)] font-mono-num text-sm cursor-pointer"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </RibbonGroup>
            </>
          )}

          {/* ================= PAGE LAYOUT TAB ================= */}
          {activeTab === 'Page Layout' && (
            <>
              <RibbonGroup label="Themes">
                <BigBtn icon={<Palette className="w-5 h-5" style={{ color: '#107c41' }} />} label="Green" active={theme === 'green'} onClick={() => onAction('setTheme', 'green')} />
                <BigBtn icon={<Palette className="w-5 h-5" style={{ color: '#185abd' }} />} label="Blue" active={theme === 'blue'} onClick={() => onAction('setTheme', 'blue')} />
                <BigBtn icon={<Palette className="w-5 h-5" style={{ color: '#6b3fa0' }} />} label="Purple" active={theme === 'purple'} onClick={() => onAction('setTheme', 'purple')} />
                <BigBtn icon={<Palette className="w-5 h-5" style={{ color: '#475569' }} />} label="Dark" active={theme === 'dark'} onClick={() => onAction('setTheme', 'dark')} />
                <BigBtn icon={<SlidersHorizontal className="w-5 h-5" />} label="Colors/Fonts" onClick={() => onAction('openSettings')} />
              </RibbonGroup>

              <RibbonGroup label="Page Setup">
                <BigBtn icon={<FileSpreadsheet className="w-5 h-5" />} label="Margins" onClick={() => onAction('openPageSetup')} />
                <BigBtn icon={<RotateCw className="w-5 h-5" />} label={activeSheet.pageSetup.orientation === 'landscape' ? 'Landscape' : 'Portrait'} onClick={() => onAction('toggleOrientation')} />
                <BigBtn icon={<FileText className="w-5 h-5" />} label={activeSheet.pageSetup.paperSize} onClick={() => onAction('openPageSetup')} />
                <BigBtn icon={<ScissorsLineDashed className="w-5 h-5" />} label="Print Area" onClick={() => onAction('setPrintArea')} />
                <BigBtn icon={<Scissors className="w-5 h-5" />} label="Breaks" onClick={() => onAction('setViewMode', 'pageBreak')} />
                <BigBtn icon={<Palette className="w-5 h-5" />} label="Background" onClick={() => onAction('openPageSetup')} />
                <BigBtn icon={<Heading className="w-5 h-5" />} label="Print Titles" onClick={() => onAction('openPageSetup')} />
              </RibbonGroup>

              <RibbonGroup label="Scale to Fit">
                <BigBtn icon={<Maximize className="w-5 h-5" />} label={`${activeSheet.pageSetup.scaleToFit}% Fit`} onClick={() => onAction('openPageSetup')} />
                <BigBtn icon={<Printer className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="Print" onClick={() => onAction('printPreview')} />
              </RibbonGroup>
            </>
          )}

          {/* ================= FORMULAS TAB ================= */}
          {activeTab === 'Formulas' && (
            <>
              <RibbonGroup label="Function Library">
                <BigBtn icon={<FunctionSquare className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="Insert fx" onClick={() => onAction('openInsertFunction')} />
                <BigBtn icon={<Sigma className="w-5 h-5" />} label="AutoSum" onClick={() => onAction('autoSum', 'SUM')} />
                <div className="flex flex-col gap-0.5">
                  <SmallBtn icon={<BookOpen className="w-3.5 h-3.5" />} label="Math & Trig" onClick={() => onAction('openInsertFunction', 'Mathematical')} />
                  <SmallBtn icon={<BookOpen className="w-3.5 h-3.5" />} label="Statistical" onClick={() => onAction('openInsertFunction', 'Statistical')} />
                  <SmallBtn icon={<BookOpen className="w-3.5 h-3.5" />} label="Logical" onClick={() => onAction('openInsertFunction', 'Logical')} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <SmallBtn icon={<BookOpen className="w-3.5 h-3.5" />} label="Conditional" onClick={() => onAction('openInsertFunction', 'Conditional')} />
                  <SmallBtn icon={<BookOpen className="w-3.5 h-3.5" />} label="Lookup" onClick={() => onAction('openInsertFunction', 'Lookup')} />
                  <SmallBtn icon={<BookOpen className="w-3.5 h-3.5" />} label="Text / Date" onClick={() => onAction('openInsertFunction', 'Text')} />
                </div>
              </RibbonGroup>

              <RibbonGroup label="Defined Names">
                <BigBtn icon={<Layers className="w-5 h-5" />} label="Name Mgr" onClick={() => onAction('openNameManager')} />
                <BigBtn icon={<PlusSquare className="w-5 h-5" />} label="Define Name" onClick={() => onAction('openNameManager')} />
              </RibbonGroup>

              <RibbonGroup label="Formula Auditing">
                <BigBtn icon={<GitBranch className="w-5 h-5" style={{ color: '#1d70b8' }} />} label="Precedents" onClick={() => onAction('tracePrecedents')} />
                <BigBtn icon={<GitBranch className="w-5 h-5 rotate-180" style={{ color: '#15803d' }} />} label="Dependents" onClick={() => onAction('traceDependents')} />
                <BigBtn icon={<Eye className="w-5 h-5" />} label="Show fx" active={showFormulas} onClick={() => onAction('toggleShowFormulas')} />
                <BigBtn icon={<AlertCircle className="w-5 h-5" style={{ color: '#d97706' }} />} label="Error Check" onClick={() => onAction('openErrorCheck')} />
                <BigBtn icon={<Eraser className="w-5 h-5" />} label="Clear Arrows" onClick={() => onAction('clearArrows')} />
              </RibbonGroup>

              <RibbonGroup label="Calculation">
                <BigBtn
                  icon={<Calculator className="w-5 h-5" />}
                  label={calcMode === 'auto' ? 'Auto Calc' : 'Manual'}
                  active={calcMode === 'auto'}
                  onClick={() => onAction('toggleCalcMode')}
                />
                <BigBtn icon={<RefreshCw className="w-5 h-5" />} label="Recalculate" onClick={() => onAction('recalculate')} />
              </RibbonGroup>
            </>
          )}

          {/* ================= DATA TAB ================= */}
          {activeTab === 'Data' && (
            <>
              <RibbonGroup label="Get & Transform">
                <BigBtn icon={<FolderOpen className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="Get Data" onClick={() => onAction('importFile')} />
                <BigBtn icon={<Upload className="w-5 h-5" />} label="Import CSV" onClick={() => onAction('importFile')} />
                <BigBtn icon={<FileSpreadsheet className="w-5 h-5" />} label="Import XLSX" onClick={() => onAction('importFile')} />
                <BigBtn icon={<RefreshCw className="w-5 h-5" />} label="Refresh All" onClick={() => onAction('recalculate')} />
              </RibbonGroup>

              <RibbonGroup label="Sort & Filter">
                <BigBtn icon={<ArrowDownAZ className="w-5 h-5" />} label="Sort A–Z" onClick={() => onAction('sortAsc')} />
                <BigBtn icon={<ArrowDownZA className="w-5 h-5" />} label="Sort Z–A" onClick={() => onAction('sortDesc')} />
                <BigBtn icon={<SlidersHorizontal className="w-5 h-5" />} label="Custom Sort" onClick={() => onAction('openCustomSort')} />
                <BigBtn icon={<Filter className="w-5 h-5" style={{ color: activeSheet.filter ? 'var(--ss-primary)' : undefined }} />} label="Filter" active={!!activeSheet.filter} onClick={() => onAction('toggleFilter')} />
                <BigBtn icon={<Eraser className="w-5 h-5" />} label="Clear Filter" onClick={() => onAction('clearFilter')} />
              </RibbonGroup>

              <RibbonGroup label="Data Tools">
                <BigBtn icon={<Trash2 className="w-5 h-5" />} label="Remove Dup" onClick={() => onAction('openRemoveDuplicates')} />
                <BigBtn icon={<Columns className="w-5 h-5" />} label="Text to Cols" onClick={() => onAction('openTextToColumns')} />
                <BigBtn icon={<Zap className="w-5 h-5" style={{ color: '#d97706' }} />} label="Flash Fill" onClick={() => onAction('flashFill')} />
                <BigBtn icon={<Shield className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="Validation" onClick={() => onAction('openValidation')} />
              </RibbonGroup>

              <RibbonGroup label="Outline">
                <BigBtn icon={<Layers className="w-5 h-5" />} label="Group" onClick={() => onAction('groupRows')} />
                <BigBtn icon={<Layers className="w-5 h-5 opacity-60" />} label="Ungroup" onClick={() => onAction('ungroupRows')} />
                <BigBtn icon={<Sigma className="w-5 h-5" />} label="Subtotal" onClick={() => onAction('openSubtotal')} />
              </RibbonGroup>
            </>
          )}

          {/* ================= REVIEW TAB ================= */}
          {activeTab === 'Review' && (
            <>
              <RibbonGroup label="Proofing">
                <BigBtn icon={<CheckSquare className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="Spelling" onClick={() => onAction('spellCheck')} />
                <BigBtn icon={<Accessibility className="w-5 h-5" />} label="Accessibility" onClick={() => onAction('openAccessibility')} />
              </RibbonGroup>

              <RibbonGroup label="Comments & Notes">
                <BigBtn icon={<MessageSquarePlus className="w-5 h-5" />} label="New Comment" onClick={() => onAction('openComment')} />
                <BigBtn icon={<MessageSquare className="w-5 h-5" />} label="Edit Comment" onClick={() => onAction('openComment')} />
                <BigBtn icon={<Trash2 className="w-5 h-5" />} label="Del Comment" onClick={() => onAction('deleteComment')} />
                <BigBtn icon={<StickyNote className="w-5 h-5" style={{ color: '#d97706' }} />} label="New Note" onClick={() => onAction('openNote')} />
              </RibbonGroup>

              <RibbonGroup label="Protect">
                <BigBtn
                  icon={<Lock className="w-5 h-5" style={{ color: activeSheet.protected ? '#dc2626' : 'var(--ss-primary)' }} />}
                  label={activeSheet.protected ? 'Unprotect' : 'Protect Sheet'}
                  active={activeSheet.protected}
                  onClick={() => onAction('openProtectSheet')}
                />
                <BigBtn icon={<Shield className="w-5 h-5" />} label="Protect Book" onClick={() => onAction('toggleProtectWorkbook')} />
              </RibbonGroup>
            </>
          )}

          {/* ================= VIEW TAB ================= */}
          {activeTab === 'View' && (
            <>
              <RibbonGroup label="Workbook Views">
                <BigBtn icon={<Grid className="w-5 h-5" />} label="Normal" active={viewMode === 'normal'} onClick={() => onAction('setViewMode', 'normal')} />
                <BigBtn icon={<FileText className="w-5 h-5" />} label="Page Layout" active={viewMode === 'pageLayout'} onClick={() => onAction('setViewMode', 'pageLayout')} />
                <BigBtn icon={<Scissors className="w-5 h-5" />} label="Page Break" active={viewMode === 'pageBreak'} onClick={() => onAction('setViewMode', 'pageBreak')} />
              </RibbonGroup>

              <RibbonGroup label="Show">
                <div className="flex flex-col gap-0.5 justify-center">
                  <SmallBtn active={showGridlines} onClick={() => onAction('toggleGridlines')} label={`${showGridlines ? '✓ ' : ''}Gridlines`} />
                  <SmallBtn active={showHeadings} onClick={() => onAction('toggleHeadings')} label={`${showHeadings ? '✓ ' : ''}Headings`} />
                  <SmallBtn active={showFormulaBar} onClick={() => onAction('toggleFormulaBar')} label={`${showFormulaBar ? '✓ ' : ''}Formula Bar`} />
                </div>
              </RibbonGroup>

              <RibbonGroup label="Zoom">
                <BigBtn icon={<Search className="w-5 h-5" />} label="100% Zoom" onClick={() => onAction('setZoom', 100)} />
                <BigBtn icon={<Maximize className="w-5 h-5" />} label="Full Screen" onClick={() => onAction('toggleFullscreen')} />
              </RibbonGroup>

              <RibbonGroup label="Window">
                <BigBtn icon={<Snowflake className="w-5 h-5" style={{ color: '#0284c7' }} />} label="Freeze Panes" active={activeSheet.freezeRows > 0 || activeSheet.freezeCols > 0} onClick={() => onAction('freezeAtActive')} />
                <BigBtn icon={<PanelTop className="w-5 h-5" />} label="Freeze Top" active={activeSheet.freezeRows === 1} onClick={() => onAction('freezeTopRow')} />
                <BigBtn icon={<PanelLeft className="w-5 h-5" />} label="Freeze Col" active={activeSheet.freezeCols === 1} onClick={() => onAction('freezeFirstCol')} />
                <BigBtn icon={<SplitSquareHorizontal className="w-5 h-5" />} label="Split" active={splitWindow} onClick={() => onAction('toggleSplit')} />
                <BigBtn icon={<ExternalLink className="w-5 h-5" />} label="New Window" onClick={() => onAction('newWindow')} />
              </RibbonGroup>
            </>
          )}

          {/* ================= HELP TAB ================= */}
          {activeTab === 'Help' && (
            <>
              <RibbonGroup label="Support">
                <BigBtn icon={<HelpCircle className="w-5 h-5" style={{ color: 'var(--ss-primary)' }} />} label="Guide" onClick={() => onAction('openHelp')} />
                <BigBtn icon={<Keyboard className="w-5 h-5" />} label="Shortcuts" onClick={() => onAction('openShortcuts')} />
                <BigBtn icon={<BookOpen className="w-5 h-5" />} label="Formulas" onClick={() => onAction('openInsertFunction')} />
                <BigBtn icon={<Download className="w-5 h-5" />} label="Export Guide" onClick={() => onAction('openFileMenu')} />
                <BigBtn icon={<Info className="w-5 h-5" />} label="About" onClick={() => onAction('openAbout')} />
              </RibbonGroup>
            </>
          )}
        </div>
      )}
    </div>
  );
};
