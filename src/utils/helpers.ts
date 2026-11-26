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
  if (intervention.building) parts.push(`عمارة ${intervention.building}`);
  if (intervention.doorNumber) parts.push(`رقم الباب ${intervention.doorNumber}`);
  return parts.join('، ');
}
