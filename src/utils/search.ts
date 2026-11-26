import type { Intervention, Victim } from '@/src/types';
import { normalizeText, getEffectiveDestination, isSameMonth, getTodayISO } from '@/src/utils/helpers';

export interface SearchResult {
  intervention: Intervention;
  victim?: Victim;
  matchedField: string;
}

export function searchInterventions(
  interventions: Intervention[],
  query: string,
  filters: SearchFilters
): SearchResult[] {
  const q = normalizeText(query);
  const results: SearchResult[] = [];

  for (const inv of interventions) {
    if (!matchesFilters(inv, filters)) continue;

    if (!q) {
      results.push({ intervention: inv, matchedField: '' });
      continue;
    }

    const invFields = [
      inv.date, inv.time, inv.location, inv.building, inv.doorNumber,
      inv.sharedDestination, inv.generalNotes,
      inv.exitTime || '', inv.entryTime || '', inv.dispatchTime || '',
    ];

    let matched = false;
    for (const field of invFields) {
      if (normalizeText(field).includes(q)) {
        results.push({ intervention: inv, matchedField: 'التدخل' });
        matched = true;
        break;
      }
    }

    if (!matched) {
      for (const v of inv.victims) {
        const vFields = [
          v.fullName, v.age, v.condition,
          getEffectiveDestination(v, inv), v.notes,
        ];
        for (const field of vFields) {
          if (normalizeText(field).includes(q)) {
            results.push({ intervention: inv, victim: v, matchedField: v.fullName || 'ضحية' });
            matched = true;
            break;
          }
        }
        if (matched) break;
      }
    }
  }

  return results;
}

export interface SearchFilters {
  status: 'all' | 'active' | 'archived' | 'sent';
  date?: string;
  condition?: string;
  destination?: string;
}

function matchesFilters(inv: Intervention, filters: SearchFilters): boolean {
  if (filters.status === 'active' && inv.status !== 'active') return false;
  if (filters.status === 'archived' && inv.status !== 'archived') return false;
  if (filters.status === 'sent' && inv.status !== 'sent') return false;
  if (filters.date && inv.date !== filters.date) return false;
  if (filters.condition) {
    const hasCondition = inv.victims.some(v => normalizeText(v.condition) === normalizeText(filters.condition!));
    if (!hasCondition) return false;
  }
  if (filters.destination) {
    const hasDest = normalizeText(inv.sharedDestination) === normalizeText(filters.destination!) ||
      inv.victims.some(v => normalizeText(getEffectiveDestination(v, inv)) === normalizeText(filters.destination!));
    if (!hasDest) return false;
  }
  return true;
}

export interface Stats {
  totalInterventions: number;
  totalVictims: number;
  todayCount: number;
  monthCount: number;
  activeCount: number;
  archivedCount: number;
  sentCount: number;
}

export function calculateStats(interventions: Intervention[]): Stats {
  const today = getTodayISO();
  let totalVictims = 0;
  let todayCount = 0;
  let monthCount = 0;
  let activeCount = 0;
  let archivedCount = 0;
  let sentCount = 0;

  for (const inv of interventions) {
    totalVictims += inv.victims.length;
    if (inv.date === today) todayCount++;
    if (isSameMonth(inv.date)) monthCount++;
    if (inv.status === 'active') activeCount++;
    else if (inv.status === 'archived') archivedCount++;
    else if (inv.status === 'sent') sentCount++;
  }

  return {
    totalInterventions: interventions.length,
    totalVictims,
    todayCount,
    monthCount,
    activeCount,
    archivedCount,
    sentCount,
  };
}

export function findSimilarNames(interventions: Intervention[]): Map<string, Intervention[]> {
  const nameMap = new Map<string, Intervention[]>();
  for (const inv of interventions) {
    for (const v of inv.victims) {
      const name = normalizeText(v.fullName);
      if (!name) continue;
      if (!nameMap.has(name)) nameMap.set(name, []);
      nameMap.get(name)!.push(inv);
    }
  }
  const duplicates = new Map<string, Intervention[]>();
  for (const [name, invs] of nameMap) {
    if (invs.length > 1) duplicates.set(name, invs);
  }
  return duplicates;
}
