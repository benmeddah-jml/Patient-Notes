import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/src/context/AppContext';
import { useTheme } from '@/src/theme';
import { TextField } from '@/src/components/TextField';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { ComboInput } from '@/src/components/ComboInput';
import { TimeField } from '@/src/components/TimeField';
import { AgeField } from '@/src/components/AgeField';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { getEffectiveDestination, generateId } from '@/src/utils/helpers';
import { PlusCircle, Trash2, Users, Save, ArrowRight, UserPlus } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { Victim, Intervention } from '@/src/types';

export default function EditInterventionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { interventions, updateIntervention, addVictim, updateVictim, deleteVictim, updateSharedDestination, settings } = useApp();
  const theme = useTheme(settings.theme);

  const intervention = useMemo(() => interventions.find(i => i.id === id), [interventions, id]);

  const [location, setLocation] = useState(intervention?.location || '');
  const [building, buildingType, setBuilding] = useState(intervention?.building || '');
  const [buildingType, setBuildingType] = useState<'building' | 'shatr'>(intervention?.buildingType ?? 'building');
  const [doorNumber, setDoorNumber] = useState(intervention?.doorNumber || '');
  const [sharedDestination, setSharedDestination] = useState(intervention?.sharedDestination || '');
  const [generalNotes, setGeneralNotes] = useState(intervention?.generalNotes || '');
  const [exitTime, setExitTime] = useState<string | null>(intervention?.exitTime || null);
  const [entryTime, setEntryTime] = useState<string | null>(intervention?.entryTime || null);
  const [dispatchTime, setDispatchTime] = useState<string | null>(intervention?.dispatchTime || null);
  const [editingVictimId, setEditingVictimId] = useState<string | null>(null);
  const [confirmRemoveVictim, setConfirmRemoveVictim] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!intervention) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowRight size={24} color={theme.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFound}>
          <Text style={{ color: theme.text, fontFamily: 'Cairo-Regular' }}>التدخل غير موجود</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleSharedDestChange = (val: string) => {
    setSharedDestination(val);
    updateSharedDestination(intervention.id, val);
  };

  const handleAddVictim = () => {
    addVictim(intervention.id);
  };

  const handleSave = () => {
    updateIntervention(intervention.id, {
      location, building, doorNumber, sharedDestination, generalNotes, exitTime, entryTime, dispatchTime,
    });
    setSaved(true);
    setTimeout(() => router.back(), 800);
  };

  const editingVictim = intervention.victims.find(v => v.id === editingVictimId);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: theme.headerBg, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowRight size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>تعديل التدخل</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Victims section - first */}
        <View style={styles.victimsSection}>
          <View style={styles.victimsHeader}>
            <View style={styles.victimsTitleRow}>
              <Users size={20} color={theme.primary} />
              <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: 'Cairo-Bold' }]}>الضحايا ({intervention.victims.length})</Text>
            </View>
            <Button title="إضافة ضحية" onPress={handleAddVictim} theme={theme} variant="outline" size="small" icon={<UserPlus size={16} color={theme.primary} />} />
          </View>

          {intervention.victims.length === 0 ? (
            <View style={styles.emptyVictims}>
              <Users size={36} color={theme.textMuted} />
              <Text style={[styles.emptyVictimsText, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>لا يوجد ضحايا بعد</Text>
            </View>
          ) : (
            intervention.victims.map((v) => (
              <Card key={v.id} theme={theme} style={{ marginBottom: 10 }}>
                <View style={styles.victimCardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.victimName, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>{v.fullName || 'بدون اسم'}</Text>
                    {v.age && <Text style={[styles.victimDetail, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>العمر: {v.age} سنة</Text>}
                    {v.condition && <Text style={[styles.victimDetail, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>الحالة: {v.condition}</Text>}
                    <Text style={[styles.victimDest, { color: theme.textMuted, fontFamily: 'Cairo-Regular', fontSize: 13 }]}>
                      الوجهة: {getEffectiveDestination(v, intervention) || 'غير محدد'}{v.useSharedDestination ? ' (مشترك)' : ' (خاص)'}
                    </Text>
                  </View>
                  <View style={styles.victimActions}>
                    <TouchableOpacity onPress={() => setEditingVictimId(v.id)}>
                      <Text style={[styles.editText, { color: theme.primary, fontFamily: 'Cairo-SemiBold' }]}>تعديل</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setConfirmRemoveVictim(v.id)}>
                      <Trash2 size={18} color={theme.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            ))
          )}
        </View>

        {/* Intervention data */}
        <Card theme={theme} style={{ marginBottom: 16 }}>
          <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: 'Cairo-Bold' }]}>بيانات التدخل</Text>
          <ComboInput label="مكان التدخل" value={location} onChangeText={setLocation} suggestions={settings.locationOptions} theme={theme} placeholder="اختر أو اكتب العنوان" optional />

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
            {([['building', 'العمارة'], ['shatr', 'شطر']] as const).map(([key, name]) => (
              <TouchableOpacity
                key={key}
                onPress={() => setBuildingType(key)}
                style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, borderColor: buildingType === key ? theme.primary : theme.border, backgroundColor: buildingType === key ? theme.primaryLight : 'transparent' }}
              >
                <Text style={{ color: buildingType === key ? theme.primary : theme.textSecondary, fontFamily: 'Cairo-SemiBold' }}>{name}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.dualRow}>
            <View style={styles.dualField}>
              <TextField label={buildingType === 'shatr' ? 'شطر' : 'العمارة'} value={building} onChangeText={setBuilding} theme={theme} placeholder="مث: 05" optional />
            </View>
            <View style={styles.dualField}>
              <TextField label="رقم الباب" value={doorNumber} onChangeText={setDoorNumber} theme={theme} placeholder="مث: 12" optional />
            </View>
          </View>

          <ComboInput label="الوجهة" value={sharedDestination} onChangeText={handleSharedDestChange} suggestions={settings.destinationOptions} theme={theme} placeholder="اختر أو اكتب الوجهة" optional />
          <TextField label="ملاحظات عامة" value={generalNotes} onChangeText={setGeneralNotes} theme={theme} placeholder="ملاحظات..." multiline numberOfLines={3} optional />
        </Card>

        {/* Times */}
        <Card theme={theme} style={{ marginBottom: 16 }}>
          <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: 'Cairo-Bold' }]}>الأوقات</Text>
          <TimeField label="وقت الخروج" value={exitTime} onValueChange={setExitTime} theme={theme} optional />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <TimeField label="وقت التوجيه" value={dispatchTime} onValueChange={setDispatchTime} theme={theme} optional />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <TimeField label="وقت الدخول" value={entryTime} onValueChange={setEntryTime} theme={theme} optional />
        </Card>

        <Button title={saved ? 'تم الحفظ' : 'حفظ التغييرات'} onPress={handleSave} theme={theme} variant="primary" size="large" fullWidth icon={<Save size={20} color="#FFF" />} disabled={saved} />
      </ScrollView>

      {editingVictim && (
        <VictimEditSheet
          victim={editingVictim}
          theme={theme}
          settings={settings}
          sharedDestination={sharedDestination}
          onUpdate={(updates) => updateVictim(intervention.id, editingVictim.id, updates)}
          onClose={() => setEditingVictimId(null)}
        />
      )}

      <ConfirmDialog
        visible={confirmRemoveVictim !== null}
        title="حذف الضحية"
        message="هل أنت متأكد من حذف هذه الضحية؟ لا يمكن التراجع."
        confirmText="حذف"
        danger
        onConfirm={() => { if (confirmRemoveVictim) { deleteVictim(intervention.id, confirmRemoveVictim); setConfirmRemoveVictim(null); } }}
        onCancel={() => setConfirmRemoveVictim(null)}
        theme={theme}
      />
    </SafeAreaView>
  );
}

