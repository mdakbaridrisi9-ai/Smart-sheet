import React, { useMemo, useRef, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Pie, Doughnut, Scatter } from 'react-chartjs-2';
import {
  Trash2,
  Settings2,
  Star,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Target,
  Award,
  Calendar,
  DollarSign,
  Users,
  Zap,
  Flag,
  Heart,
} from 'lucide-react';
import { ChartObject, FloatingObject, SheetData } from '../types/spreadsheet';
import { cellKey, parseRangeRef } from '../utils/cellRef';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

const PALETTES: Record<ChartObject['palette'], string[]> = {
  green: ['#107c41', '#22a35d', '#58c98a', '#185c37', '#8ce0ae', '#0a522a'],
  ocean: ['#185abd', '#0284c7', '#38bdf8', '#0f3875', '#7dd3fc', '#0369a1'],
  sunset: ['#dc2626', '#ea580c', '#f59e0b', '#fbbf24', '#991b1b', '#f97316'],
  violet: ['#6b3fa0', '#8b5cf6', '#a78bfa', '#4c1d95', '#c4b5fd', '#7c3aed'],
  monochrome: ['#1e293b', '#475569', '#64748b', '#94a3b8', '#0f172a', '#cbd5e1'],
};

export const ICON_COMPONENTS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Star,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Target,
  Award,
  Calendar,
  DollarSign,
  Users,
  Zap,
  Flag,
  Heart,
};

interface FloatingObjectsLayerProps {
  sheet: SheetData;
  allSheets: SheetData[];
  getCellValue: (sheetId: string, row: number, col: number) => unknown;
  selectedObjectId: string | null;
  zoomScale: number;
  darkMode: boolean;
  onSelectObject: (id: string | null) => void;
  onUpdateObject: (id: string, patch: Partial<FloatingObject>) => void;
  onDeleteObject: (id: string) => void;
  onEditChart: (chart: ChartObject) => void;
  /** Offset added so objects match sheet cell coordinates inside scrolled viewport */
  originOffsetX: number;
  originOffsetY: number;
}

