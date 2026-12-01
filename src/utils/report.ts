import type { Intervention, Victim } from '@/src/types';
import { getEffectiveDestination, formatFullAddress, formatDuration } from '@/src/utils/helpers';

export function formatInterventionReport(intervention: Intervention): string {
  const lines: string[] = [];

  const hasVictims = intervention.victims.length > 0;
  const singleVictim = hasVictims && intervention.victims.length === 1 ? intervention.victims[0] : null;
  const fullAddress = formatFullAddress(intervention);

  const pushTimes = () => {
    if (intervention.exitTime) lines.push(`وقت الخروج: ${intervention.exitTime}`);
    if (intervention.entryTime) lines.push(`وقت الدخول: ${intervention.entryTime}`);
    if (intervention.dispatchTime) lines.push(`وقت التوجيه: ${intervention.dispatchTime}`);
    const duration = formatDuration(intervention.exitTime, intervention.entryTime);
    if (duration) lines.push(`مدة التدخل: ${duration}`);
  };

  if (singleVictim) {
    if (singleVictim.fullName) lines.push(`الاسم: ${singleVictim.fullName}`);
    if (singleVictim.age) lines.push(`السن: ${singleVictim.age} سنة`);
    if (singleVictim.condition) lines.push(`الحالة: ${singleVictim.condition}`);

    if (fullAddress) lines.push(`العنوان: ${fullAddress}`);
    const dest = getEffectiveDestination(singleVictim, intervention);
    if (dest) lines.push(`الوجهة: ${dest}`);
    pushTimes();
  } else if (hasVictims) {
    intervention.victims.forEach((v, i) => {
      const parts: string[] = [];
      if (v.fullName) parts.push(v.fullName);
      if (v.age) parts.push(`العمر ${v.age} سنة`);
      if (v.condition) parts.push(`لديه ${v.condition}`);
      const dest = getEffectiveDestination(v, intervention);
      if (dest && !v.useSharedDestination && dest !== intervention.sharedDestination) {
        parts.push(`وجهته: ${dest}`);
      }
      lines.push(`الضحية ${i + 1}: ${parts.join('، ')}.`);
    });

    if (fullAddress) lines.push(`العنوان: ${fullAddress}`);
    if (intervention.sharedDestination) lines.push(`الوجهة: ${intervention.sharedDestination}`);
    pushTimes();
  } else {
    if (fullAddress) lines.push(`العنوان: ${fullAddress}`);
    if (intervention.sharedDestination) lines.push(`الوجهة: ${intervention.sharedDestination}`);
    pushTimes();
  }

  return lines.join('\n');
}

export function formatVictimReport(victim: Victim, intervention: Intervention): string {
  const lines: string[] = [];
  if (victim.fullName) lines.push(`الاسم: ${victim.fullName}`);
  if (victim.age) lines.push(`السن: ${victim.age} سنة`);
  if (victim.condition) lines.push(`الحالة: ${victim.condition}`);
  const fullAddress = formatFullAddress(intervention);
  if (fullAddress) lines.push(`العنوان: ${fullAddress}`);
  const dest = getEffectiveDestination(victim, intervention);
  if (dest) lines.push(`الوجهة: ${dest}`);
  if (intervention.exitTime) lines.push(`وقت الخروج: ${intervention.exitTime}`);
  if (intervention.entryTime) lines.push(`وقت الدخول: ${intervention.entryTime}`);
  if (intervention.dispatchTime) lines.push(`وقت التوجيه: ${intervention.dispatchTime}`);
  const duration = formatDuration(intervention.exitTime, intervention.entryTime);
  if (duration) lines.push(`مدة التدخل: ${duration}`);
  return lines.join('\n');
}

export function validateBackupFile(data: unknown): data is import('@/src/types').BackupData {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  if (!Array.isArray(obj.interventions)) return false;
  if (!obj.settings || typeof obj.settings !== 'object') return false;
  return true;
}
