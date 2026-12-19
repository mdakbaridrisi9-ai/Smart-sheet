import React, { useState } from 'react';
import {
  ArrowLeft,
  FilePlus2,
  FolderOpen,
  Clock,
  Save,
  Copy,
  Upload,
  Download,
  Printer,
  Share2,
  Settings,
  X,
  Trash2,
  FileSpreadsheet,
  FileText,
  FileJson,
  Home,
  Palette,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { WorkbookData } from '../types/spreadsheet';

interface FileBackstageProps {
  currentWorkbook: WorkbookData;
  recentWorkbooks: WorkbookData[];
  onClose: () => void;
  onNewTemplate: (template: 'blank' | 'budget' | 'invoice' | 'tracker') => void;
  onOpenWorkbook: (id: string) => void;
  onDeleteWorkbook: (id: string) => void;
  onDuplicateWorkbook: (id: string) => void;
  onSave: () => void;
  onSaveAs: (newName: string) => void;
  onImportFile: () => void;
  onExport: (format: 'xlsx' | 'csv' | 'pdf' | 'json') => void;
  onPrintPreview: () => void;
  onPrint: () => void;
  onShare: () => void;
  onOpenSettings: () => void;
  onOpenThemeStudio: () => void;
  onCloseWorkbook: () => void;
  onGoHome: () => void;
}

type Section = 'new' | 'open' | 'saveas' | 'export' | 'share';

export const FileBackstage: React.FC<FileBackstageProps> = ({
  currentWorkbook,
  recentWorkbooks,
  onClose,
  onNewTemplate,
  onOpenWorkbook,
  onDeleteWorkbook,
  onDuplicateWorkbook,
  onSave,
  onSaveAs,
  onImportFile,
  onExport,
  onPrintPreview,
  onPrint,
  onShare,
  onOpenSettings,
  onOpenThemeStudio,
  onCloseWorkbook,
  onGoHome,
}) => {
  const [section, setSection] = useState<Section>('new');
  const [saveAsName, setSaveAsName] = useState(`${currentWorkbook.name} Copy`);

  const navItems: { id: string; label: string; icon: React.ReactNode; action: () => void }[] = [
    { id: 'home', label: 'Start Screen / Home', icon: <Home className="w-4 h-4" />, action: () => { onGoHome(); onClose(); } },
    { id: 'new', label: 'New Workbook', icon: <FilePlus2 className="w-4 h-4" />, action: () => setSection('new') },
    { id: 'open', label: 'Open / Recent', icon: <FolderOpen className="w-4 h-4" />, action: () => setSection('open') },
    { id: 'save', label: 'Save', icon: <Save className="w-4 h-4" />, action: () => { onSave(); onClose(); } },
    { id: 'saveas', label: 'Save As', icon: <Copy className="w-4 h-4" />, action: () => setSection('saveas') },
    { id: 'import', label: 'Import File', icon: <Upload className="w-4 h-4" />, action: () => { onImportFile(); onClose(); } },
    { id: 'export', label: 'Export / Download', icon: <Download className="w-4 h-4" />, action: () => setSection('export') },
    { id: 'preview', label: 'Print Preview', icon: <Printer className="w-4 h-4" />, action: () => { onPrintPreview(); onClose(); } },
    { id: 'print', label: 'Print', icon: <Printer className="w-4 h-4" />, action: () => { onPrint(); onClose(); } },
    { id: 'share', label: 'Share', icon: <Share2 className="w-4 h-4" />, action: () => setSection('share') },
    { id: 'theme-studio', label: 'Theme Studio', icon: <Palette className="w-4 h-4" />, action: () => { onOpenThemeStudio(); onClose(); } },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" />, action: () => { onOpenSettings(); onClose(); } },
    { id: 'close', label: 'Close Workbook', icon: <X className="w-4 h-4" />, action: () => { onCloseWorkbook(); onClose(); } },
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col sm:flex-row" style={{ backgroundColor: 'var(--ss-panel-bg)', color: 'var(--ss-panel-text)' }}>
      {/* Left Green Sidebar */}
      <aside
        className="w-full sm:w-60 shrink-0 flex flex-col p-3 gap-1 overflow-y-auto"
        style={{ backgroundColor: 'var(--ss-primary)', color: '#ffffff' }}
      >
        <div className="flex items-center justify-between mb-3 px-2 pt-1">
          <button
            onClick={onClose}
            className="flex items-center gap-2 hover:opacity-85 cursor-pointer text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <BrandLogo size={20} inverted compact />
        </div>

        <div className="text-[11px] opacity-75 px-2 pb-2 mb-1 border-b border-white/15">
          SMART SHEET · Create • Calculate • Organize • Analyze
        </div>

        {navItems.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              onClick={item.action}
              className="flex items-center gap-3 px-3 py-2 rounded text-sm text-left transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: active ? 'rgba(255,255,255,0.2)' : 'transparent',
                fontWeight: active ? 600 : 400,
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 sm:p-10">
        {section === 'new' && (
          <div className="max-w-3xl">
            <h2 className="text-xl font-bold mb-1">New Workbook</h2>
            <p className="text-xs opacity-70 mb-6">Start with a blank spreadsheet or a ready-made template.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { id: 'blank', title: 'Blank Workbook', desc: 'Clean 10,000 × 100 sheet ready for formulas.', color: '#107c41' },
                { id: 'budget', title: 'Monthly Budget', desc: 'Income, planned vs actual spending tracker.', color: '#185abd' },
                { id: 'invoice', title: 'Client Invoice', desc: 'Line items with automatic subtotal & tax.', color: '#b45309' },
                { id: 'tracker', title: 'Project Tracker', desc: 'Milestones, progress bars & completion avg.', color: '#6b3fa0' },
              ].map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => {
                    onNewTemplate(tpl.id as 'blank');
                    onClose();
                  }}
                  className="text-left p-4 rounded-md border hover:shadow-md transition-all cursor-pointer group"
                  style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-ribbon-bg)' }}
                >
                  <div className="w-10 h-10 rounded mb-3 flex items-center justify-center text-white" style={{ backgroundColor: tpl.color }}>
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div className="font-semibold text-sm mb-1 group-hover:text-[var(--ss-primary)]">{tpl.title}</div>
                  <div className="text-xs opacity-70 leading-relaxed">{tpl.desc}</div>
                </button>
              ))}
            </div>

            <h3 className="text-sm font-semibold mt-10 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 opacity-70" /> Recent Workbooks
            </h3>
            <div className="divide-y border rounded-md" style={{ borderColor: 'var(--ss-panel-border)' }}>
              {recentWorkbooks.slice(0, 6).map((wb) => (
                <div
                  key={wb.id}
                  className="flex items-center justify-between px-4 py-2.5 hover:bg-[var(--ss-ribbon-hover)] transition-colors"
                >
                  <button
                    onClick={() => {
                      onOpenWorkbook(wb.id);
                      onClose();
                    }}
                    className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 shrink-0" style={{ color: 'var(--ss-primary)' }} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{wb.name}</div>
                      <div className="text-[11px] opacity-60">
                        {wb.sheets.length} sheet{wb.sheets.length === 1 ? '' : 's'} · Updated {new Date(wb.updatedAt).toLocaleString()}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onDuplicateWorkbook(wb.id)}
                      className="p-1.5 rounded hover:bg-black/10 cursor-pointer"
                      title="Duplicate workbook"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {wb.id !== currentWorkbook.id && (
                      <button
                        onClick={() => onDeleteWorkbook(wb.id)}
                        className="p-1.5 rounded hover:bg-red-500/15 text-red-600 cursor-pointer"
                        title="Delete workbook"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'open' && (
          <div className="max-w-3xl">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold">Open Workbook</h2>
                <p className="text-xs opacity-70">All workbooks are stored privately in your browser’s IndexedDB.</p>
              </div>
              <button
                onClick={() => {
                  onImportFile();
                  onClose();
                }}
                className="px-4 py-2 rounded text-xs font-semibold text-white cursor-pointer flex items-center gap-2"
                style={{ backgroundColor: 'var(--ss-primary)' }}
              >
                <Upload className="w-3.5 h-3.5" /> Browse Local File (.xlsx / .csv / .json)
              </button>
            </div>

            <div className="divide-y border rounded-md" style={{ borderColor: 'var(--ss-panel-border)' }}>
              {recentWorkbooks.map((wb) => (
                <div key={wb.id} className="flex items-center justify-between px-4 py-3 hover:bg-[var(--ss-ribbon-hover)]">
                  <button
                    onClick={() => {
                      onOpenWorkbook(wb.id);
                      onClose();
                    }}
                    className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-5 h-5 shrink-0" style={{ color: 'var(--ss-primary)' }} />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {wb.name}
                        {wb.id === currentWorkbook.id && (
                          <span className="ml-2 text-[11px] font-normal opacity-65">(Open now)</span>
                        )}
                      </div>
                      <div className="text-xs opacity-65">
                        {wb.sheets.map((s) => s.name).join(', ')} · {new Date(wb.updatedAt).toLocaleString()}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1">
                    <button onClick={() => onDuplicateWorkbook(wb.id)} className="px-2.5 py-1 text-xs rounded border hover:bg-black/5 cursor-pointer" style={{ borderColor: 'var(--ss-panel-border)' }}>
                      Duplicate
                    </button>
                    {wb.id !== currentWorkbook.id && (
                      <button onClick={() => onDeleteWorkbook(wb.id)} className="px-2.5 py-1 text-xs rounded border border-red-300 text-red-600 hover:bg-red-500/10 cursor-pointer">
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'saveas' && (
          <div className="max-w-md">
            <h2 className="text-xl font-bold mb-1">Save As</h2>
            <p className="text-xs opacity-70 mb-5">Save a duplicate copy of this workbook under a new name in local storage.</p>
            <label className="block text-xs font-semibold mb-1.5">Workbook Name</label>
            <input
              value={saveAsName}
              onChange={(e) => setSaveAsName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border outline-none mb-4"
              style={{ backgroundColor: 'var(--ss-input-bg)', borderColor: 'var(--ss-input-border)' }}
            />
            <button
              onClick={() => {
                if (saveAsName.trim()) {
                  onSaveAs(saveAsName.trim());
                  onClose();
                }
              }}
              className="px-5 py-2 rounded text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--ss-primary)' }}
            >
              Save Copy
            </button>
          </div>
        )}

        {section === 'export' && (
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold mb-1">Export & Download</h2>
            <p className="text-xs opacity-70 mb-6">Download your workbook with formulas, worksheet names, and structure preserved.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'xlsx', title: 'Excel Workbook (.xlsx)', desc: 'Full multi-sheet workbook with formulas and merged cells via SheetJS.', icon: <FileSpreadsheet className="w-6 h-6 text-emerald-600" /> },
                { id: 'csv', title: 'CSV File (.csv)', desc: 'Active worksheet exported as comma-separated values.', icon: <FileText className="w-6 h-6 text-sky-600" /> },
                { id: 'pdf', title: 'PDF Document (.pdf)', desc: 'Formatted print-ready PDF generated locally via jsPDF.', icon: <FileText className="w-6 h-6 text-red-600" /> },
                { id: 'json', title: 'SMART SHEET JSON (.json)', desc: 'Lossless backup preserving styles, charts, comments, and rules.', icon: <FileJson className="w-6 h-6 text-purple-600" /> },
              ].map((exp) => (
                <button
                  key={exp.id}
                  onClick={() => {
                    onExport(exp.id as 'xlsx');
                    onClose();
                  }}
                  className="text-left p-4 rounded-md border hover:shadow-md transition-all cursor-pointer flex items-start gap-3"
                  style={{ borderColor: 'var(--ss-panel-border)', backgroundColor: 'var(--ss-ribbon-bg)' }}
                >
                  <div className="shrink-0 mt-0.5">{exp.icon}</div>
                  <div>
                    <div className="font-semibold text-sm mb-0.5">{exp.title}</div>
                    <div className="text-xs opacity-70">{exp.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {section === 'share' && (
          <div className="max-w-lg">
            <h2 className="text-xl font-bold mb-1">Share Workbook</h2>
            <p className="text-xs opacity-70 mb-5">
              SMART SHEET stores your files locally and never uploads workbook contents to any external server.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  onShare();
                  onClose();
                }}
                className="w-full px-4 py-3 rounded-md text-sm font-semibold text-white cursor-pointer flex items-center justify-center gap-2"
                style={{ backgroundColor: 'var(--ss-primary)' }}
              >
                <Share2 className="w-4 h-4" /> Copy Workbook JSON Backup to Clipboard
              </button>
              <button
                onClick={() => {
                  onExport('xlsx');
                  onClose();
                }}
                className="w-full px-4 py-3 rounded-md text-sm font-medium border cursor-pointer flex items-center justify-center gap-2 hover:bg-[var(--ss-ribbon-hover)]"
                style={{ borderColor: 'var(--ss-panel-border)' }}
              >
                <Download className="w-4 h-4" /> Download .XLSX File to Share
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
