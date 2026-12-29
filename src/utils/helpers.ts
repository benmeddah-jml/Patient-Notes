import type { Victim, Intervention } from '@/src/types';

let counter = 0;

export function generateId(): string {
  counter += 1;
  return `${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 8)}`;
}

export function formatArabicDate(isoDate: string): string {
  if (!isoDate) return '';
  try {
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('ar-DZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  try {
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('ar-DZ', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function getTodayISO(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentTime(): string {
  const d = new Date();
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${mins}`;
}

export function isSameMonth(isoDate: string): boolean {
  if (!isoDate) return false;
  const d = new Date(isoDate + 'T00:00:00');
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

export function normalizeText(text: string): string {
  return (text || '').trim().toLowerCase();
}

export function getEffectiveDestination(victim: Victim, intervention: Intervention): string {
  if (victim.useSharedDestination) {
    return intervention.sharedDestination || '';
  }
  return victim.destination || '';
}

export function formatFullAddress(intervention: Intervention): string {
  const parts: string[] = [];
  if (intervention.location) parts.push(intervention.location);
  if (intervention.building) parts.push(`${intervention.buildingType === 'shatr' ? 'شطر' : 'عمارة'} ${intervention.building}`);
  if (intervention.doorNumber) parts.push(`رقم الباب ${intervention.doorNumber}`);
  return parts.join('، ');
}

export function formatDuration(exitTime: string | null, entryTime: string | null): string | null {
  if (!exitTime || !entryTime) return null;
  const [eh, em] = exitTime.split(':').map(Number);
  const [nh, nm] = entryTime.split(':').map(Number);
  if ([eh, em, nh, nm].some(n => Number.isNaN(n))) return null;
  const start = eh * 60 + em;
  const end = nh * 60 + nm;
  let diff = end - start;
  if (diff < 0) diff += 24 * 60;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hours === 0 && mins === 0) return null;
  return `${hoursPart(hours)}${mins > 0 ? ` و${minsPart(mins)}` : ''}`;
}

function hoursPart(h: number): string {
  if (h === 1) return 'ساعة';
  if (h === 2) return 'ساعتان';
  if (h <= 10) return `${h} ساعات`;
  return `${h} ساعة`;
}

function minsPart(m: number): string {
  if (m === 1) return 'دقيقة';
  if (m === 2) return 'دقيقتان';
  if (m <= 10) return `${m} دقائق`;
  return `${m} دقيقة`;
}

export function ageFromBirthYear(birthYear: string): string {
  const year = parseInt(birthYear, 10);
  if (Number.isNaN(year) || year < 1900 || year > new Date().getFullYear()) return '';
  const age = new Date().getFullYear() - year;
  if (age < 0) return '';
  return String(age);
}
