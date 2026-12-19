import React, { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, Eye, Copy, Trash2, Edit3, ArrowLeft, ArrowRight, Palette, Lock } from 'lucide-react';
import { SheetData } from '../types/spreadsheet';

interface SheetTabsProps {
  sheets: SheetData[];
  activeSheetId: string;
  onSelectSheet: (id: string) => void;
  onAddSheet: () => void;
  onRenameSheet: (id: string, name: string) => void;
  onDuplicateSheet: (id: string) => void;
  onDeleteSheet: (id: string) => void;
  onMoveSheet: (id: string, direction: 'left' | 'right') => void;
  onChangeTabColor: (id: string, color: string | undefined) => void;
  onToggleHideSheet: (id: string, hide: boolean) => void;
}

const TAB_COLORS = [
  '#107c41',
  '#185abd',
  '#6b3fa0',
  '#d97706',
  '#dc2626',
  '#0891b2',
  '#475569',
  undefined,
];

export const SheetTabs: React.FC<SheetTabsProps> = ({
  sheets,
  activeSheetId,
  onSelectSheet,
  onAddSheet,
  onRenameSheet,
  onDuplicateSheet,
  onDeleteSheet,
  onMoveSheet,
  onChangeTabColor,
  onToggleHideSheet,
}) => {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [ctxMenu, setCtxMenu] = useState<{ sheetId: string; x: number; y: number } | null>(null);
  const [showHiddenMenu, setShowHiddenMenu] = useState(false);

  const visibleSheets = sheets.filter((s) => !s.hidden);
  const hiddenSheets = sheets.filter((s) => s.hidden);

  const commitRename = () => {
    if (renamingId && draftName.trim()) {
      onRenameSheet(renamingId, draftName.trim());
    }
    setRenamingId(null);
  };

  return (
    <div
      className="relative h-8 min-h-[32px] w-full flex items-center border-t shrink-0 no-print select-none"
      style={{
        backgroundColor: 'var(--ss-sheetbar-bg)',
        borderColor: 'var(--ss-header-border)',
        color: 'var(--ss-header-text)',
      }}
    >
      {/* Left navigation arrows + hidden sheet restore */}
      <div className="flex items-center px-1 border-r h-full shrink-0" style={{ borderColor: 'var(--ss-header-border)' }}>
        <button
          onClick={() => {
            const idx = visibleSheets.findIndex((s) => s.id === activeSheetId);
            if (idx > 0) onSelectSheet(visibleSheets[idx - 1].id);
          }}
          className="p-1 rounded hover:bg-[var(--ss-header-hover)] cursor-pointer"
          title="Previous Sheet"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => {
            const idx = visibleSheets.findIndex((s) => s.id === activeSheetId);
            if (idx >= 0 && idx < visibleSheets.length - 1) onSelectSheet(visibleSheets[idx + 1].id);
          }}
          className="p-1 rounded hover:bg-[var(--ss-header-hover)] cursor-pointer"
          title="Next Sheet"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        {hiddenSheets.length > 0 && (
          <button
            onClick={() => setShowHiddenMenu((v) => !v)}
            className="p-1 rounded hover:bg-[var(--ss-header-hover)] cursor-pointer ml-0.5"
            title={`Unhide sheets (${hiddenSheets.length})`}
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Scrollable Sheet Tabs */}
      <div className="flex items-center h-full overflow-x-auto ss-ribbon-scroll px-1 gap-0.5 flex-1 min-w-0">
        {visibleSheets.map((sheet) => {
          const isActive = sheet.id === activeSheetId;
          return (
            <div
              key={sheet.id}
              onClick={() => onSelectSheet(sheet.id)}
              onDoubleClick={() => {
                setRenamingId(sheet.id);
                setDraftName(sheet.name);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                setCtxMenu({ sheetId: sheet.id, x: e.clientX, y: e.clientY });
              }}
              className="relative flex items-center gap-1.5 h-7 px-3 text-xs rounded-t cursor-pointer whitespace-nowrap shrink-0 transition-colors border-x border-t"
              style={{
                backgroundColor: isActive ? 'var(--ss-grid-bg)' : 'transparent',
                color: isActive ? 'var(--ss-primary)' : 'var(--ss-header-text)',
                borderColor: isActive ? 'var(--ss-header-border)' : 'transparent',
                fontWeight: isActive ? 600 : 500,
              }}
            >
              {sheet.protected && <Lock className="w-3 h-3 opacity-70" />}
              {renamingId === sheet.id ? (
                <input
                  autoFocus
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename();
                    if (e.key === 'Escape') setRenamingId(null);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-24 bg-transparent border-b outline-none text-xs font-semibold"
                  style={{ borderColor: 'var(--ss-primary)' }}
                />
              ) : (
                <span>{sheet.name}</span>
              )}
              <span
                className="absolute left-0 right-0 bottom-0 h-[3px]"
                style={{
                  backgroundColor: sheet.tabColor || (isActive ? 'var(--ss-primary)' : 'transparent'),
                }}
              />
            </div>
          );
        })}

        {/* Add Sheet Button */}
        <button
          onClick={onAddSheet}
          className="flex items-center justify-center w-6 h-6 ml-1 rounded-full hover:bg-[var(--ss-header-hover)] transition-colors cursor-pointer shrink-0"
          title="New Sheet"
          aria-label="Add New Sheet"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Hidden sheets restore popover */}
      {showHiddenMenu && hiddenSheets.length > 0 && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowHiddenMenu(false)} />
          <div
            className="absolute left-12 bottom-9 z-50 w-48 rounded-md border py-1 text-xs"
            style={{
              backgroundColor: 'var(--ss-panel-bg)',
              borderColor: 'var(--ss-panel-border)',
              boxShadow: 'var(--ss-shadow)',
            }}
          >
            <div className="px-3 py-1 font-semibold opacity-65 text-[11px]">Unhide Worksheet</div>
            {hiddenSheets.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  onToggleHideSheet(s.id, false);
                  setShowHiddenMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
              >
                {s.name}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Right-click context menu */}
      {ctxMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setCtxMenu(null)} />
          <div
            className="fixed z-50 w-48 rounded-md border py-1 text-xs"
            style={{
              left: Math.min(ctxMenu.x, window.innerWidth - 200),
              top: Math.max(8, ctxMenu.y - 245),
              backgroundColor: 'var(--ss-panel-bg)',
              borderColor: 'var(--ss-panel-border)',
              color: 'var(--ss-panel-text)',
              boxShadow: 'var(--ss-shadow)',
            }}
          >
            <button
              onClick={() => {
                const target = sheets.find((s) => s.id === ctxMenu.sheetId);
                if (target) {
                  setRenamingId(target.id);
                  setDraftName(target.name);
                }
                setCtxMenu(null);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center gap-2 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 opacity-75" /> Rename
            </button>
            <button
              onClick={() => {
                onDuplicateSheet(ctxMenu.sheetId);
                setCtxMenu(null);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center gap-2 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 opacity-75" /> Duplicate
            </button>
            <button
              onClick={() => {
                onMoveSheet(ctxMenu.sheetId, 'left');
                setCtxMenu(null);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 opacity-75" /> Move Left
            </button>
            <button
              onClick={() => {
                onMoveSheet(ctxMenu.sheetId, 'right');
                setCtxMenu(null);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center gap-2 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5 opacity-75" /> Move Right
            </button>
            <button
              onClick={() => {
                onToggleHideSheet(ctxMenu.sheetId, true);
                setCtxMenu(null);
              }}
              disabled={visibleSheets.length <= 1}
              className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] disabled:opacity-40 flex items-center gap-2 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 opacity-75" /> Hide Sheet
            </button>

            <div className="my-1 border-t" style={{ borderColor: 'var(--ss-panel-border)' }} />
            <div className="px-3 py-1 text-[11px] opacity-70 flex items-center gap-1.5">
              <Palette className="w-3 h-3" /> Tab Color
            </div>
            <div className="px-3 pb-1.5 flex items-center gap-1.5 flex-wrap">
              {TAB_COLORS.map((color, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onChangeTabColor(ctxMenu.sheetId, color);
                    setCtxMenu(null);
                  }}
                  className="w-4 h-4 rounded-sm border cursor-pointer hover:scale-110 transition-transform"
                  style={{
                    backgroundColor: color || 'transparent',
                    borderColor: color ? 'rgba(0,0,0,0.2)' : 'var(--ss-input-border)',
                  }}
                  title={color ? color : 'No color'}
                />
              ))}
            </div>

            <div className="my-1 border-t" style={{ borderColor: 'var(--ss-panel-border)' }} />
            <button
              onClick={() => {
                onDeleteSheet(ctxMenu.sheetId);
                setCtxMenu(null);
              }}
              disabled={sheets.length <= 1}
              className="w-full text-left px-3 py-1.5 hover:bg-red-500/15 text-red-600 dark:text-red-400 disabled:opacity-40 flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Sheet
            </button>
          </div>
        </>
      )}
    </div>
  );
};
