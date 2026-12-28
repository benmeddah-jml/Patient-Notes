import { Alert } from 'react-native';
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { Intervention, AppSettings, Victim } from '@/src/types';
import { loadInterventions, saveInterventions, loadSettings, saveSettings } from '@/src/utils/storage';
import { generateId } from '@/src/utils/helpers';

interface AppContextValue {
  interventions: Intervention[];
  settings: AppSettings;
  loaded: boolean;
  addIntervention: (inv: Omit<Intervention, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateIntervention: (id: string, updates: Partial<Intervention>) => void;
  deleteIntervention: (id: string) => void;
  setInterventionStatus: (id: string, status: Intervention['status']) => void;
  togglePin: (id: string) => void;
  setInterventionColor: (id: string, color: string) => void;
  addVictim: (interventionId: string, victim?: Partial<Victim>) => string;
  updateVictim: (interventionId: string, victimId: string, updates: Partial<Victim>) => void;
  deleteVictim: (interventionId: string, victimId: string) => void;
  updateSharedDestination: (interventionId: string, destination: string) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  replaceAllData: (interventions: Intervention[], settings: AppSettings) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'system',
    cardLayout: 'cards',
    statusOptions: ['سليم', 'مصاب', 'حرج', 'متوفى'],
    destinationOptions: ['المستشفى المركزي', 'مستشفى ابن سينا', 'مستشفى النصر', 'تحت العلاج', 'تمت المعالجة'],
    locationOptions: ['حي 11 ديسمبر', 'حي 20 أوت', 'حي 5 جويلية', 'وسط المدينة', 'المدخل الشرقي', 'المدخل الغربي'],
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [invs, sett] = await Promise.all([loadInterventions(), loadSettings()]);
        setInterventions(invs);
        setSettings(sett);
        setLoaded(true);
      } catch (e) {
        console.error('Failed to load data', e);
        Alert.alert('تعذرت قراءة البيانات', 'لم يُحذف شيء. أغلق التطبيق وأعد فتحه، ولا تضف تدخلات الآن.');
      }
    })();
  }, []);

  useEffect(() => {
    if (loaded) saveInterventions(interventions);
  }, [interventions, loaded]);

  useEffect(() => {
    if (loaded) saveSettings(settings);
  }, [settings, loaded]);

  const addIntervention = useCallback((inv: Omit<Intervention, 'id' | 'createdAt' | 'updatedAt'>): string => {
    const id = generateId();
    const now = Date.now();
    const newInv: Intervention = { ...inv, id, createdAt: now, updatedAt: now };
    setInterventions(prev => [newInv, ...prev]);
    return id;
  }, []);

  const updateIntervention = useCallback((id: string, updates: Partial<Intervention>) => {
    setInterventions(prev => prev.map(inv =>
      inv.id === id ? { ...inv, ...updates, updatedAt: Date.now() } : inv
    ));
  }, []);

  const deleteIntervention = useCallback((id: string) => {
    setInterventions(prev => prev.filter(inv => inv.id !== id));
  }, []);

  const setInterventionStatus = useCallback((id: string, status: Intervention['status']) => {
    setInterventions(prev => prev.map(inv =>
      inv.id === id ? { ...inv, status, updatedAt: Date.now() } : inv
    ));
  }, []);

  const togglePin = useCallback((id: string) => {
    setInterventions(prev => prev.map(inv =>
      inv.id === id ? { ...inv, pinned: !inv.pinned, updatedAt: Date.now() } : inv
    ));
  }, []);

  const setInterventionColor = useCallback((id: string, color: string) => {
    setInterventions(prev => prev.map(inv =>
      inv.id === id ? { ...inv, color, updatedAt: Date.now() } : inv
    ));
  }, []);

  const addVictim = useCallback((interventionId: string, victim?: Partial<Victim>): string => {
    const vid = generateId();
    const newVictim: Victim = {
      id: vid,
      fullName: victim?.fullName || '',
      age: victim?.age || '',
      condition: victim?.condition || '',
      destination: victim?.destination || '',
      notes: victim?.notes || '',
      useSharedDestination: victim?.useSharedDestination ?? true,
    };
    setInterventions(prev => prev.map(inv =>
      inv.id === interventionId
        ? { ...inv, victims: [...inv.victims, newVictim], updatedAt: Date.now() }
        : inv
    ));
    return vid;
  }, []);

  const updateVictim = useCallback((interventionId: string, victimId: string, updates: Partial<Victim>) => {
    setInterventions(prev => prev.map(inv => {
      if (inv.id !== interventionId) return inv;
      return {
        ...inv,
        victims: inv.victims.map(v =>
          v.id === victimId ? { ...v, ...updates } : v
        ),
        updatedAt: Date.now(),
      };
    }));
  }, []);

  const deleteVictim = useCallback((interventionId: string, victimId: string) => {
    setInterventions(prev => prev.map(inv => {
      if (inv.id !== interventionId) return inv;
      return {
        ...inv,
        victims: inv.victims.filter(v => v.id !== victimId),
        updatedAt: Date.now(),
      };
    }));
  }, []);

  const updateSharedDestination = useCallback((interventionId: string, destination: string) => {
    setInterventions(prev => prev.map(inv => {
      if (inv.id !== interventionId) return inv;
      return {
        ...inv,
        sharedDestination: destination,
        victims: inv.victims.map(v =>
          v.useSharedDestination ? { ...v, destination: '' } : v
        ),
        updatedAt: Date.now(),
      };
    }));
  }, []);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const replaceAllData = useCallback((newInterventions: Intervention[], newSettings: AppSettings) => {
    setInterventions(newInterventions);
    setSettings(newSettings);
  }, []);

  const value = useMemo(() => ({
    interventions, settings, loaded,
    addIntervention, updateIntervention, deleteIntervention,
    setInterventionStatus, togglePin, setInterventionColor,
    addVictim, updateVictim, deleteVictim,
    updateSharedDestination, updateSettings, replaceAllData,
  }), [interventions, settings, loaded,
    addIntervention, updateIntervention, deleteIntervention,
    setInterventionStatus, togglePin, setInterventionColor,
    addVictim, updateVictim, deleteVictim,
    updateSharedDestination, updateSettings, replaceAllData]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
