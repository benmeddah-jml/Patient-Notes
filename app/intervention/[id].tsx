import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Share, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/src/context/AppContext';
import { useTheme, isCardColorDarkText } from '@/src/theme';
import { Card } from '@/src/components/Card';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { formatArabicDate, getEffectiveDestination, formatFullAddress, formatDuration } from '@/src/utils/helpers';
import { formatInterventionReport, formatVictimReport } from '@/src/utils/report';
import { ArrowRight, Pin, Share2, Copy, Trash2, Archive as ArchiveIcon, RotateCcw, Send, Clock, MapPin, Users, Edit2, ChevronLeft, Palette, FileText, Navigation, Calendar } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import type { Intervention, InterventionStatus } from '@/src/types';

export default function InterventionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { interventions, deleteIntervention, setInterventionStatus, togglePin, setInterventionColor, settings } = useApp();
  const theme = useTheme(settings.theme);

  const intervention = useMemo(() => interventions.find(i => i.id === id), [interventions, id]);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!intervention) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowRight size={24} color={theme.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFound}>
          <Text style={{ color: theme.text, fontFamily: 'Cairo-Regular', fontSize: 18 }}>التدخل غير موجود</Text>
        </View>
      </SafeAreaView>
    );
  }

  const shareIntervention = async () => {
    const text = formatInterventionReport(intervention);
    if (Platform.OS === 'web') {
      if (navigator.share) {
        try {
          await navigator.share({ text });
        } catch (e: any) {
          if (e && e.name === 'AbortError') return;
          await Clipboard.setStringAsync(text);
          setMessage('المشاركة غير مدعومة - تم نسخ النص');
          setTimeout(() => setMessage(null), 3000);
        }
      } else {
        await Clipboard.setStringAsync(text);
        setMessage('المشاركة غير مدعومة على هذا الجهاز - تم نسخ النص');
        setTimeout(() => setMessage(null), 3000);
      }
    } else {
      try { await Share.share({ message: text }); } catch {}
    }
  };

  const copyIntervention = async () => {
    await Clipboard.setStringAsync(formatInterventionReport(intervention));
    setMessage('تم نسخ النص إلى الحافظة');
    setTimeout(() => setMessage(null), 2000);
  };

  const shareVictim = async (victimId: string) => {
    const victim = intervention.victims.find(v => v.id === victimId);
    if (!victim) return;
    const text = formatVictimReport(victim, intervention);
    if (Platform.OS === 'web') {
      if (navigator.share) {
        try {
          await navigator.share({ text });
        } catch (e: any) {
          if (e && e.name === 'AbortError') return;
          await Clipboard.setStringAsync(text);
          setMessage('المشاركة غير مدعومة - تم نسخ النص');
          setTimeout(() => setMessage(null), 3000);
        }
      } else {
        await Clipboard.setStringAsync(text);
        setMessage('المشاركة غير مدعومة - تم نسخ النص');
        setTimeout(() => setMessage(null), 3000);
      }
    } else {
      try { await Share.share({ message: text }); } catch {}
    }
  };

  const copyVictim = async (victimId: string) => {
    const victim = intervention.victims.find(v => v.id === victimId);
    if (!victim) return;
    await Clipboard.setStringAsync(formatVictimReport(victim, intervention));
    setMessage('تم نسخ بيانات الضحية');
    setTimeout(() => setMessage(null), 2000);
  };

  const statusLabel = (s: InterventionStatus) => s === 'active' ? 'نشط' : s === 'sent' ? 'تم الإرسال' : s === 'archived' ? 'مؤرشف' : s;
  const statusColor = (s: InterventionStatus) => s === 'active' ? theme.success : s === 'sent' ? theme.primary : s === 'archived' ? theme.textMuted : theme.text;

  const hasSharedInfo = intervention.location || intervention.building || intervention.doorNumber || intervention.sharedDestination || intervention.exitTime || intervention.entryTime || intervention.dispatchTime || intervention.generalNotes;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: theme.headerBg, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowRight size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>تفاصيل التدخل</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => togglePin(intervention.id)} style={styles.iconButton}>
            <Pin size={22} color={intervention.pinned ? theme.primary : theme.textMuted} fill={intervention.pinned ? theme.primary : 'none'} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowColorPicker(!showColorPicker)} style={styles.iconButton}>
            <Palette size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      {showColorPicker && (
        <View style={[styles.colorPicker, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {theme.cardColors.map((color) => (
              <TouchableOpacity
                key={color}
                onPress={() => { setInterventionColor(intervention.id, color); setShowColorPicker(false); }}
                style={[styles.colorDot, { backgroundColor: color, borderColor: intervention.color === color ? theme.primary : theme.border, borderWidth: 2 }]}
              />
            ))}
          </ScrollView>
        </View>
      )}

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Date + status row */}
        <View style={styles.metaRow}>
          <View style={styles.metaLeft}>
            <Calendar size={16} color={theme.textMuted} />
            <Text style={[styles.metaDate, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>
              {formatArabicDate(intervention.date)}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor(intervention.status) + '20', borderColor: statusColor(intervention.status) }]}>
            <Text style={[styles.statusText, { color: statusColor(intervention.status), fontFamily: 'Cairo-SemiBold' }]}>{statusLabel(intervention.status)}</Text>
          </View>
        </View>

        {/* Action buttons - prominently placed */}
        <View style={styles.mainActions}>
          <TouchableOpacity onPress={shareIntervention} style={[styles.mainActionBtn, { backgroundColor: theme.primary }]}>
            <Share2 size={20} color="#FFFFFF" />
            <Text style={styles.mainActionText}>مشاركة</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={copyIntervention} style={[styles.mainActionBtn, { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1.5 }]}>
            <Copy size={20} color={theme.primary} />
            <Text style={[styles.mainActionText, { color: theme.primary }]}>نسخ</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push(`/edit/${intervention.id}`)} style={[styles.mainActionBtn, { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1.5 }]}>
            <Edit2 size={20} color={theme.secondary} />
            <Text style={[styles.mainActionText, { color: theme.secondary }]}>تعديل</Text>
          </TouchableOpacity>
        </View>

        {/* Shared intervention info */}
        {hasSharedInfo ? (
          (() => {
            const cardBg = intervention.color !== '#FFFFFF' ? intervention.color : theme.surface;
            const useDarkText = isCardColorDarkText(theme, cardBg);
            const tc = useDarkText ? theme.textOnCardLight : theme.text;
            const tcSec = useDarkText ? theme.textSecondaryOnCardLight : theme.textSecondary;
            const tcMuted = useDarkText ? theme.textMutedOnCardLight : theme.textMuted;
            return (
              <Card theme={theme} color={intervention.color} elevation style={{ marginBottom: 14 }}>
                <View style={styles.cardHeader}>
                  <FileText size={20} color={useDarkText ? theme.primary : theme.primary} />
                  <Text style={[styles.cardTitle, { color: tc, fontFamily: 'Cairo-Bold' }]}>معلومات التدخل</Text>
                </View>

                <View style={styles.infoGrid}>
                  {formatFullAddress(intervention) && (
                    <DetailRow icon={<MapPin size={18} color={tcMuted} />} label="العنوان" value={formatFullAddress(intervention)} textColor={tc} mutedColor={tcMuted} />
                  )}
                  {intervention.sharedDestination && (
                    <DetailRow icon={<Navigation size={18} color={tcMuted} />} label="الوجهة المشتركة" value={intervention.sharedDestination} textColor={tc} mutedColor={tcMuted} />
                  )}
                  {intervention.exitTime && (
                    <DetailRow icon={<Clock size={18} color={tcMuted} />} label="وقت الخروج" value={intervention.exitTime} textColor={tc} mutedColor={tcMuted} />
                  )}
                  {intervention.entryTime && (
                    <DetailRow icon={<Clock size={18} color={tcMuted} />} label="وقت الدخول" value={intervention.entryTime} textColor={tc} mutedColor={tcMuted} />
                  )}
                  {intervention.dispatchTime && (
                    <DetailRow icon={<Clock size={18} color={tcMuted} />} label="وقت التوجيه" value={intervention.dispatchTime} textColor={tc} mutedColor={tcMuted} />
                  )}
                  {formatDuration(intervention.exitTime, intervention.entryTime) && (
                    <DetailRow icon={<Clock size={18} color={tcMuted} />} label="مدة التدخل" value={formatDuration(intervention.exitTime, intervention.entryTime) || ''} textColor={tc} mutedColor={tcMuted} />
                  )}
                </View>

                {intervention.generalNotes && (
                  <View style={[styles.notesBox, { backgroundColor: useDarkText ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.08)', borderColor: useDarkText ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.12)' }]}>
                    <Text style={[styles.notesLabel, { color: tcSec, fontFamily: 'Cairo-SemiBold' }]}>ملاحظات عامة</Text>
                    <Text style={[styles.notesText, { color: tc, fontFamily: 'Cairo-Regular' }]}>{intervention.generalNotes}</Text>
                  </View>
                )}
              </Card>
            );
          })()
        ) : null}

        {/* Victims section - clearly separated */}
        {intervention.victims.length > 0 && (
          <View style={styles.victimsSection}>
            <View style={styles.victimsHeader}>
              <Users size={22} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>الضحايا ({intervention.victims.length})</Text>
            </View>
            {intervention.victims.map((v, idx) => {
              const dest = getEffectiveDestination(v, intervention);
              const hasOwnDest = !v.useSharedDestination && v.destination;
              return (
                <Card key={v.id} theme={theme} elevation style={{ marginBottom: 10 }}>
                  <View style={styles.victimTop}>
                    <View style={[styles.victimIndex, { backgroundColor: theme.primary }]}>
                      <Text style={styles.victimIndexText}>{idx + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.victimName, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>{v.fullName || 'بدون اسم'}</Text>
                      <View style={styles.victimDetailsRow}>
                        {v.age ? (
                          <View style={[styles.detailChip, { backgroundColor: theme.surfaceVariant }]}>
                            <Text style={[styles.detailChipText, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>{v.age} سنة</Text>
                          </View>
                        ) : null}
                        {v.condition ? (
                          <View style={[styles.detailChip, { backgroundColor: theme.surfaceVariant }]}>
                            <Text style={[styles.detailChipText, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>{v.condition}</Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  <View style={[styles.victimDestRow, { backgroundColor: theme.surfaceVariant }]}>
                    <Navigation size={14} color={hasOwnDest ? theme.secondary : theme.textMuted} />
                    <Text style={[styles.victimDestText, { color: theme.text, fontFamily: 'Cairo-Regular' }]}>
                      {dest || 'غير محدد'}
                    </Text>
                    {hasOwnDest && <View style={[styles.ownDestTag, { backgroundColor: theme.secondary + '30' }]}><Text style={[styles.ownDestText, { color: theme.secondary }]}>خاصة</Text></View>}
                    {v.useSharedDestination && dest && <View style={[styles.sharedDestTag, { backgroundColor: theme.primary + '20' }]}><Text style={[styles.sharedDestText, { color: theme.primary }]}>مشترك</Text></View>}
                  </View>

                  {v.notes && <Text style={[styles.victimNotes, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>ملاحظات: {v.notes}</Text>}

                  <View style={[styles.victimActions, { borderTopColor: theme.border }]}>
                    <TouchableOpacity onPress={() => shareVictim(v.id)} style={styles.victimActionBtn}>
                      <Share2 size={16} color={theme.primary} />
                      <Text style={[styles.actionText, { color: theme.primary, fontFamily: 'Cairo-Regular' }]}>مشاركة</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => copyVictim(v.id)} style={styles.victimActionBtn}>
                      <Copy size={16} color={theme.secondary} />
                      <Text style={[styles.actionText, { color: theme.secondary, fontFamily: 'Cairo-Regular' }]}>نسخ</Text>
                    </TouchableOpacity>
                  </View>
                </Card>
              );
            })}
          </View>
        )}

        {/* Status control */}
        <Card theme={theme} style={{ marginBottom: 14, marginTop: 14 }}>
          <Text style={[styles.cardTitle, { color: theme.text, fontFamily: 'Cairo-Bold', marginBottom: 12 }]}>إدارة الحالة</Text>
          <View style={styles.statusButtons}>
            <StatusBtn label="نشط" active={intervention.status === 'active'} onPress={() => setInterventionStatus(intervention.id, 'active')} theme={theme} color={theme.success} />
            <StatusBtn label="تم الإرسال" active={intervention.status === 'sent'} onPress={() => setInterventionStatus(intervention.id, 'sent')} theme={theme} color={theme.primary} />
            <StatusBtn label="مؤرشف" active={intervention.status === 'archived'} onPress={() => setConfirmArchive(true)} theme={theme} color={theme.textMuted} />
          </View>
          {intervention.status === 'archived' && (
            <TouchableOpacity onPress={() => setInterventionStatus(intervention.id, 'active')} style={[styles.restoreBtn, { borderColor: theme.primary }]}>
              <RotateCcw size={16} color={theme.primary} />
              <Text style={[styles.restoreText, { color: theme.primary, fontFamily: 'Cairo-SemiBold' }]}>استعادة من الأرشيف</Text>
            </TouchableOpacity>
          )}
        </Card>

        <TouchableOpacity onPress={() => setConfirmDelete(true)} style={[styles.deleteBtn, { borderColor: theme.error }]}>
          <Trash2 size={18} color={theme.error} />
          <Text style={[styles.deleteText, { color: theme.error, fontFamily: 'Cairo-SemiBold' }]}>حذف التدخل نهائيًا</Text>
        </TouchableOpacity>
      </ScrollView>

      {message && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{message}</Text>
        </View>
      )}

      <ConfirmDialog
        visible={confirmDelete}
        title="حذف التدخل"
        message="سيتم حذف التدخل وجميع بيانات الضحايا نهائيًا. لا يمكن التراجع."
        confirmText="حذف نهائي"
        danger
        onConfirm={() => { deleteIntervention(intervention.id); router.replace('/'); }}
        onCancel={() => setConfirmDelete(false)}
        theme={theme}
      />
      <ConfirmDialog
        visible={confirmArchive}
        title="أرشفة التدخل"
        message="سيتم نقل التدخل إلى الأرشيف مع الاحتفاظ بجميع البيانات."
        confirmText="أرشفة"
        onConfirm={() => { setInterventionStatus(intervention.id, 'archived'); setConfirmArchive(false); }}
        onCancel={() => setConfirmArchive(false)}
        theme={theme}
      />
    </SafeAreaView>
  );
}

function DetailRow({ icon, label, value, textColor, mutedColor }: { icon: React.ReactNode; label: string; value: string; textColor: string; mutedColor: string }) {
  return (
    <View style={styles.detailRow}>
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={[styles.detailLabel, { color: mutedColor, fontFamily: 'Cairo-Regular' }]}>{label}</Text>
        <Text style={[styles.detailValue, { color: textColor, fontFamily: 'Cairo-SemiBold' }]}>{value}</Text>
      </View>
    </View>
  );
}

function StatusBtn({ label, active, onPress, theme, color }: { label: string; active: boolean; onPress: () => void; theme: any; color: string }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.statusBtn, { backgroundColor: active ? color + '20' : theme.inputBg, borderColor: active ? color : theme.border, borderWidth: 1.5 }]}
    >
      <Text style={{ color: active ? color : theme.textSecondary, fontFamily: 'Cairo-SemiBold', fontSize: 13 }}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 20 },
  headerActions: { flexDirection: 'row', gap: 4 },
  iconButton: { padding: 8, borderRadius: 10 },
  colorPicker: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: 'transparent' },
  colorDot: { width: 36, height: 36, borderRadius: 18, marginRight: 10 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 80 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  metaLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaDate: { fontSize: 14 },
  statusBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, borderWidth: 1.5 },
  statusText: { fontSize: 13 },
  mainActions: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  mainActionBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 14, gap: 6 },
  mainActionText: { fontSize: 14, fontFamily: 'Cairo-SemiBold', color: '#FFFFFF' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  cardTitle: { fontSize: 17 },
  infoGrid: { gap: 14 },
  detailRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  detailLabel: { fontSize: 12 },
  detailValue: { fontSize: 15, marginTop: 2 },
  notesBox: { marginTop: 14, padding: 14, borderRadius: 12, borderWidth: 1 },
  notesLabel: { fontSize: 13, marginBottom: 6 },
  notesText: { fontSize: 14, lineHeight: 22 },
  victimsSection: { marginBottom: 16 },
  victimsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionTitle: { fontSize: 18 },
  victimTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  victimIndex: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  victimIndexText: { color: '#FFFFFF', fontSize: 14, fontFamily: 'Cairo-Bold' },
  victimName: { fontSize: 16, fontWeight: '700' },
  victimDetailsRow: { flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  detailChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  detailChipText: { fontSize: 13 },
  victimDestRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  victimDestText: { flex: 1, fontSize: 13 },
  ownDestTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  ownDestText: { fontSize: 11, fontFamily: 'Cairo-SemiBold' },
  sharedDestTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  sharedDestText: { fontSize: 11, fontFamily: 'Cairo-SemiBold' },
  victimNotes: { fontSize: 13, marginTop: 8 },
  victimActions: { flexDirection: 'row', gap: 20, marginTop: 12, paddingTop: 12, borderTopWidth: 0.5 },
  victimActionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { fontSize: 14 },
  statusButtons: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  statusBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  restoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1.5, alignSelf: 'flex-start' },
  restoreText: { fontSize: 14 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 28, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5 },
  deleteText: { fontSize: 15 },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  toast: { position: 'absolute', bottom: 30, left: 40, right: 40, backgroundColor: '#1A1A2E', padding: 14, borderRadius: 12, alignItems: 'center' },
  toastText: { color: '#FFF', fontFamily: 'Cairo-Regular', fontSize: 14 },
});
