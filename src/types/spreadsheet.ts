export type ThemeMode = 'green' | 'dark' | 'blue' | 'purple' | 'custom';
export type ViewMode = 'normal' | 'pageLayout' | 'pageBreak';
export type RibbonTab =
  | 'File'
  | 'Home'
  | 'Insert'
  | 'Page Layout'
  | 'Formulas'
  | 'Data'
  | 'Review'
  | 'View'
  | 'Help';

export type HorizontalAlign = 'left' | 'center' | 'right';
export type VerticalAlign = 'top' | 'middle' | 'bottom';

export type NumberFormatType =
  | 'general'
  | 'number'
  | 'currency'
  | 'accounting'
  | 'percentage'
  | 'date'
  | 'time'
  | 'fraction'
  | 'scientific';

export type BorderLineStyle = 'thin' | 'medium' | 'thick' | 'dashed' | 'double' | 'none';

export interface BorderEdge {
  style: BorderLineStyle;
  color: string;
}

export interface CellBorders {
  top?: BorderEdge;
  right?: BorderEdge;
  bottom?: BorderEdge;
  left?: BorderEdge;
}

export interface CellStyle {
  fontFamily?: string;
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  color?: string;
  fillColor?: string;
  hAlign?: HorizontalAlign;
  vAlign?: VerticalAlign;
  wrapText?: boolean;
  rotation?: number; // -90 to 90 degrees
  indent?: number; // 0 to 6
  borders?: CellBorders;
  numberFormat?: NumberFormatType;
  decimals?: number;
  currencySymbol?: string;
  locked?: boolean;
}

export interface CellComment {
  author: string;
  text: string;
  createdAt: number;
  isNote?: boolean;
}

export interface HyperlinkData {
  url: string;
  label?: string;
}

export interface CellData {
  /** Raw user input (may start with '=' for formulas) */
  raw: string;
  style?: CellStyle;
  comment?: CellComment;
  hyperlink?: HyperlinkData;
}