function VictimEditSheet({ victim, theme, settings, sharedDestination, onUpdate, onClose }: {
  victim: Victim; theme: any; settings: any; sharedDestination: string;
  onUpdate: (updates: Partial<Victim>) => void; onClose: () => void;
}) {
  const [fullName, setFullName] = useState(victim.fullName);
  const [age, setAge] = useState(victim.age);
  const [condition, setCondition] = useState(victim.condition);
  const [destination, setDestination] = useState(victim.destination);
  const [notes, setNotes] = useState(victim.notes);
  const [useShared, setUseShared] = useState(victim.useSharedDestination);

  const handleSave = () => {
    onUpdate({
      fullName: fullName.trim(),
      age: age.trim(),
      condition: condition.trim(),
      destination: useShared ? '' : destination.trim(),
      notes: notes.trim(),
      useSharedDestination: useShared,
    });
    onClose();
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1} />
      <View style={[styles.modalSheet, { backgroundColor: theme.surface }]}>
        <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>بيانات الضحية</Text>
          <TouchableOpacity onPress={onClose}><Text style={{ color: theme.textMuted, fontSize: 24 }}>✕</Text></TouchableOpacity>
        </View>
        <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 20 }}>
          <TextField label="الاسم واللقب" value={fullName} onChangeText={setFullName} theme={theme} placeholder="الاسم الكامل" optional />
          <AgeField value={age} onChange={setAge} theme={theme} optional />
          <ComboInput label="الحالة" value={condition} onChangeText={setCondition} suggestions={settings.statusOptions} theme={theme} placeholder="اختر أو اكتب الحالة" optional />
          <View style={styles.destinationSection}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>الوجهة</Text>
            <TouchableOpacity onPress={() => setUseShared(!useShared)} style={[styles.toggleRow, { borderColor: theme.border, backgroundColor: theme.inputBg }]}>
              <View style={[styles.checkbox, { borderColor: useShared ? theme.primary : theme.border, backgroundColor: useShared ? theme.primary : 'transparent' }]}>
                {useShared && <Text style={{ color: '#FFF', fontSize: 12 }}>✓</Text>}
              </View>
              <Text style={[styles.toggleText, { color: theme.text, fontFamily: 'Cairo-Regular' }]}>استخدام الوجهة{sharedDestination ? ` (${sharedDestination})` : ''}</Text>
            </TouchableOpacity>
            {!useShared && (
              <ComboInput value={destination} onChangeText={setDestination} suggestions={settings.destinationOptions} theme={theme} placeholder="اختر أو اكتب وجهة خاصة" optional />
            )}
          </View>
          <TextField label="ملاحظات إضافية" value={notes} onChangeText={setNotes} theme={theme} placeholder="ملاحظات..." multiline numberOfLines={3} optional />
          <View style={{ marginTop: 16 }}>
            <Button title="حفظ" onPress={handleSave} theme={theme} variant="primary" fullWidth icon={<Save size={18} color="#FFF" />} />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 20 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 100 },
  sectionLabel: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  dualRow: { flexDirection: 'row', gap: 12, direction: 'rtl' },
  dualField: { flex: 1 },
  divider: { height: 1, marginVertical: 12 },
  victimsSection: { marginBottom: 16 },
  victimsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  victimsTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  emptyVictims: { alignItems: 'center', paddingVertical: 32 },
  emptyVictimsText: { fontSize: 15, marginTop: 8 },
  victimCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  victimName: { fontSize: 16, fontWeight: '700' },
  victimDetail: { fontSize: 14, marginTop: 4 },
  victimDest: { marginTop: 2 },
  victimActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  editText: { fontSize: 14 },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: { position: 'absolute', bottom: 0, left: 0, right: 0, maxHeight: '85%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20 },
  modalScroll: { maxHeight: 500 },
  destinationSection: { marginTop: 8 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 10 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  toggleText: { fontSize: 14, flex: 1 },
});