const LiveChart: React.FC<{
  chart: ChartObject;
  sheet: SheetData;
  allSheets: SheetData[];
  getCellValue: (sheetId: string, row: number, col: number) => unknown;
  darkMode: boolean;
}> = ({ chart, sheet, allSheets, getCellValue, darkMode }) => {
  const sourceSheet = useMemo(() => {
    if (chart.sheetName) {
      return allSheets.find((s) => s.name === chart.sheetName) || sheet;
    }
    return sheet;
  }, [chart.sheetName, allSheets, sheet]);

  const parsedData = useMemo(() => {
    const range = parseRangeRef(chart.range);
    if (!range) return { labels: [], datasets: [], scatterDatasets: [] };

    const colors = PALETTES[chart.palette] || PALETTES.green;
    const rowCount = range.endRow - range.startRow + 1;
    const colCount = range.endCol - range.startCol + 1;

    const getVal = (r: number, c: number) => {
      const evaluated = getCellValue(sourceSheet.id, r, c);
      if (evaluated !== null && evaluated !== undefined && evaluated !== '') return evaluated;
      const cell = sourceSheet.cells[cellKey(r, c)];
      return cell?.raw ?? '';
    };

    const toNum = (v: unknown): number => {
      if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
      if (typeof v === 'string') {
        const cleaned = v.replace(/[$,%\s,]/g, '');
        const n = Number(cleaned);
        return Number.isFinite(n) ? n : 0;
      }
      return 0;
    };

    // Determine if first row looks like header labels
    const firstRowStrCount = Array.from({ length: Math.max(0, colCount - 1) }, (_, i) =>
      getVal(range.startRow, range.startCol + 1 + i)
    ).filter((v) => typeof v === 'string' && Number.isNaN(Number(v.replace(/[$,%]/g, '')))).length;
    const hasHeader = rowCount > 1 && colCount > 1 && firstRowStrCount > 0;

    const labels: string[] = [];
    const dataStartRow = hasHeader ? range.startRow + 1 : range.startRow;
    for (let r = dataStartRow; r <= range.endRow; r++) {
      const rawLabel = getVal(r, range.startCol);
      labels.push(rawLabel !== '' ? String(rawLabel) : `Row ${r + 1}`);
    }

    const datasets = [];
    const scatterDatasets = [];
    if (colCount === 1) {
      const values = labels.map((_, i) => toNum(getVal(dataStartRow + i, range.startCol)));
      datasets.push({
        label: 'Values',
        data: values,
        backgroundColor:
          chart.chartType === 'pie' || chart.chartType === 'doughnut' ? colors : colors[0],
        borderColor: chart.chartType === 'line' || chart.chartType === 'area' ? colors[0] : undefined,
        fill: chart.chartType === 'area',
        tension: 0.3,
      });
    } else {
      for (let c = range.startCol + 1; c <= range.endCol; c++) {
        const dsIdx = c - range.startCol - 1;
        const headerVal = hasHeader ? String(getVal(range.startRow, c) || `Series ${dsIdx + 1}`) : `Series ${dsIdx + 1}`;
        const values = [];
        const points = [];
        for (let r = dataStartRow; r <= range.endRow; r++) {
          const yVal = toNum(getVal(r, c));
          values.push(yVal);
          const xVal = toNum(getVal(r, range.startCol));
          points.push({ x: xVal || r - dataStartRow + 1, y: yVal });
        }
        const color = colors[dsIdx % colors.length];
        datasets.push({
          label: headerVal,
          data: values,
          backgroundColor:
            chart.chartType === 'pie' || chart.chartType === 'doughnut'
              ? labels.map((_, i) => colors[i % colors.length])
              : chart.chartType === 'area'
              ? `${color}40`
              : color,
          borderColor:
            chart.chartType === 'pie' || chart.chartType === 'doughnut'
              ? darkMode
                ? '#1b2420'
                : '#ffffff'
              : color,
          borderWidth: chart.chartType === 'line' || chart.chartType === 'area' ? 2 : 1,
          fill: chart.chartType === 'area',
          tension: 0.3,
          borderRadius: chart.chartType === 'column' || chart.chartType === 'bar' ? 3 : 0,
        });
        scatterDatasets.push({
          label: headerVal,
          data: points,
          backgroundColor: color,
          pointRadius: 5,
        });
      }
    }

    return { labels, datasets, scatterDatasets };
  }, [chart.range, chart.palette, chart.chartType, sourceSheet, getCellValue, darkMode]);

  const textColor = darkMode ? '#d9e5de' : '#2c3a32';
  const gridColor = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';

  const commonOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 180 },
      plugins: {
        legend: {
          display: chart.legendPosition !== 'none',
          position: chart.legendPosition === 'none' ? ('top' as const) : chart.legendPosition,
          labels: { color: textColor, boxWidth: 10, font: { size: 10 } },
        },
        title: {
          display: !!chart.title,
          text: chart.title,
          color: textColor,
          font: { size: 12, weight: 'bold' as const },
          padding: { bottom: 8 },
        },
      },
      scales:
        chart.chartType === 'pie' || chart.chartType === 'doughnut'
          ? undefined
          : {
              x: {
                ticks: { color: textColor, font: { size: 10 } },
                grid: { color: gridColor },
              },
              y: {
                ticks: { color: textColor, font: { size: 10 } },
                grid: { color: gridColor },
              },
            },
      indexAxis: chart.chartType === 'bar' ? ('y' as const) : ('x' as const),
    }),
    [chart.legendPosition, chart.title, chart.chartType, textColor, gridColor]
  );

  if (parsedData.labels.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-xs opacity-60 p-4 text-center">
        Select a valid cell range (e.g. A4:D9) in Chart Settings to display data.
      </div>
    );
  }

  switch (chart.chartType) {
    case 'bar':
    case 'column':
      return <Bar data={{ labels: parsedData.labels, datasets: parsedData.datasets }} options={commonOptions} />;
    case 'line':
    case 'area':
      return <Line data={{ labels: parsedData.labels, datasets: parsedData.datasets }} options={commonOptions} />;
    case 'pie':
      return <Pie data={{ labels: parsedData.labels, datasets: parsedData.datasets.slice(0, 1) }} options={commonOptions} />;
    case 'doughnut':
      return <Doughnut data={{ labels: parsedData.labels, datasets: parsedData.datasets.slice(0, 1) }} options={commonOptions} />;
    case 'scatter':
      return (
        <Scatter
          data={{ datasets: parsedData.scatterDatasets }}
          options={{ ...commonOptions, indexAxis: 'x' as const }}
        />
      );
    default:
      return <Bar data={{ labels: parsedData.labels, datasets: parsedData.datasets }} options={commonOptions} />;
  }
};

