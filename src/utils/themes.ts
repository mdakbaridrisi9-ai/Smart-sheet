import { SmartTheme, ThemeColors, ThemeCustomization } from '../types/spreadsheet';

export const DEFAULT_CUSTOMIZATION: ThemeCustomization = {
  colorMode: 'light',
  fontFamily: 'Plus Jakarta Sans',
  fontSize: 12,
  borderRadius: 6,
  buttonStyle: 'solid',
  iconStyle: 'regular',
  density: 'comfortable',
  ribbonHeight: 82,
  sidebarWidth: 224,
  gridlinesVisible: true,
};

export const BUILT_IN_THEMES: SmartTheme[] = [
  {
    id: 'excel-green',
    name: 'Excel Green',
    description: 'Classic crisp green-and-white spreadsheet workspace',
    builtIn: true,
    colors: {
      primary: '#107c41',
      secondary: '#0d6635',
      accent: '#185c37',
      background: '#ffffff',
      ribbon: '#f3f5f4',
      ribbonText: '#1f2924',
      toolbar: '#107c41',
      sidebar: '#ffffff',
      buttonBg: '#107c41',
      buttonText: '#ffffff',
      border: '#d5dcd8',
      headerBg: '#f0f3f1',
      sheetTabBg: '#eef2f0',
      statusBarBg: '#f3f5f4',
      formulaBarBg: '#ffffff',
      gridlineColor: '#d9e0dc',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'light' },
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Clean executive blue palette for analytics teams',
    builtIn: true,
    colors: {
      primary: '#185abd',
      secondary: '#144998',
      accent: '#0d9488',
      background: '#ffffff',
      ribbon: '#f2f5fa',
      ribbonText: '#17253b',
      toolbar: '#185abd',
      sidebar: '#f9fbfe',
      buttonBg: '#185abd',
      buttonText: '#ffffff',
      border: '#d0daea',
      headerBg: '#edf2f9',
      sheetTabBg: '#eaf0f8',
      statusBarBg: '#f2f5fa',
      formulaBarBg: '#ffffff',
      gridlineColor: '#d6e0ee',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'light' },
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Dark',
    description: 'Low-glare night mode with emerald highlights',
    builtIn: true,
    colors: {
      primary: '#22a35d',
      secondary: '#1d8f51',
      accent: '#34d399',
      background: '#141a17',
      ribbon: '#1b2420',
      ribbonText: '#e5ece8',
      toolbar: '#111915',
      sidebar: '#18201c',
      buttonBg: '#22a35d',
      buttonText: '#ffffff',
      border: '#2d3b34',
      headerBg: '#1d2621',
      sheetTabBg: '#161d19',
      statusBarBg: '#111815',
      formulaBarBg: '#18201c',
      gridlineColor: '#27322c',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'dark' },
  },
  {
    id: 'purple-pro',
    name: 'Purple Pro',
    description: 'Refined violet workspace designed for focus',
    builtIn: true,
    colors: {
      primary: '#6b3fa0',
      secondary: '#573184',
      accent: '#9333ea',
      background: '#ffffff',
      ribbon: '#f5f2f9',
      ribbonText: '#231a2e',
      toolbar: '#6b3fa0',
      sidebar: '#fbf9fd',
      buttonBg: '#6b3fa0',
      buttonText: '#ffffff',
      border: '#ddd5e8',
      headerBg: '#f2eef7',
      sheetTabBg: '#efeaf6',
      statusBarBg: '#f5f2f9',
      formulaBarBg: '#ffffff',
      gridlineColor: '#dfd7eb',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'light' },
  },
  {
    id: 'rose-pink',
    name: 'Rose Pink',
    description: 'Warm modern rose tones with crisp white sheets',
    builtIn: true,
    colors: {
      primary: '#be185d',
      secondary: '#9d174d',
      accent: '#e11d48',
      background: '#ffffff',
      ribbon: '#fdf2f6',
      ribbonText: '#331523',
      toolbar: '#be185d',
      sidebar: '#fff8fb',
      buttonBg: '#be185d',
      buttonText: '#ffffff',
      border: '#f0cfe0',
      headerBg: '#fae9f0',
      sheetTabBg: '#f9e6ee',
      statusBarBg: '#fdf2f6',
      formulaBarBg: '#ffffff',
      gridlineColor: '#eed6e1',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'light' },
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    description: 'Energetic burnt-orange accents on warm alabaster',
    builtIn: true,
    colors: {
      primary: '#c2410c',
      secondary: '#9a3412',
      accent: '#ea580c',
      background: '#ffffff',
      ribbon: '#fcf5f0',
      ribbonText: '#2d1c14',
      toolbar: '#c2410c',
      sidebar: '#fffaf6',
      buttonBg: '#c2410c',
      buttonText: '#ffffff',
      border: '#ebd4c7',
      headerBg: '#f8ede5',
      sheetTabBg: '#f6e9df',
      statusBarBg: '#fcf5f0',
      formulaBarBg: '#ffffff',
      gridlineColor: '#ead9cd',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'light' },
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    description: 'Deep botanical sage and pine spreadsheet canvas',
    builtIn: true,
    colors: {
      primary: '#1b5e20',
      secondary: '#144918',
      accent: '#2e7d32',
      background: '#fafcf9',
      ribbon: '#edf4ec',
      ribbonText: '#172918',
      toolbar: '#1b5e20',
      sidebar: '#f4f9f3',
      buttonBg: '#1b5e20',
      buttonText: '#ffffff',
      border: '#c7d9c6',
      headerBg: '#e5efe4',
      sheetTabBg: '#e1ece0',
      statusBarBg: '#edf4ec',
      formulaBarBg: '#ffffff',
      gridlineColor: '#cedecf',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'light' },
  },
  {
    id: 'minimal-white',
    name: 'Minimal White',
    description: 'Distraction-free ultra-clean monochrome studio',
    builtIn: true,
    colors: {
      primary: '#1f2937',
      secondary: '#111827',
      accent: '#3b82f6',
      background: '#ffffff',
      ribbon: '#f9fafb',
      ribbonText: '#111827',
      toolbar: '#1f2937',
      sidebar: '#ffffff',
      buttonBg: '#1f2937',
      buttonText: '#ffffff',
      border: '#e5e7eb',
      headerBg: '#f3f4f6',
      sheetTabBg: '#f3f4f6',
      statusBarBg: '#f9fafb',
      formulaBarBg: '#ffffff',
      gridlineColor: '#e5e7eb',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'light', borderRadius: 4 },
  },
  {
    id: 'graphite-black',
    name: 'Graphite Black',
    description: 'High-contrast charcoal workspace with slate accents',
    builtIn: true,
    colors: {
      primary: '#3b82f6',
      secondary: '#2563eb',
      accent: '#60a5fa',
      background: '#121212',
      ribbon: '#1c1c1e',
      ribbonText: '#f4f4f5',
      toolbar: '#0d0d0f',
      sidebar: '#18181b',
      buttonBg: '#3b82f6',
      buttonText: '#ffffff',
      border: '#2e2e32',
      headerBg: '#222226',
      sheetTabBg: '#18181b',
      statusBarBg: '#111113',
      formulaBarBg: '#1c1c1e',
      gridlineColor: '#2a2a2e',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'dark' },
  },
  {
    id: 'sky-blue',
    name: 'Sky Blue',
    description: 'Airy azure tones built for bright daylight clarity',
    builtIn: true,
    colors: {
      primary: '#0284c7',
      secondary: '#0369a1',
      accent: '#0ea5e9',
      background: '#ffffff',
      ribbon: '#f0f8fc',
      ribbonText: '#0f2533',
      toolbar: '#0284c7',
      sidebar: '#f7fcff',
      buttonBg: '#0284c7',
      buttonText: '#ffffff',
      border: '#c7e1ee',
      headerBg: '#e7f3fa',
      sheetTabBg: '#e4f1f8',
      statusBarBg: '#f0f8fc',
      formulaBarBg: '#ffffff',
      gridlineColor: '#d0e4f0',
    },
    customization: { ...DEFAULT_CUSTOMIZATION, colorMode: 'light' },
  },
];