export interface CellRange {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

export interface MergedCellRange {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

export type ConditionalRuleType =
  | 'gt'
  | 'lt'
  | 'between'
  | 'eq'
  | 'contains'
  | 'dataBar'
  | 'colorScale'
  | 'topHighlight'
  | 'negativeRed';

export interface ConditionalRule {
  id: string;
  range: CellRange;
  type: ConditionalRuleType;
  value1?: string;
  value2?: string;
  fillColor?: string;
  textColor?: string;
  barColor?: string;
}

export type ValidationRuleType = 'list' | 'number' | 'textLength' | 'date';

export interface DataValidationRule {
  id: string;
  range: CellRange;
  type: ValidationRuleType;
  operator?: 'between' | 'gt' | 'lt' | 'eq' | 'gte' | 'lte';
  values?: string[]; // list options or [min, max]
  errorMessage?: string;
  showDropdown?: boolean;
}

export type ChartType = 'column' | 'bar' | 'line' | 'pie' | 'doughnut' | 'area' | 'scatter';

export interface ChartObject {
  id: string;
  kind: 'chart';
  chartType: ChartType;
  title: string;
  range: string; // e.g. "A3:D8"
  sheetName?: string; // optional cross-sheet
  x: number;
  y: number;
  width: number;
  height: number;
  palette: 'green' | 'ocean' | 'sunset' | 'violet' | 'monochrome';
  legendPosition: 'top' | 'bottom' | 'left' | 'right' | 'none';
  showValues?: boolean;
}

export interface ShapeObject {
  id: string;
  kind: 'shape';
  shapeType: 'rect' | 'rounded' | 'circle' | 'diamond' | 'triangle' | 'arrow';
  text?: string;
  fillColor: string;
  strokeColor: string;
  textColor: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TextBoxObject {
  id: string;
  kind: 'textbox';
  text: string;
  fillColor: string;
  borderColor: string;
  textColor: string;
  fontSize: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageObject {
  id: string;
  kind: 'image';
  src: string;
  alt: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface IconObject {
  id: string;
  kind: 'icon';
  iconName: string;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export type FloatingObject = ChartObject | ShapeObject | TextBoxObject | ImageObject | IconObject;

export interface FilterConfig {
  range: CellRange;
  columnFilters: Record<number, string[]>; // colIndex -> allowed string values
}

export interface PageSetup {
  orientation: 'portrait' | 'landscape';
  paperSize: 'A4' | 'Letter' | 'Legal';
  margins: 'normal' | 'narrow' | 'wide';
  scaleToFit: number; // 50 - 200
  printArea?: string;
  headerText: string;
  footerText: string;
  printGridlines: boolean;
  printHeadings: boolean;
  printTitlesRow?: number;
  pageBreakRows: number[];
  pageBreakCols: number[];
  backgroundColor?: string;
}

export interface TableRegion {
  id: string;
  name: string;
  range: CellRange;
  theme: 'green' | 'blue' | 'slate' | 'purple' | 'amber';
  showBandedRows: boolean;
  showHeaderFilter: boolean;
}

export interface SheetData {
  id: string;
  name: string;
  tabColor?: string;
  hidden?: boolean;
  cells: Record<string, CellData>; // key: "r,c"
  rowHeights: Record<number, number>;
  colWidths: Record<number, number>;
  hiddenRows: number[];
  hiddenCols: number[];
  mergedCells: MergedCellRange[];
  conditionalRules: ConditionalRule[];
  validations: DataValidationRule[];
  objects: FloatingObject[];
  tables: TableRegion[];
  filter?: FilterConfig;
  freezeRows: number;
  freezeCols: number;
  showGridlines: boolean;
  showHeadings: boolean;
  protected?: boolean;
  passwordHash?: string;
  rowGroups: { start: number; end: number; collapsed: boolean }[];
  pageSetup: PageSetup;
  totalRows: number;
  totalCols: number;
}

export interface NamedRange {
  id: string;
  name: string;
  ref: string; // e.g. "Sales Data!$B$2:$B$15"
  sheetId: string;
}

export interface WorkbookData {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  activeSheetId: string;
  sheets: SheetData[];
  namedRanges: NamedRange[];
  protectedStructure?: boolean;
  calcMode: 'auto' | 'manual';
  author?: string;
  trashedAt?: number;
  hiddenFromRecent?: boolean;
  sourceFormat?: 'SMART SHEET' | 'XLSX' | 'XLS' | 'CSV' | 'JSON';
}

export interface AppSettings {
  theme: ThemeMode;
  activeThemeId?: string;
  customPrimary: string;
  customRibbonBg: string;
  fontFamily: string;
  fontSize: number;
  gridlineColor: string;
  defaultRowHeight: number;
  defaultColWidth: number;
  language: 'en' | 'es' | 'fr' | 'hi';
  autoSave: boolean;
  autoSaveIntervalSec: number;
  showFormulaBar: boolean;
  ribbonCollapsed: boolean;
  currencySymbol: string;
}

export type ColorAppearanceMode = 'light' | 'dark' | 'system';
export type ButtonStyleMode = 'solid' | 'soft' | 'outline';
export type IconStyleMode = 'regular' | 'bold' | 'thin';
export type DensityMode = 'compact' | 'comfortable' | 'spacious';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  ribbon: string;
  ribbonText: string;
  toolbar: string;
  sidebar: string;
  buttonBg: string;
  buttonText: string;
  border: string;
  headerBg: string;
  sheetTabBg: string;
  statusBarBg: string;
  formulaBarBg: string;
  gridlineColor: string;
}

export interface ThemeCustomization {
  colorMode: ColorAppearanceMode;
  fontFamily: string;
  fontSize: number;
  borderRadius: number;
  buttonStyle: ButtonStyleMode;
  iconStyle: IconStyleMode;
  density: DensityMode;
  ribbonHeight: number;
  sidebarWidth: number;
  gridlinesVisible: boolean;
}

export interface SmartTheme {
  id: string;
  name: string;
  description?: string;
  builtIn?: boolean;
  colors: ThemeColors;
  customization: ThemeCustomization;
  createdAt?: number;
  updatedAt?: number;
}

export interface SelectionState {
  activeRow: number;
  activeCol: number;
  ranges: CellRange[];
}

export interface ClipboardState {
  mode: 'copy' | 'cut';
  sheetId: string;
  range: CellRange;
  cells: Record<string, CellData>;
}