export const FloatingObjectsLayer: React.FC<FloatingObjectsLayerProps> = ({
  sheet,
  allSheets,
  getCellValue,
  selectedObjectId,
  zoomScale,
  darkMode,
  onSelectObject,
  onUpdateObject,
  onDeleteObject,
  onEditChart,
  originOffsetX,
  originOffsetY,
}) => {
  const dragRef = useRef<{
    id: string;
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);

  const handlePointerDown = (
    e: React.PointerEvent,
    obj: FloatingObject,
    mode: 'move' | 'resize'
  ) => {
    e.stopPropagation();
    onSelectObject(obj.id);
    dragRef.current = {
      id: obj.id,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origX: obj.x,
      origY: obj.y,
      origW: obj.width,
      origH: obj.height,
    };
    const onMove = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = (ev.clientX - d.startX) / zoomScale;
      const dy = (ev.clientY - d.startY) / zoomScale;
      if (d.mode === 'move') {
        onUpdateObject(d.id, {
          x: Math.max(0, Math.round(d.origX + dx)),
          y: Math.max(0, Math.round(d.origY + dy)),
        });
      } else {
        onUpdateObject(d.id, {
          width: Math.max(80, Math.round(d.origW + dx)),
          height: Math.max(48, Math.round(d.origH + dy)),
        });
      }
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <>
      {sheet.objects.map((obj) => {
        const isSelected = obj.id === selectedObjectId;
        const left = originOffsetX + obj.x * zoomScale;
        const top = originOffsetY + obj.y * zoomScale;
        const width = obj.width * zoomScale;
        const height = obj.height * zoomScale;

        return (
          <div
            key={obj.id}
            onPointerDown={(e) => {
              if (editingTextId === obj.id) return;
              handlePointerDown(e, obj, 'move');
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              if (obj.kind === 'chart') onEditChart(obj);
              if (obj.kind === 'textbox' || obj.kind === 'shape') setEditingTextId(obj.id);
            }}
            style={{
              position: 'absolute',
              left,
              top,
              width,
              height,
              zIndex: isSelected ? 22 : 12,
              borderColor: isSelected ? 'var(--ss-primary)' : obj.kind === 'chart' ? 'var(--ss-panel-border)' : 'transparent',
              backgroundColor: obj.kind === 'chart' ? 'var(--ss-panel-bg)' : 'transparent',
              boxShadow: obj.kind === 'chart' ? '0 4px 16px rgba(0,0,0,0.08)' : undefined,
            }}
            className={`group rounded-md border ${isSelected ? 'ring-2 ring-[var(--ss-primary)]/40' : ''} cursor-move`}
          >
            {/* Hover / Selected action toolbar */}
            {isSelected && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute -top-7 right-0 flex items-center gap-0.5 rounded px-1 py-0.5 border text-xs no-print"
                style={{
                  backgroundColor: 'var(--ss-panel-bg)',
                  borderColor: 'var(--ss-panel-border)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                }}
              >
                {obj.kind === 'chart' && (
                  <button
                    onClick={() => onEditChart(obj)}
                    className="p-1 rounded hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
                    title="Edit Chart"
                  >
                    <Settings2 className="w-3.5 h-3.5" style={{ color: 'var(--ss-primary)' }} />
                  </button>
                )}
                <button
                  onClick={() => onDeleteObject(obj.id)}
                  className="p-1 rounded hover:bg-red-500/15 text-red-600 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Content */}
            {obj.kind === 'chart' && (
              <div className="w-full h-full p-2.5 overflow-hidden">
                <LiveChart
                  chart={obj}
                  sheet={sheet}
                  allSheets={allSheets}
                  getCellValue={getCellValue}
                  darkMode={darkMode}
                />
              </div>
            )}

            {obj.kind === 'textbox' && (
              <div
                className="w-full h-full rounded border p-2 overflow-hidden flex"
                style={{
                  backgroundColor: obj.fillColor,
                  borderColor: obj.borderColor,
                  color: obj.textColor,
                  fontSize: obj.fontSize * zoomScale,
                }}
              >
                {editingTextId === obj.id ? (
                  <textarea
                    autoFocus
                    value={obj.text}
                    onChange={(e) => onUpdateObject(obj.id, { text: e.target.value })}
                    onBlur={() => setEditingTextId(null)}
                    className="w-full h-full bg-transparent outline-none resize-none"
                  />
                ) : (
                  <div className="whitespace-pre-wrap break-words w-full">{obj.text}</div>
                )}
              </div>
            )}

            {obj.kind === 'shape' && (
              <div className="w-full h-full relative flex items-center justify-center">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
                  {obj.shapeType === 'rect' && (
                    <rect x="2" y="2" width="96" height="96" fill={obj.fillColor} stroke={obj.strokeColor} strokeWidth="2.5" />
                  )}
                  {obj.shapeType === 'rounded' && (
                    <rect x="2" y="2" width="96" height="96" rx="16" fill={obj.fillColor} stroke={obj.strokeColor} strokeWidth="2.5" />
                  )}
                  {obj.shapeType === 'circle' && (
                    <ellipse cx="50" cy="50" rx="47" ry="47" fill={obj.fillColor} stroke={obj.strokeColor} strokeWidth="2.5" />
                  )}
                  {obj.shapeType === 'diamond' && (
                    <polygon points="50,3 97,50 50,97 3,50" fill={obj.fillColor} stroke={obj.strokeColor} strokeWidth="2.5" />
                  )}
                  {obj.shapeType === 'triangle' && (
                    <polygon points="50,4 96,94 4,94" fill={obj.fillColor} stroke={obj.strokeColor} strokeWidth="2.5" />
                  )}
                  {obj.shapeType === 'arrow' && (
                    <polygon points="4,34 62,34 62,12 96,50 62,88 62,66 4,66" fill={obj.fillColor} stroke={obj.strokeColor} strokeWidth="2.5" />
                  )}
                </svg>
                {editingTextId === obj.id ? (
                  <input
                    autoFocus
                    value={obj.text || ''}
                    onChange={(e) => onUpdateObject(obj.id, { text: e.target.value })}
                    onBlur={() => setEditingTextId(null)}
                    className="absolute inset-x-3 bg-transparent text-center text-xs font-semibold outline-none"
                    style={{ color: obj.textColor }}
                  />
                ) : (
                  obj.text && (
                    <span
                      className="absolute inset-x-2 text-center text-xs font-semibold truncate pointer-events-none"
                      style={{ color: obj.textColor }}
                    >
                      {obj.text}
                    </span>
                  )
                )}
              </div>
            )}

            {obj.kind === 'icon' && (() => {
              const IconComp = ICON_COMPONENTS[obj.iconName] || Star;
              return (
                <div className="w-full h-full flex items-center justify-center">
                  <IconComp className="w-3/4 h-3/4" style={{ color: obj.color }} />
                </div>
              );
            })()}

            {obj.kind === 'image' && (
              <img
                src={obj.src}
                alt={obj.alt}
                draggable={false}
                className="w-full h-full object-contain rounded"
                referrerPolicy="no-referrer"
              />
            )}

            {/* Resize corner handle */}
            {isSelected && (
              <div
                onPointerDown={(e) => handlePointerDown(e, obj, 'resize')}
                className="absolute -right-1.5 -bottom-1.5 w-3.5 h-3.5 rounded-sm border-2 bg-white cursor-nwse-resize no-print"
                style={{ borderColor: 'var(--ss-primary)' }}
              />
            )}
          </div>
        );
      })}
    </>
  );
};
