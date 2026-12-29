import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Intervention, AppSettings, BackupData } from '@/src/types';

const INTERVENTIONS_KEY = 'patient_notes_interventions';
const SETTINGS_KEY = 'patient_notes_settings';
const SCHEMA_VERSION = 1;

const defaultSettings: AppSettings = {
  theme: 'system',
  cardLayout: 'cards',
  statusOptions: ['سليم', 'مصاب', 'حرج', 'متوفى'],
  destinationOptions: ['المستشفى المركزي', 'مستشفى ابن سينا', 'مستشفى النصر', 'تحت العلاج', 'تمت المعالجة'],
  locationOptions: ['حي 11 ديسمبر', 'حي 20 أوت', 'حي 5 جويلية', 'وسط المدينة', 'المدخل الشرقي', 'المدخل الغربي'],
};

/** The archive was removed: archived records now count as sent. */
export function withoutArchive(list: Intervention[]): Intervention[] {
  return list.map((x) => ((x.status as string) === 'archived' ? { ...x, status: 'sent' as const } : x));
}

/** Throws when stored data cannot be read, so that it is never saved over. */
export async function loadInterventions(): Promise<Intervention[]> {
  const data = await AsyncStorage.getItem(INTERVENTIONS_KEY);
  if (!data) return [];
  const list = JSON.parse(data);
  if (!Array.isArray(list)) throw new Error('Stored interventions are not a list');
  return withoutArchive(list as Intervention[]);
}

export async function saveInterventions(interventions: Intervention[]): Promise<void> {
  try {
    await AsyncStorage.setItem(INTERVENTIONS_KEY, JSON.stringify(interventions));
  } catch (e) {
    console.error('Failed to save interventions', e);
    Alert.alert('تعذر حفظ البيانات', 'أنشئ نسخة احتياطية الآن من الإعدادات.');
  }
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    if (data) {
      const parsed = JSON.parse(data) as AppSettings;
      return { ...defaultSettings, ...parsed };
    }
  } catch {
    // fall through
  }
  return defaultSettings;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export async function createBackup(interventions: Intervention[], settings: AppSettings): Promise<string> {
  const backup: BackupData = {
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    interventions,
    settings,
  };
  return JSON.stringify(backup, null, 2);
}

export function validateBackup(jsonString: string): BackupData | null {
  try {
    const data = JSON.parse(jsonString.replace(/^\uFEFF/, '')) as BackupData;
    if (!data || typeof data !== 'object') return null;
    if (!Array.isArray(data.interventions)) return null;
    if (data.interventions.some((x) => !x || !x.id || !Array.isArray(x.victims))) return null;
    data.interventions = withoutArchive(data.interventions);
    if (!data.settings || typeof data.settings !== 'object') return null;
    return data;
  } catch {
    return null;
  }
}
