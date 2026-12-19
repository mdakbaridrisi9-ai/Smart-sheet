import React from 'react';
import { Grid3X3, FileText, Scissors, Minus, Plus, Accessibility } from 'lucide-react';
import { ViewMode } from '../types/spreadsheet';

export interface SelectionStats {
  count: number;
  numCount: number;
  sum: number;
  avg: number;
  min: number;
  max: number;
}

interface StatusBarProps {
  mode: 'Ready' | 'Edit' | 'Protected';
  stats: SelectionStats;
  viewMode: ViewMode;
  zoom: number;
  onSetViewMode: (mode: ViewMode) => void;
  onSetZoom: (zoom: number) => void;
  onRunAccessibilityCheck: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  mode,
  stats,
  viewMode,
  zoom,
  onSetViewMode,
  onSetZoom,
  onRunAccessibilityCheck,
}) => {
  const fmt = (n: number) =>
    Number.isInteger(n) ? n.toLocaleString('en-US') : n.toLocaleString('en-US', { maximumFractionDigits: 2 });

  return (
    <footer
      className="h-7 min-h-[28px] w-full flex items-center justify-between px-2.5 text-[11px] border-t shrink-0 no-print select-none gap-2"
      style={{
        backgroundColor: 'var(--ss-statusbar-bg)',
        borderColor: 'var(--ss-header-border)',
        color: 'var(--ss-statusbar-text)',
      }}
    >
      {/* Left: Ready / Edit Status + Accessibility */}
      <div className="flex items-center gap-3 shrink-0">
        <span className="font-medium whitespace-nowrap">{mode}</span>
        <button
          onClick={onRunAccessibilityCheck}
          className="hidden sm:inline-flex items-center gap-1 hover:text-[var(--ss-primary)] transition-colors cursor-pointer whitespace-nowrap"
          title="Check workbook accessibility"
        >
          <Accessibility className="w-3.5 h-3.5" />
          <span>Accessibility: Check</span>
        </button>
      </div>

      {/* Center: Live Selection Calculations */}
      <div className="hidden md:flex items-center gap-3 overflow-hidden tabular-nums font-mono-num text-[11px]">
        {stats.count > 1 && (
          <>
            <span className="whitespace-nowrap">
              <span className="opacity-65 font-sans">Count:</span> {stats.count}
            </span>
            {stats.numCount > 0 && (
              <>
                <span className="whitespace-nowrap">
                  <span className="opacity-65 font-sans">Num:</span> {stats.numCount}
                </span>
                <span className="whitespace-nowrap">
                  <span className="opacity-65 font-sans">Sum:</span> {fmt(stats.sum)}
                </span>
                <span className="whitespace-nowrap">
                  <span className="opacity-65 font-sans">Avg:</span> {fmt(stats.avg)}
                </span>
                <span className="whitespace-nowrap hidden lg:inline">
                  <span className="opacity-65 font-sans">Min:</span> {fmt(stats.min)}
                </span>
                <span className="whitespace-nowrap hidden lg:inline">
                  <span className="opacity-65 font-sans">Max:</span> {fmt(stats.max)}
                </span>
              </>
            )}
          </>
        )}
      </div>

      {/* Right: View Modes + Zoom Controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="flex items-center gap-0.5 mr-1">
          <button
            onClick={() => onSetViewMode('normal')}
            className="p-1 rounded transition-colors cursor-pointer"
            style={{
              backgroundColor: viewMode === 'normal' ? 'var(--ss-ribbon-active)' : 'transparent',
              color: viewMode === 'normal' ? 'var(--ss-primary)' : undefined,
            }}
            title="Normal View"
          >
            <Grid3X3 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onSetViewMode('pageLayout')}
            className="p-1 rounded transition-colors cursor-pointer"
            style={{
              backgroundColor: viewMode === 'pageLayout' ? 'var(--ss-ribbon-active)' : 'transparent',
              color: viewMode === 'pageLayout' ? 'var(--ss-primary)' : undefined,
            }}
            title="Page Layout View"
          >
            <FileText className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onSetViewMode('pageBreak')}
            className="p-1 rounded transition-colors cursor-pointer"
            style={{
              backgroundColor: viewMode === 'pageBreak' ? 'var(--ss-ribbon-active)' : 'transparent',
              color: viewMode === 'pageBreak' ? 'var(--ss-primary)' : undefined,
            }}
            title="Page Break Preview"
          >
            <Scissors className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={() => onSetZoom(Math.max(50, zoom - 10))}
          className="p-0.5 rounded hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
          title="Zoom Out"
        >
          <Minus className="w-3 h-3" />
        </button>

        <input
          type="range"
          min={50}
          max={200}
          step={5}
          value={zoom}
          onChange={(e) => onSetZoom(Number(e.target.value))}
          aria-label="Zoom level"
          className="w-16 sm:w-20 h-1 accent-[var(--ss-primary)] cursor-pointer"
        />

        <button
          onClick={() => onSetZoom(Math.min(200, zoom + 10))}
          className="p-0.5 rounded hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
          title="Zoom In"
        >
          <Plus className="w-3 h-3" />
        </button>

        <button
          onClick={() => onSetZoom(100)}
          className="w-10 text-right font-mono-num hover:text-[var(--ss-primary)] cursor-pointer"
          title="Reset Zoom to 100%"
        >
          {zoom}%
        </button>
      </div>
    </footer>
  );
};
