import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { AppSettings, SmartTheme, WorkbookData } from '../types/spreadsheet';

interface SmartSheetDB extends DBSchema {
  workbooks: {
    key: string;
    value: WorkbookData;
    indexes: { 'by-updated': number };
  };
  settings: {
    key: string;
    value: AppSettings | string;
  };
  themes: {
    key: string;
    value: SmartTheme;
  };
}

const DB_NAME = 'smart-sheet-db';
const DB_VERSION = 2;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'green',
  activeThemeId: 'excel-green',
  customPrimary: '#107c41',
  customRibbonBg: '#f3f5f4',
  fontFamily: 'Plus Jakarta Sans',
  fontSize: 12,
  gridlineColor: '#d9e0dc',
  defaultRowHeight: 24,
  defaultColWidth: 96,
  language: 'en',
  autoSave: true,
  autoSaveIntervalSec: 3,
  showFormulaBar: true,
  ribbonCollapsed: false,
  currencySymbol: '$',
};

let dbPromise: Promise<IDBPDatabase<SmartSheetDB>> | null = null;

function getDB(): Promise<IDBPDatabase<SmartSheetDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SmartSheetDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('workbooks')) {
          const store = db.createObjectStore('workbooks', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings');
        }
        if (!db.objectStoreNames.contains('themes')) {
          db.createObjectStore('themes', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function saveWorkbookToDB(workbook: WorkbookData): Promise<void> {
  const db = await getDB();
  await db.put('workbooks', {
    ...workbook,
    updatedAt: Date.now(),
  });
}

export async function getWorkbookFromDB(id: string): Promise<WorkbookData | undefined> {
  const db = await getDB();
  return db.get('workbooks', id);
}

export async function listWorkbooksFromDB(): Promise<WorkbookData[]> {
  const db = await getDB();
  const list = await db.getAllFromIndex('workbooks', 'by-updated');
  return list.reverse();
}

export async function deleteWorkbookFromDB(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('workbooks', id);
}

export async function loadSettingsFromDB(): Promise<AppSettings> {
  try {
    const db = await getDB();
    const saved = await db.get('settings', 'app-settings');
    if (saved && typeof saved === 'object') {
      return { ...DEFAULT_SETTINGS, ...(saved as AppSettings) };
    }
    return { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettingsToDB(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', settings, 'app-settings');
}

/* ============ CUSTOM THEMES (IndexedDB) ============ */
export async function listCustomThemesFromDB(): Promise<SmartTheme[]> {
  try {
    const db = await getDB();
    return await db.getAll('themes');
  } catch {
    return [];
  }
}

export async function saveCustomThemeToDB(theme: SmartTheme): Promise<void> {
  const db = await getDB();
  await db.put('themes', {
    ...theme,
    builtIn: false,
    updatedAt: Date.now(),
    createdAt: theme.createdAt || Date.now(),
  });
}

export async function deleteCustomThemeFromDB(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('themes', id);
}