export const THEME_COLOR_FIELDS: { key: keyof ThemeColors; label: string; group: 'brand' | 'surfaces' | 'grid' }[] = [
  { key: 'primary', label: 'Primary Color', group: 'brand' },
  { key: 'secondary', label: 'Secondary Color', group: 'brand' },
  { key: 'accent', label: 'Accent Color', group: 'brand' },
  { key: 'buttonBg', label: 'Button Color', group: 'brand' },
  { key: 'buttonText', label: 'Button Text Color', group: 'brand' },
  { key: 'background', label: 'Background Color', group: 'surfaces' },
  { key: 'ribbon', label: 'Ribbon Color', group: 'surfaces' },
  { key: 'ribbonText', label: 'Ribbon Text Color', group: 'surfaces' },
  { key: 'toolbar', label: 'Toolbar Color', group: 'surfaces' },
  { key: 'sidebar', label: 'Sidebar Color', group: 'surfaces' },
  { key: 'border', label: 'Border Color', group: 'surfaces' },
  { key: 'statusBarBg', label: 'Status Bar Color', group: 'surfaces' },
  { key: 'headerBg', label: 'Spreadsheet Header Color', group: 'grid' },
  { key: 'sheetTabBg', label: 'Sheet Tab Color', group: 'grid' },
  { key: 'formulaBarBg', label: 'Formula Bar Color', group: 'grid' },
  { key: 'gridlineColor', label: 'Gridline Color', group: 'grid' },
];

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [16, 124, 65];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function isLightColor(hex: string): boolean {
  const [r, g, b] = hexToRgb(hex);
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luma > 150;
}

