import React, { useMemo, useState } from 'react';
import {
  Home,
  FilePlus2,
  FolderOpen,
  Clock,
  LayoutGrid,
  Trash2,
  Settings,
  Info,
  Search,
  FileSpreadsheet,
  MoreHorizontal,
  ArrowLeft,
  RotateCcw,
  Copy,
  Edit3,
  EyeOff,
  Upload,
  Menu,
  X,
  Plus,
  Palette,
  Download,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { WorkbookData } from '../types/spreadsheet';
import {
  TEMPLATE_CATALOG,
  TEMPLATE_CATEGORIES,
  TemplateCategory,
  TemplateMeta,
} from '../utils/templates';

type StartView = 'home' | 'new' | 'open' | 'recent' | 'templates' | 'trash' | 'about';

interface WelcomeScreenProps {
  workbooks: WorkbookData[];
  onCreateBlank: () => void;
  onCreateFromTemplate: (templateId: string) => void;
  onOpenFromDevice: () => void;
  onOpenWorkbook: (id: string) => void;
  onRenameWorkbook: (id: string, newName: string) => void;
  onDuplicateWorkbook: (id: string) => void;
  onRemoveFromRecent: (id: string) => void;
  onMoveToTrash: (id: string) => void;
  onRestoreFromTrash: (id: string) => void;
  onDeletePermanently: (id: string) => void;
  onOpenSettings: () => void;
  onOpenThemeStudio: () => void;
  onOpenInstall: () => void;
  isPWAInstalled: boolean;
  isPWAInstallable: boolean;
  activeThemeName: string;
}

function estimateSize(wb: WorkbookData): string {
  try {
    const bytes = new Blob([JSON.stringify(wb)]).size;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  } catch {
    return '—';
  }
}

function formatModified(ts: number): string {
  const diffMs = Date.now() - ts;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

/** Crisp miniature SVG spreadsheet preview thumbnail tailored per template */
const TemplateThumbnail: React.FC<{ template: TemplateMeta }> = ({ template }) => {
  const { accent, previewType } = template;
  const isChart = previewType === 'dashboard' || previewType === 'sales' || previewType === 'financial';
  const isBlank = previewType === 'blank';

  return (
    <div
      className="w-full h-[108px] rounded border overflow-hidden relative flex items-center justify-center"
      style={{
        backgroundColor: '#ffffff',
        borderColor: 'var(--ss-panel-border)',
      }}
    >
      {isBlank ? (
        <svg viewBox="0 0 180 100" className="w-full h-full">
          <rect x="0" y="0" width="180" height="100" fill="#ffffff" />
          <rect x="0" y="0" width="180" height="14" fill="#f0f4f1" />
          <rect x="0" y="0" width="22" height="100" fill="#f0f4f1" />
          {[14, 31, 48, 65, 82].map((y) => (
            <line key={y} x1="0" y1={y} x2="180" y2={y} stroke="#e2e8e4" strokeWidth="1" />
          ))}
          {[22, 62, 102, 142].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="100" stroke="#e2e8e4" strokeWidth="1" />
          ))}
          <rect x="22" y="14" width="40" height="17" fill="#e6f4ec" stroke={accent} strokeWidth="1.5" />
          <circle cx="90" cy="54" r="16" fill="#e6f4ec" />
          <path d="M90 46v16M82 54h16" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 180 100" className="w-full h-full">
          <rect x="0" y="0" width="180" height="100" fill="#ffffff" />
          {/* Header Banner */}
          <rect x="8" y="8" width="164" height="15" rx="2" fill={accent} />
          <rect x="14" y="13" width="68" height="4.5" rx="1" fill="#ffffff" fillOpacity="0.92" />
          <rect x="136" y="13" width="30" height="4.5" rx="1" fill="#ffffff" fillOpacity="0.55" />
          {/* Table Header Row */}
          <rect x="8" y="28" width="164" height="9" fill={accent} fillOpacity="0.16" />
          {[14, 62, 104, 142].map((x, i) => (
            <rect key={x} x={x} y="31" width={i === 0 ? 34 : 24} height="3" rx="1" fill={accent} fillOpacity="0.8" />
          ))}
          {/* Data Rows */}
          {[42, 54, 66, 78].map((y, idx) => (
            <g key={y}>
              {idx % 2 === 1 && <rect x="8" y={y - 3} width="164" height="11" fill="#f5f8f6" />}
              <rect x="14" y={y} width={38 - (idx % 2) * 8} height="3.5" rx="1" fill="#64748b" fillOpacity="0.55" />
              <rect x="62" y={y} width={22} height="3.5" rx="1" fill="#94a3b8" fillOpacity="0.6" />
              {!isChart ? (
                <>
                  <rect x="104" y={y} width={18 + (idx % 3) * 4} height="3.5" rx="1" fill="#94a3b8" fillOpacity="0.6" />
                  <rect
                    x="142"
                    y={y - 1}
                    width={idx === 1 && previewType === 'inventory' ? 22 : 24}
                    height="5"
                    rx="1"
                    fill={
                      previewType === 'inventory' && idx === 1
                        ? '#ef4444'
                        : previewType === 'attendance'
                        ? idx === 2 ? '#ef4444' : '#22a35d'
                        : accent
                    }
                    fillOpacity={previewType === 'project' || previewType === 'expense' ? 0.5 : 0.75}
                  />
                </>
              ) : null}
            </g>
          ))}
          {/* Mini Chart for Analytics Templates */}
          {isChart && (
            <g>
              <rect x="100" y="42" width="70" height="48" rx="2" fill="#f8faf9" stroke="#e2e8e4" strokeWidth="1" />
              <rect x="108" y="68" width="9" height="16" rx="1" fill={accent} fillOpacity="0.55" />
              <rect x="122" y="59" width="9" height="25" rx="1" fill={accent} fillOpacity="0.75" />
              <rect x="136" y="52" width="9" height="32" rx="1" fill={accent} />
              <rect x="150" y="61" width="9" height="23" rx="1" fill="#185abd" fillOpacity="0.7" />
            </g>
          )}
          {/* Total Row */}
          {!isChart && (
            <rect x="8" y="88" width="164" height="6" rx="1" fill={accent} fillOpacity="0.22" />
          )}
        </svg>
      )}
    </div>
  );
};

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  workbooks,
  onCreateBlank,
  onCreateFromTemplate,
  onOpenFromDevice,
  onOpenWorkbook,
  onRenameWorkbook,
  onDuplicateWorkbook,
  onRemoveFromRecent,
  onMoveToTrash,
  onRestoreFromTrash,
  onDeletePermanently,
  onOpenSettings,
  onOpenThemeStudio,
  onOpenInstall,
  isPWAInstalled,
  isPWAInstallable,
  activeThemeName,
}) => {
  const [view, setView] = useState<StartView>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>('All');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // In-app dialogs (never window.prompt/confirm)
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; permanent: boolean } | null>(null);

  // Deduplicated active & trashed lists
  const { recentList, allActiveList, trashList } = useMemo(() => {
    const seen = new Set<string>();
    const active: WorkbookData[] = [];
    const trashed: WorkbookData[] = [];

    for (const wb of workbooks) {
      if (seen.has(wb.id)) continue;
      seen.add(wb.id);
      if (wb.trashedAt) trashed.push(wb);
      else active.push(wb);
    }

    const q = searchQuery.trim().toLowerCase();
    const filterFn = (w: WorkbookData) =>
      !q || w.name.toLowerCase().includes(q) || w.sheets.some((s) => s.name.toLowerCase().includes(q));

    return {
      recentList: active.filter((w) => !w.hiddenFromRecent).filter(filterFn),
      allActiveList: active.filter(filterFn),
      trashList: trashed.filter(filterFn),
    };
  }, [workbooks, searchQuery]);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEMPLATE_CATALOG.filter((tpl) => {
      const catOk = selectedCategory === 'All' || tpl.category === selectedCategory;
      const qOk =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [searchQuery, selectedCategory]);

  const featuredTemplates = useMemo(() => {
    const ids = ['monthly-budget', 'business-invoice', 'student-marksheet', 'attendance-register', 'financial-report'];
    return ids.map((id) => TEMPLATE_CATALOG.find((t) => t.id === id)!).filter(Boolean);
  }, []);

  type NavId = StartView | 'theme-studio' | 'install' | 'settings';

  const navItems: { id: NavId; label: string; icon: React.ReactNode; badge?: number; accent?: boolean }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'new', label: 'New Workbook', icon: <FilePlus2 className="w-4 h-4" /> },
    { id: 'open', label: 'Open File', icon: <FolderOpen className="w-4 h-4" /> },
    { id: 'recent', label: 'Recent Files', icon: <Clock className="w-4 h-4" /> },
    { id: 'templates', label: 'Templates', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'theme-studio', label: 'Theme Studio', icon: <Palette className="w-4 h-4" /> },
    ...(!isPWAInstalled
      ? [{ id: 'install' as NavId, label: 'Install App', icon: <Download className="w-4 h-4" />, accent: isPWAInstallable }]
      : []),
    { id: 'trash', label: 'Trash', icon: <Trash2 className="w-4 h-4" />, badge: trashList.length || undefined },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'about', label: 'About', icon: <Info className="w-4 h-4" /> },
  ];

  const handleNavClick = (id: NavId) => {
    setMobileNavOpen(false);
    setMenuOpenId(null);
    if (id === 'settings') {
      onOpenSettings();
      return;
    }
    if (id === 'theme-studio') {
      onOpenThemeStudio();
      return;
    }
    if (id === 'install') {
      onOpenInstall();
      return;
    }
    setView(id);
  };

  const renderRecentTable = (rows: WorkbookData[], emptyMsg: string) => {
    if (rows.length === 0) {
      return (
        <div
          className="rounded-lg border py-10 px-6 text-center text-xs"
          style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-panel-bg)' }}
        >
          <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 opacity-35" style={{ color: 'var(--ss-primary)' }} />
          <div className="font-medium opacity-75">{emptyMsg}</div>
        </div>
      );
    }

    return (
      <div
        className="rounded-lg border overflow-visible"
        style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-panel-bg)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="border-b text-[11px] font-semibold"
                style={{
                  borderColor: 'var(--ss-panel-border)',
                  backgroundColor: 'var(--ss-ribbon-bg)',
                  color: 'var(--ss-ribbon-muted)',
                }}
              >
                <th className="py-2.5 px-4">File Name</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Type</th>
                <th className="py-2.5 px-3 hidden md:table-cell">Last Modified</th>
                <th className="py-2.5 px-3 hidden lg:table-cell text-right">Size</th>
                <th className="py-2.5 px-4 text-right w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--ss-panel-border)' }}>
              {rows.map((wb) => (
                <tr
                  key={wb.id}
                  className="hover:bg-[var(--ss-ribbon-hover)] transition-colors group"
                  style={{ borderColor: 'var(--ss-panel-border)' }}
                >
                  <td className="py-2.5 px-4">
                    <button
                      onClick={() => onOpenWorkbook(wb.id)}
                      className="flex items-center gap-3 text-left w-full min-w-0 cursor-pointer"
                    >
                      <div
                        className="w-8 h-8 rounded flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--ss-primary-soft)', color: 'var(--ss-primary)' }}
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-[13px] truncate group-hover:text-[var(--ss-primary)]">
                          {wb.name}
                        </div>
                        <div className="text-[11px] opacity-60 truncate">
                          {wb.sheets.length} sheet{wb.sheets.length === 1 ? '' : 's'}
                          <span className="md:hidden"> · {formatModified(wb.updatedAt)}</span>
                        </div>
                      </div>
                    </button>
                  </td>
                  <td className="py-2.5 px-3 hidden sm:table-cell opacity-75 whitespace-nowrap">
                    {wb.sourceFormat || 'SMART SHEET'}
                  </td>
                  <td className="py-2.5 px-3 hidden md:table-cell opacity-75 whitespace-nowrap tabular-nums">
                    {formatModified(wb.updatedAt)}
                  </td>
                  <td className="py-2.5 px-3 hidden lg:table-cell text-right opacity-70 whitespace-nowrap font-mono-num">
                    {estimateSize(wb)}
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap relative">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => onOpenWorkbook(wb.id)}
                        className="px-2.5 py-1 rounded text-[11px] font-medium hover:bg-[var(--ss-primary-soft)] cursor-pointer transition-colors"
                        style={{ color: 'var(--ss-primary)' }}
                      >
                        Open
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuOpenId(menuOpenId === wb.id ? null : wb.id);
                        }}
                        className="p-1.5 rounded hover:bg-black/10 cursor-pointer"
                        title="More options"
                        aria-label={`More options for ${wb.name}`}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>

                    {menuOpenId === wb.id && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setMenuOpenId(null)} />
                        <div
                          className="absolute right-4 top-10 z-50 w-48 rounded-md border py-1 text-xs text-left"
                          style={{
                            backgroundColor: 'var(--ss-panel-bg)',
                            borderColor: 'var(--ss-panel-border)',
                            color: 'var(--ss-panel-text)',
                            boxShadow: 'var(--ss-shadow)',
                          }}
                        >
                          <button
                            onClick={() => {
                              setMenuOpenId(null);
                              onOpenWorkbook(wb.id);
                            }}
                            className="w-full px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center gap-2 cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5 opacity-75" /> Open
                          </button>
                          <button
                            onClick={() => {
                              setMenuOpenId(null);
                              setRenameTarget({ id: wb.id, name: wb.name });
                            }}
                            className="w-full px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center gap-2 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 opacity-75" /> Rename
                          </button>
                          <button
                            onClick={() => {
                              setMenuOpenId(null);
                              onDuplicateWorkbook(wb.id);
                            }}
                            className="w-full px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center gap-2 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5 opacity-75" /> Duplicate
                          </button>
                          <button
                            onClick={() => {
                              setMenuOpenId(null);
                              onRemoveFromRecent(wb.id);
                            }}
                            className="w-full px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center gap-2 cursor-pointer"
                          >
                            <EyeOff className="w-3.5 h-3.5 opacity-75" /> Remove from Recent
                          </button>
                          <div className="my-1 border-t" style={{ borderColor: 'var(--ss-panel-border)' }} />
                          <button
                            onClick={() => {
                              setMenuOpenId(null);
                              setDeleteTarget({ id: wb.id, name: wb.name, permanent: true });
                            }}
                            className="w-full px-3 py-1.5 hover:bg-red-500/15 text-red-600 dark:text-red-400 flex items-center gap-2 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete permanently
                          </button>
                          <button
                            onClick={() => {
                              setMenuOpenId(null);
                              onMoveToTrash(wb.id);
                            }}
                            className="w-full px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] opacity-80 flex items-center gap-2 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Move to Trash
                          </button>
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div
      className="h-dvh w-screen overflow-hidden flex flex-col select-none"
      style={{ backgroundColor: 'var(--ss-ribbon-bg)', color: 'var(--ss-panel-text)' }}
    >
      {/* TOP HEADER */}
      <header
        className="h-14 shrink-0 px-3 sm:px-5 flex items-center justify-between gap-4 border-b z-30"
        style={{
          backgroundColor: 'var(--ss-titlebar-bg)',
          color: 'var(--ss-titlebar-text)',
          borderColor: 'rgba(255,255,255,0.12)',
        }}
      >
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setMobileNavOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded hover:bg-white/15 cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setView('home')}
            className="flex items-center cursor-pointer hover:opacity-90 transition-opacity"
          >
            <BrandLogo size={24} inverted />
          </button>
        </div>

        {/* Search Templates & Recent Files */}
        <div className="relative flex-1 max-w-md hidden sm:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/70 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates and recent files..."
            aria-label="Search templates and recent files"
            className="w-full h-9 pl-9 pr-3 rounded-md bg-white/15 border border-white/20 text-xs text-white placeholder:text-white/70 outline-none focus:bg-white focus:text-slate-900 focus:placeholder:text-slate-400 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-75 hover:opacity-100 cursor-pointer"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right: Install PWA + Theme Studio + Settings + Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isPWAInstalled && (
            <button
              onClick={onOpenInstall}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              title="Install SMART SHEET on this device"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Install SMART SHEET</span>
              <span className="md:hidden">Install</span>
            </button>
          )}
          <button
            onClick={onOpenThemeStudio}
            className="p-2 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            title={`Theme Studio (${activeThemeName})`}
            aria-label="Open Theme Studio"
          >
            <Palette className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            title="Settings"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <div
            className="w-8 h-8 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-xs font-bold shrink-0"
            title="Local Workspace"
          >
            SS
          </div>
        </div>
      </header>

      {/* BODY: SIDEBAR + MAIN AREA */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Left Navigation Sidebar */}
        <aside
          className={`${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } fixed lg:static inset-y-14 lg:inset-y-0 left-0 z-40 w-56 ss-themed-sidebar shrink-0 border-r flex flex-col py-3 px-2.5 gap-0.5 transition-transform duration-150 overflow-y-auto`}
          style={{
            backgroundColor: 'var(--ss-sidebar-bg, var(--ss-panel-bg))',
            borderColor: 'var(--ss-panel-border)',
          }}
        >
          {navItems.map((item) => {
            const isActive = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: isActive ? 'var(--ss-primary-soft)' : 'transparent',
                  color: isActive || item.accent ? 'var(--ss-primary)' : 'var(--ss-panel-text)',
                  fontWeight: isActive || item.accent ? 600 : 500,
                  borderRadius: 'var(--ss-radius)',
                }}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="text-[11px] font-mono-num opacity-65">{item.badge}</span>
                )}
              </button>
            );
          })}

          <div className="mt-auto pt-4 px-3 border-t text-[11px] opacity-60 leading-relaxed" style={{ borderColor: 'var(--ss-panel-border)' }}>
            <div>Create • Calculate • Organize • Analyze</div>
            <div className="mt-0.5">Theme: {activeThemeName}</div>
            <div className="mt-0.5">Stored locally in IndexedDB.</div>
          </div>
        </aside>

        {/* Mobile sidebar backdrop */}
        {mobileNavOpen && (
          <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setMobileNavOpen(false)} />
        )}

        {/* Main Scrollable Content */}
        <main className="flex-1 min-w-0 overflow-y-auto ss-scroll p-5 sm:p-8 lg:p-10">
          {/* Mobile search bar */}
          <div className="relative sm:hidden mb-5">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates and files..."
              className="w-full h-9 pl-9 pr-3 rounded-md border text-xs outline-none"
              style={{
                backgroundColor: 'var(--ss-input-bg)',
                borderColor: 'var(--ss-input-border)',
                color: 'var(--ss-cell-text)',
              }}
            />
          </div>

          {/* ============ HOME VIEW ============ */}
          {view === 'home' && (
            <div className="max-w-5xl mx-auto space-y-8">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{getGreeting()}</h1>
                <p className="text-sm opacity-70 mt-1">Create and organize your spreadsheets</p>
              </div>

              {/* Primary Action Row: New Workbook, Open File & Install / Theme Studio */}
              <div className={`grid grid-cols-1 sm:grid-cols-2 ${!isPWAInstalled ? 'lg:grid-cols-3' : ''} gap-4 max-w-4xl`}>
                <button
                  onClick={onCreateBlank}
                  className="group flex items-center gap-4 p-4 border text-left transition-all cursor-pointer hover:shadow-md ss-btn-primary"
                  style={{ borderRadius: 'var(--ss-radius)' }}
                >
                  <div className="w-11 h-11 rounded-md bg-white/15 flex items-center justify-center shrink-0">
                    <Plus className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold">Blank Workbook</div>
                    <div className="text-xs opacity-85 mt-0.5">Open a clean Sheet1 editor</div>
                  </div>
                </button>

                <button
                  onClick={onOpenFromDevice}
                  className="group flex items-center gap-4 p-4 border text-left transition-all cursor-pointer hover:shadow-md"
                  style={{
                    backgroundColor: 'var(--ss-panel-bg)',
                    borderColor: 'var(--ss-panel-border)',
                    color: 'var(--ss-panel-text)',
                    borderRadius: 'var(--ss-radius)',
                  }}
                >
                  <div
                    className="w-11 h-11 rounded-md flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--ss-primary-soft)', color: 'var(--ss-primary)' }}
                  >
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold group-hover:text-[var(--ss-primary)]">Open File</div>
                    <div className="text-xs opacity-65 mt-0.5">Browse XLSX, XLS, CSV, or JSON</div>
                  </div>
                </button>

                {!isPWAInstalled && (
                  <button
                    onClick={onOpenInstall}
                    className="group flex items-center gap-4 p-4 border text-left transition-all cursor-pointer hover:shadow-md"
                    style={{
                      backgroundColor: 'var(--ss-panel-bg)',
                      borderColor: 'var(--ss-primary-border)',
                      color: 'var(--ss-panel-text)',
                      borderRadius: 'var(--ss-radius)',
                    }}
                  >
                    <div
                      className="w-11 h-11 rounded-md flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--ss-primary-soft)', color: 'var(--ss-primary)' }}
                    >
                      <Download className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold group-hover:text-[var(--ss-primary)]">Install SMART SHEET</div>
                      <div className="text-xs opacity-65 mt-0.5">
                        {isPWAInstallable ? 'One-click app install' : 'Desktop & mobile app guide'}
                      </div>
                    </div>
                  </button>
                )}
              </div>

              {/* Featured Templates Strip */}
              <section>
                <div className="flex items-center justify-between mb-3.5">
                  <h2 className="text-sm font-bold">Templates</h2>
                  <button
                    onClick={() => setView('templates')}
                    className="text-xs font-semibold hover:underline cursor-pointer"
                    style={{ color: 'var(--ss-primary)' }}
                  >
                    More templates →
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                  {(searchQuery ? filteredTemplates.slice(0, 5) : featuredTemplates).map((tpl) => (
                    <button
                      key={tpl.id}
                      onClick={() => onCreateFromTemplate(tpl.id)}
                      className="text-left p-2.5 rounded-lg border hover:shadow-md transition-all cursor-pointer group flex flex-col"
                      style={{
                        backgroundColor: 'var(--ss-panel-bg)',
                        borderColor: 'var(--ss-panel-border)',
                      }}
                    >
                      <TemplateThumbnail template={tpl} />
                      <div className="mt-2.5 text-xs font-semibold truncate group-hover:text-[var(--ss-primary)]">
                        {tpl.name}
                      </div>
                      <div className="text-[11px] opacity-60 truncate mt-0.5">{tpl.category}</div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Recent Files Section */}
              <section>
                <div className="flex items-center justify-between mb-3.5">
                  <h2 className="text-sm font-bold">Recent Files</h2>
                  {recentList.length > 5 && (
                    <button
                      onClick={() => setView('recent')}
                      className="text-xs font-semibold hover:underline cursor-pointer"
                      style={{ color: 'var(--ss-primary)' }}
                    >
                      View all ({recentList.length})
                    </button>
                  )}
                </div>
                {renderRecentTable(
                  recentList.slice(0, 8),
                  searchQuery
                    ? `No recent files match "${searchQuery}".`
                    : 'No recent spreadsheets yet. Create a workbook or pick a template above.'
                )}
              </section>
            </div>
          )}

          {/* ============ NEW VIEW ============ */}
          {view === 'new' && (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h1 className="text-xl font-bold">Create New Spreadsheet</h1>
                  <p className="text-xs opacity-70 mt-0.5">Start with a blank workbook or choose a structured template.</p>
                </div>
                <button
                  onClick={onCreateBlank}
                  className="px-4 py-2 rounded-md text-xs font-semibold text-white cursor-pointer flex items-center gap-2"
                  style={{ backgroundColor: 'var(--ss-primary)' }}
                >
                  <Plus className="w-4 h-4" /> Blank Workbook
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="p-3 rounded-lg border flex flex-col gap-2.5 hover:shadow-md transition-all"
                    style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)' }}
                  >
                    <TemplateThumbnail template={tpl} />
                    <div className="flex-1">
                      <div className="text-xs font-bold">{tpl.name}</div>
                      <div className="text-[11px] opacity-65 mt-0.5 leading-relaxed">{tpl.description}</div>
                    </div>
                    <button
                      onClick={() => onCreateFromTemplate(tpl.id)}
                      className="w-full py-1.5 rounded text-xs font-semibold text-white cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: 'var(--ss-primary)' }}
                    >
                      Create
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ OPEN VIEW ============ */}
          {view === 'open' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div>
                <h1 className="text-xl font-bold">Open Workbook</h1>
                <p className="text-xs opacity-70 mt-0.5">Open a local file from your device or resume any saved SMART SHEET workbook.</p>
              </div>

              <button
                onClick={onOpenFromDevice}
                className="w-full p-8 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-2 hover:bg-[var(--ss-primary-soft)] transition-colors cursor-pointer"
                style={{ borderColor: 'var(--ss-primary)', backgroundColor: 'var(--ss-panel-bg)' }}
              >
                <Upload className="w-8 h-8" style={{ color: 'var(--ss-primary)' }} />
                <div className="text-sm font-bold">Browse Local Files from Device</div>
                <div className="text-xs opacity-65">Supports .XLSX · .XLS · .CSV · .JSON</div>
              </button>

              <div>
                <h2 className="text-sm font-bold mb-3">Saved Workbooks ({allActiveList.length})</h2>
                {renderRecentTable(allActiveList, 'No saved workbooks found in local storage.')}
              </div>
            </div>
          )}

          {/* ============ RECENT VIEW ============ */}
          {view === 'recent' && (
            <div className="max-w-5xl mx-auto space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold">Recent Files</h1>
                  <p className="text-xs opacity-70 mt-0.5">Workbooks you created or opened recently, stored safely in IndexedDB.</p>
                </div>
                <button
                  onClick={() => setView('home')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded border hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                  style={{ borderColor: 'var(--ss-panel-border)' }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
                </button>
              </div>
              {renderRecentTable(recentList, 'No recent workbooks yet.')}
            </div>
          )}

          {/* ============ TEMPLATE GALLERY PAGE ============ */}
          {view === 'templates' && (
            <div className="max-w-6xl mx-auto space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h1 className="text-xl font-bold">Template Gallery</h1>
                  <p className="text-xs opacity-70 mt-0.5">15 ready-to-edit spreadsheets with built-in formatting, headings, and formulas.</p>
                </div>
                <button
                  onClick={() => setView('home')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded border hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                  style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-panel-bg)' }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
                </button>
              </div>

              {/* Category Filter Segmented Bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {TEMPLATE_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className="px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border"
                      style={{
                        backgroundColor: active ? 'var(--ss-primary)' : 'var(--ss-panel-bg)',
                        color: active ? '#ffffff' : 'var(--ss-panel-text)',
                        borderColor: active ? 'var(--ss-primary)' : 'var(--ss-panel-border)',
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredTemplates.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-xs opacity-65">
                    No templates match your current filter.
                  </div>
                ) : (
                  filteredTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="p-3 rounded-lg border flex flex-col gap-2.5 hover:shadow-md transition-all"
                      style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)' }}
                    >
                      <TemplateThumbnail template={tpl} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="text-[13px] font-bold truncate">{tpl.name}</div>
                        </div>
                        <div className="text-[11px] opacity-55 mt-0.5">{tpl.category}</div>
                        <p className="text-[11px] opacity-75 mt-1.5 leading-relaxed">{tpl.description}</p>
                      </div>
                      <button
                        onClick={() => onCreateFromTemplate(tpl.id)}
                        className="w-full py-1.5 rounded text-xs font-semibold text-white cursor-pointer hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: 'var(--ss-primary)' }}
                      >
                        Create
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ============ TRASH VIEW ============ */}
          {view === 'trash' && (
            <div className="max-w-4xl mx-auto space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h1 className="text-xl font-bold">Trash</h1>
                  <p className="text-xs opacity-70 mt-0.5">Restore removed workbooks or delete them permanently from local storage.</p>
                </div>
                <button
                  onClick={() => setView('home')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded border hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                  style={{ borderColor: 'var(--ss-panel-border)' }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
                </button>
              </div>

              {trashList.length === 0 ? (
                <div
                  className="rounded-lg border py-12 text-center text-xs opacity-65"
                  style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-panel-bg)' }}
                >
                  Trash is empty.
                </div>
              ) : (
                <div
                  className="rounded-lg border divide-y"
                  style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-panel-bg)' }}
                >
                  {trashList.map((wb) => (
                    <div key={wb.id} className="flex items-center justify-between px-4 py-3 gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{wb.name}</div>
                        <div className="text-[11px] opacity-60">
                          Removed {wb.trashedAt ? formatModified(wb.trashedAt) : ''} · {wb.sheets.length} sheet(s)
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => onRestoreFromTrash(wb.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-medium hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                          style={{ borderColor: 'var(--ss-panel-border)' }}
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restore
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ id: wb.id, name: wb.name, permanent: true })}
                          className="px-2.5 py-1.5 rounded text-xs font-medium text-red-600 border border-red-300 hover:bg-red-500/10 cursor-pointer"
                        >
                          Delete Forever
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============ ABOUT VIEW ============ */}
          {view === 'about' && (
            <div className="max-w-xl mx-auto py-8">
              <div
                className="rounded-lg border p-8 text-center flex flex-col items-center gap-3"
                style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-panel-bg)' }}
              >
                <BrandLogo inverted={false} size={42} />
                <div className="text-xs font-medium opacity-70">Create • Calculate • Organize • Analyze</div>
                <p className="text-xs opacity-75 leading-relaxed max-w-md mt-2">
                  SMART SHEET is a local-first professional spreadsheet application featuring a built-in Excel-compatible formula engine, live Chart.js visualizations, XLSX/XLS/CSV/PDF/JSON compatibility, 15 ready-made templates, and private IndexedDB storage.
                </p>
                <button
                  onClick={() => setView('home')}
                  className="mt-3 px-4 py-2 rounded text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--ss-primary)' }}
                >
                  Back to Home
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* IN-APP RENAME MODAL */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4" onClick={() => setRenameTarget(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg border p-5 space-y-3"
            style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)', boxShadow: 'var(--ss-shadow)' }}
          >
            <h3 className="text-sm font-bold">Rename Workbook</h3>
            <input
              autoFocus
              value={renameTarget.name}
              onChange={(e) => setRenameTarget({ ...renameTarget, name: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && renameTarget.name.trim()) {
                  onRenameWorkbook(renameTarget.id, renameTarget.name.trim());
                  setRenameTarget(null);
                }
                if (e.key === 'Escape') setRenameTarget(null);
              }}
              className="w-full px-3 py-2 text-xs rounded border outline-none focus:border-[var(--ss-primary)]"
              style={{ backgroundColor: 'var(--ss-input-bg)', borderColor: 'var(--ss-input-border)' }}
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setRenameTarget(null)}
                className="px-3 py-1.5 rounded text-xs border hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                style={{ borderColor: 'var(--ss-panel-border)' }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (renameTarget.name.trim()) {
                    onRenameWorkbook(renameTarget.id, renameTarget.name.trim());
                    setRenameTarget(null);
                  }
                }}
                className="px-4 py-1.5 rounded text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--ss-primary)' }}
              >
                Rename
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IN-APP DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4" onClick={() => setDeleteTarget(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg border p-5 space-y-3"
            style={{ backgroundColor: 'var(--ss-panel-bg)', borderColor: 'var(--ss-panel-border)', boxShadow: 'var(--ss-shadow)' }}
          >
            <h3 className="text-sm font-bold text-red-600">Delete permanently?</h3>
            <p className="text-xs opacity-80 leading-relaxed">
              <strong>{deleteTarget.name}</strong> will be permanently removed from local browser storage. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-3 py-1.5 rounded text-xs border hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                style={{ borderColor: 'var(--ss-panel-border)' }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeletePermanently(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-1.5 rounded text-xs font-semibold text-white bg-red-600 hover:bg-red-700 cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
