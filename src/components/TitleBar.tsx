import React, { useState } from 'react';
import {
  Save,
  Undo2,
  Redo2,
  Printer,
  FilePlus2,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  Minus,
  Check,
  X,
  Home,
  Palette,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ThemeMode } from '../types/spreadsheet';

interface TitleBarProps {
  workbookName: string;
  saveStatus: 'saved' | 'saving' | 'unsaved';
  canUndo: boolean;
  canRedo: boolean;
  theme: ThemeMode;
  isFullscreen: boolean;
  onRenameWorkbook: (name: string) => void;
  onSave: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onPrint: () => void;
  onNewWorkbook: () => void;
  onToggleTheme: () => void;
  onToggleFullscreen: () => void;
  onMinimizeRibbon: () => void;
  onOpenFileMenu: () => void;
  onGoHome: () => void;
  onOpenThemeStudio: () => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({
  workbookName,
  saveStatus,
  canUndo,
  canRedo,
  theme,
  isFullscreen,
  onRenameWorkbook,
  onSave,
  onUndo,
  onRedo,
  onPrint,
  onNewWorkbook,
  onToggleTheme,
  onToggleFullscreen,
  onMinimizeRibbon,
  onOpenFileMenu,
  onGoHome,
  onOpenThemeStudio,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(workbookName);

  const commitName = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed && trimmed !== workbookName) {
      onRenameWorkbook(trimmed);
    } else {
      setDraft(workbookName);
    }
  };

  return (
    <header
      className="h-9 sm:h-9 min-h-[36px] w-full flex items-center justify-between px-2.5 sm:px-3 shrink-0 no-print border-b"
      style={{
        backgroundColor: 'var(--ss-titlebar-bg)',
        color: 'var(--ss-titlebar-text)',
        borderColor: 'rgba(255,255,255,0.12)',
      }}
    >
      {/* Left: Logo + Quick Access Toolbar */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onOpenFileMenu}
          className="flex items-center hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          title="SMART SHEET Menu"
        >
          <BrandLogo size={20} inverted />
        </button>

        <div className="h-4 w-px bg-white/20 hidden sm:block shrink-0" />

        {/* Quick Access Toolbar */}
        <div className="flex items-center gap-0.5 shrink-0" aria-label="Quick Access Toolbar">
          <button
            onClick={onGoHome}
            className="p-1.5 rounded hover:bg-white/15 active:bg-white/25 transition-colors cursor-pointer"
            title="Home / Start Screen"
            aria-label="Home"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onSave}
            className="p-1.5 rounded hover:bg-white/15 active:bg-white/25 transition-colors cursor-pointer"
            title="Save (Ctrl+S)"
          >
            <Save className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="p-1.5 rounded hover:bg-white/15 active:bg-white/25 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-default"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="p-1.5 rounded hover:bg-white/15 active:bg-white/25 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-default"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onPrint}
            className="p-1.5 rounded hover:bg-white/15 transition-colors cursor-pointer hidden md:inline-flex"
            title="Print (Ctrl+P)"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onNewWorkbook}
            className="p-1.5 rounded hover:bg-white/15 transition-colors cursor-pointer hidden md:inline-flex"
            title="New Workbook (Ctrl+N)"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center-Left / Center: Editable Workbook Name + Save Status */}
      <div className="flex items-center gap-2 min-w-0 px-2">
        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitName();
              if (e.key === 'Escape') {
                setDraft(workbookName);
                setEditing(false);
              }
            }}
            className="bg-white/15 text-white text-xs font-medium px-2 py-0.5 rounded border border-white/40 outline-none max-w-[200px] sm:max-w-[260px]"
          />
        ) : (
          <button
            onClick={() => {
              setDraft(workbookName);
              setEditing(true);
            }}
            className="text-xs font-semibold truncate max-w-[140px] sm:max-w-[260px] hover:bg-white/15 px-2 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap"
            title="Click to rename workbook"
          >
            {workbookName}
          </button>
        )}

        <span
          className="hidden sm:inline-flex items-center gap-1 text-[11px] opacity-85 whitespace-nowrap shrink-0"
          title="Local IndexedDB storage status"
        >
          {saveStatus === 'saved' && (
            <>
              <Check className="w-3 h-3" />
              <span>Saved</span>
            </>
          )}
          {saveStatus === 'saving' && <span>Saving...</span>}
          {saveStatus === 'unsaved' && <span>Unsaved</span>}
        </span>
      </div>

      {/* Right: Theme Studio + Theme switch + Window controls */}
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          onClick={onOpenThemeStudio}
          className="p-1.5 rounded hover:bg-white/15 transition-colors cursor-pointer"
          title="Open Theme Studio"
          aria-label="Open Theme Studio"
        >
          <Palette className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onToggleTheme}
          className="p-1.5 rounded hover:bg-white/15 transition-colors cursor-pointer"
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
        <div className="hidden sm:flex items-center gap-0.5 ml-1 pl-1 border-l border-white/15">
          <button
            onClick={onMinimizeRibbon}
            className="p-1.5 rounded hover:bg-white/15 transition-colors cursor-pointer"
            title="Toggle Ribbon Collapse"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onToggleFullscreen}
            className="p-1.5 rounded hover:bg-white/15 transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={onOpenFileMenu}
            className="p-1.5 rounded hover:bg-red-500/80 transition-colors cursor-pointer"
            title="File Menu / Close Workbook"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