export function rgbaFromHex(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function mixHex(hex1: string, hex2: string, ratio: number): string {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);
  const r = Math.round(r1 * (1 - ratio) + r2 * ratio);
  const g = Math.round(g1 * (1 - ratio) + g2 * ratio);
  const b = Math.round(b1 * (1 - ratio) + b2 * ratio);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function resolveIsDark(theme: SmartTheme): boolean {
  if (theme.customization.colorMode === 'dark') return true;
  if (theme.customization.colorMode === 'system') {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  }
  return !isLightColor(theme.colors.background);
}

export function computeThemeVars(theme: SmartTheme): { isDark: boolean; vars: Record<string, string> } {
  const c = theme.colors;
  const cu = theme.customization;
  const isDark = resolveIsDark(theme);

  const primarySoft = isDark ? rgbaFromHex(c.primary, 0.22) : mixHex(c.primary, '#ffffff', 0.88);
  const primaryBorder = isDark ? rgbaFromHex(c.primary, 0.45) : mixHex(c.primary, '#ffffff', 0.65);
  const hoverBg = isDark ? mixHex(c.ribbon, '#ffffff', 0.08) : mixHex(c.ribbon, c.primary, 0.08);
  const activeBg = isDark ? rgbaFromHex(c.primary, 0.28) : mixHex(c.ribbon, c.primary, 0.16);
  const mutedText = isDark ? mixHex(c.ribbonText, c.ribbon, 0.38) : mixHex(c.ribbonText, c.ribbon, 0.42);
  const headerActiveText = isDark ? mixHex(c.primary, '#ffffff', 0.35) : c.secondary;
  const titlebarText = isLightColor(c.toolbar) ? '#111827' : '#ffffff';
  const tabbarText = isLightColor(c.toolbar) ? '#334155' : rgbaFromHex('#ffffff', 0.88);
  const iconStroke = cu.iconStyle === 'bold' ? '2.35' : cu.iconStyle === 'thin' ? '1.45' : '1.9';

  const densityPad = cu.density === 'compact' ? '0.85' : cu.density === 'spacious' ? '1.18' : '1';

  const vars: Record<string, string> = {
    '--ss-primary': c.primary,
    '--ss-primary-hover': c.secondary,
    '--ss-primary-dark': mixHex(c.primary, '#000000', 0.25),
    '--ss-primary-soft': primarySoft,
    '--ss-primary-border': primaryBorder,
    '--ss-accent': c.accent,

    '--ss-titlebar-bg': c.toolbar,
    '--ss-titlebar-text': titlebarText,
    '--ss-tabbar-bg': c.toolbar,
    '--ss-tabbar-text': tabbarText,
    '--ss-tabbar-active-bg': c.ribbon,
    '--ss-tabbar-active-text': isDark ? mixHex(c.primary, '#ffffff', 0.3) : c.primary,

    '--ss-ribbon-bg': c.ribbon,
    '--ss-ribbon-surface': isDark ? mixHex(c.ribbon, '#ffffff', 0.05) : '#ffffff',
    '--ss-ribbon-border': c.border,
    '--ss-ribbon-text': c.ribbonText,
    '--ss-ribbon-muted': mutedText,
    '--ss-ribbon-hover': hoverBg,
    '--ss-ribbon-active': activeBg,

    '--ss-btn-bg': c.buttonBg,
    '--ss-btn-text': c.buttonText,
    '--ss-sidebar-bg': c.sidebar,

    '--ss-formulabar-bg': c.formulaBarBg,
    '--ss-grid-bg': c.background,
    '--ss-grid-line': cu.gridlinesVisible ? c.gridlineColor : 'transparent',
    '--ss-header-bg': c.headerBg,
    '--ss-header-hover': hoverBg,
    '--ss-header-active-bg': isDark ? rgbaFromHex(c.primary, 0.25) : mixHex(c.primary, '#ffffff', 0.8),
    '--ss-header-active-text': headerActiveText,
    '--ss-header-text': mutedText,
    '--ss-header-border': c.border,

    '--ss-cell-text': isDark ? '#e9efec' : '#151a17',
    '--ss-selection-border': c.primary,
    '--ss-selection-fill': rgbaFromHex(c.primary, isDark ? 0.2 : 0.12),

    '--ss-sheetbar-bg': c.sheetTabBg,
    '--ss-statusbar-bg': c.statusBarBg,
    '--ss-statusbar-text': mutedText,
    '--ss-panel-bg': c.sidebar,
    '--ss-panel-text': c.ribbonText,
    '--ss-panel-border': c.border,
    '--ss-input-bg': isDark ? mixHex(c.background, '#000000', 0.1) : '#ffffff',
    '--ss-input-border': c.border,
    '--ss-shadow': isDark ? '0 12px 34px rgba(0, 0, 0, 0.58)' : '0 8px 28px rgba(10, 26, 17, 0.14)',

    '--ss-font-family': `"${cu.fontFamily}", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
    '--ss-radius': `${cu.borderRadius}px`,
    '--ss-ribbon-height': `${cu.ribbonHeight}px`,
    '--ss-sidebar-width': `${cu.sidebarWidth}px`,
    '--ss-density-scale': densityPad,
    '--ss-icon-stroke': iconStroke,
  };

  return { isDark, vars };
}

export function applyThemeToDocument(theme: SmartTheme): void {
  const root = document.documentElement;
  const { isDark, vars } = computeThemeVars(theme);

  root.classList.remove('theme-blue', 'theme-purple');
  if (isDark) root.classList.add('dark');
  else root.classList.remove('dark');

  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));

  root.dataset.btnStyle = theme.customization.buttonStyle;
  root.dataset.density = theme.customization.density;
  root.dataset.iconStyle = theme.customization.iconStyle;

  // Update PWA browser bar theme-color dynamically
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.colors.toolbar);

  // Cache instant pre-paint snapshot in localStorage so refresh never flashes
  try {
    localStorage.setItem(
      'ss_theme_snapshot',
      JSON.stringify({
        themeId: theme.id,
        isDark,
        themeColor: theme.colors.toolbar,
        vars,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function cloneTheme(theme: SmartTheme): SmartTheme {
  return {
    ...theme,
    colors: { ...theme.colors },
    customization: { ...theme.customization },
  };
}

export function isValidImportedTheme(data: unknown): data is SmartTheme {
  if (!data || typeof data !== 'object') return false;
  const t = data as Record<string, unknown>;
  return (
    typeof t.name === 'string' &&
    !!t.colors &&
    typeof t.colors === 'object' &&
    typeof (t.colors as Record<string, unknown>).primary === 'string' &&
    !!t.customization &&
    typeof t.customization === 'object'
  );
}
