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
import { getEffectiveDestination, generateId, getTodayISO } from '@/src/utils/helpers';
import { PlusCircle, Trash2, Users, Save, ArrowRight, UserPlus } from 'lucide-react-native';
import { router } from 'expo-router';
import type { Intervention, Victim, InterventionStatus } from '@/src/types';

export default function AddInterventionScreen() {
  const { addIntervention, settings } = useApp();
  const theme = useTheme(settings.theme);

  const [date] = useState(getTodayISO());
  const [time] = useState('');
  const [location, setLocation] = useState('');
  const [building, setBuilding] = useState('');
  const [buildingType, setBuildingType] = useState<'building' | 'shatr'>('building');
  const [doorNumber, setDoorNumber] = useState('');
  const [sharedDestination, setSharedDestination] = useState('');
  const [generalNotes, setGeneralNotes] = useState('');
  const [exitTime, setExitTime] = useState<string | null>(null);
  const [entryTime, setEntryTime] = useState<string | null>(null);
  const [dispatchTime, setDispatchTime] = useState<string | null>(null);
  const [victims, setVictims] = useState<Victim[]>([]);
  const [status, setStatus] = useState<InterventionStatus>('active');
  const [editingVictimId, setEditingVictimId] = useState<string | null>(null);
  const [confirmRemoveVictim, setConfirmRemoveVictim] = useState<string | null>(null);

  const editingVictim = useMemo(() => victims.find(v => v.id === editingVictimId), [victims, editingVictimId]);

  const addVictim = () => {
    const newVictim: Victim = {
      id: generateId(),
      fullName: '',
      age: '',
      condition: '',
      destination: '',
      notes: '',
      useSharedDestination: true,
    };
    setVictims([...victims, newVictim]);
    setEditingVictimId(newVictim.id);
  };

  const updateVictimData = (id: string, updates: Partial<Victim>) => {
    setVictims(prev => prev.map(v => v.id === id ? { ...v, ...updates } : v));
  };

  const removeVictim = (id: string) => {
    setVictims(prev => prev.filter(v => v.id !== id));
    if (editingVictimId === id) setEditingVictimId(null);
    setConfirmRemoveVictim(null);
  };

  const handleSave = () => {
    const id = addIntervention({
      date,
      time,
      location,
      building, buildingType,
      doorNumber,
      sharedDestination,
      generalNotes,
      exitTime,
      entryTime,
      dispatchTime,
      status,
      pinned: false,
      color: '#FFFFFF',
      victims,
    });
    router.replace(`/intervention/${id}`);
  };

  const renderVictimCard = (victim: Victim) => {
    const effectiveDest = getEffectiveDestination(victim, { sharedDestination } as Intervention);
    return (
      <Card key={victim.id} theme={theme} style={{ marginBottom: 10 }}>
        <View style={styles.victimCardHeader}>
          <View style={styles.victimInfo}>
            <Text style={[styles.victimName, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>
              {victim.fullName || 'ضحية بدون اسم'}
            </Text>
            {victim.age && <Text style={[styles.victimAge, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>العمر: {victim.age} سنة</Text>}
            {victim.condition && <Text style={[styles.victimCondition, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>الحالة: {victim.condition}</Text>}
            {effectiveDest && <Text style={[styles.victimDest, { color: theme.textMuted, fontFamily: 'Cairo-Regular', fontSize: 13 }]}>الوجهة: {effectiveDest}{victim.useSharedDestination ? ' (مشترك)' : ''}</Text>}
          </View>
          <View style={styles.victimActions}>
            <TouchableOpacity onPress={() => setEditingVictimId(victim.id)} style={styles.victimActionBtn}>
              <Text style={[styles.editText, { color: theme.primary, fontFamily: 'Cairo-SemiBold' }]}>تعديل</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setConfirmRemoveVictim(victim.id)}>
              <Trash2 size={18} color={theme.error} />
            </TouchableOpacity>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: theme.headerBg, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowRight size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>إضافة تدخل جديد</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Victims section - first */}
        <View style={styles.victimsSection}>
          <View style={styles.victimsHeader}>
            <View style={styles.victimsTitleRow}>
              <Users size={20} color={theme.primary} />
              <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: 'Cairo-Bold' }]}>الضحايا ({victims.length})</Text>
            </View>
            <Button
              title="إضافة ضحية"
              onPress={addVictim}
              theme={theme}
              variant="outline"
              size="small"
              icon={<UserPlus size={16} color={theme.primary} />}
            />
          </View>

          {victims.length === 0 ? (
            <View style={styles.emptyVictims}>
              <Users size={36} color={theme.textMuted} />
              <Text style={[styles.emptyVictimsText, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>لا يوجد ضحايا بعد</Text>
            </View>
          ) : (
            <View>
              {victims.map(v => renderVictimCard(v))}
            </View>
          )}
        </View>

        {/* Intervention data */}
        <Card theme={theme} style={{ marginBottom: 16 }}>
          <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: 'Cairo-Bold' }]}>بيانات التدخل</Text>

          <ComboInput
            label="مكان التدخل"
            value={location}
            onChangeText={setLocation}
            suggestions={settings.locationOptions}
            theme={theme}
            placeholder="اختر أو اكتب العنوان"
            optional
          />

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
              <TextField
                label={buildingType === 'shatr' ? 'شطر' : 'العمارة'}
                value={building}
                onChangeText={setBuilding}
                theme={theme}
                placeholder="مث: 05"
                optional
              />
            </View>
            <View style={styles.dualField}>
              <TextField
                label="رقم الباب"
                value={doorNumber}
                onChangeText={setDoorNumber}
                theme={theme}
                placeholder="مث: 12"
                optional
              />
            </View>
          </View>

          <ComboInput
            label="الوجهة"
            value={sharedDestination}
            onChangeText={setSharedDestination}
            suggestions={settings.destinationOptions}
            theme={theme}
            placeholder="اختر أو اكتب الوجهة"
            optional
          />

          <TextField
            label="ملاحظات عامة"
            value={generalNotes}
            onChangeText={setGeneralNotes}
            theme={theme}
            placeholder="ملاحظات..."
            multiline
            numberOfLines={3}
            optional
          />
        </Card>

        {/* Times */}
        <Card theme={theme} style={{ marginBottom: 16 }}>
          <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: 'Cairo-Bold' }]}>الأوقات</Text>

          <TimeField
            label="وقت الخروج"
            value={exitTime}
            onValueChange={setExitTime}
            theme={theme}
            optional
          />

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <TimeField
            label="وقت التوجيه"
            value={dispatchTime}
            onValueChange={setDispatchTime}
            theme={theme}
            optional
          />

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <TimeField
            label="وقت الدخول"
            value={entryTime}
            onValueChange={setEntryTime}
            theme={theme}
            optional
          />
        </Card>

        <Button
          title="حفظ التدخل"
          onPress={handleSave}
          theme={theme}
          variant="primary"
          size="large"
          fullWidth
          icon={<Save size={20} color="#FFFFFF" />}
        />
      </ScrollView>

      {editingVictim && (
        <VictimEditModal
          victim={editingVictim}
          theme={theme}
          settings={settings}
          sharedDestination={sharedDestination}
          onUpdate={(updates) => updateVictimData(editingVictim.id, updates)}
          onClose={() => setEditingVictimId(null)}
        />
      )}

      <ConfirmDialog
        visible={confirmRemoveVictim !== null}
        title="حذف الضحية"
        message="هل أنت متأكد من حذف هذه الضحية؟ لا يمكن التراجع."
        confirmText="حذف"
        danger
        onConfirm={() => confirmRemoveVictim && removeVictim(confirmRemoveVictim)}
        onCancel={() => setConfirmRemoveVictim(null)}
        theme={theme}
      />
    </SafeAreaView>
  );
}

function VictimEditModal({
  victim,
  theme,
  settings,
  sharedDestination,
  onUpdate,
  onClose,
}: {
  victim: Victim;
  theme: any;
  settings: any;
  sharedDestination: string;
  onUpdate: (updates: Partial<Victim>) => void;
  onClose: () => void;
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
          <TouchableOpacity onPress={onClose}>
            <Text style={{ color: theme.textMuted, fontSize: 24 }}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 20 }}>
          <TextField label="الاسم واللقب" value={fullName} onChangeText={setFullName} theme={theme} placeholder="الاسم الكامل" optional />
          <AgeField value={age} onChange={setAge} theme={theme} optional />

          <ComboInput
            label="الحالة"
            value={condition}
            onChangeText={setCondition}
            suggestions={settings.statusOptions}
            theme={theme}
            placeholder="اختر أو اكتب الحالة"
            optional
          />

          <View style={styles.destinationSection}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>الوجهة</Text>
            <TouchableOpacity
              onPress={() => setUseShared(!useShared)}
              style={[styles.toggleRow, { borderColor: theme.border, backgroundColor: theme.inputBg }]}
            >
              <View style={[styles.checkbox, { borderColor: useShared ? theme.primary : theme.border, backgroundColor: useShared ? theme.primary : 'transparent' }]}>
                {useShared && <Text style={{ color: '#FFF', fontSize: 12 }}>✓</Text>}
              </View>
              <Text style={[styles.toggleText, { color: theme.text, fontFamily: 'Cairo-Regular' }]}>
                استخدام الوجهة{sharedDestination ? ` (${sharedDestination})` : ''}
              </Text>
            </TouchableOpacity>

            {!useShared && (
              <ComboInput
                value={destination}
                onChangeText={setDestination}
                suggestions={settings.destinationOptions}
                theme={theme}
                placeholder="اختر أو اكتب وجهة خاصة"
                optional
              />
            )}
          </View>

          <TextField label="ملاحظات إضافية" value={notes} onChangeText={setNotes} theme={theme} placeholder="ملاحظات..." multiline numberOfLines={3} optional />

          <View style={{ marginTop: 16 }}>
            <Button title="حفظ بيانات الضحية" onPress={handleSave} theme={theme} variant="primary" fullWidth icon={<Save size={18} color="#FFF" />} />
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
  victimInfo: { flex: 1 },
  victimName: { fontSize: 16, fontWeight: '700' },
  victimAge: { fontSize: 14, marginTop: 4 },
  victimCondition: { fontSize: 14, marginTop: 2 },
  victimDest: { marginTop: 2 },
  victimActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  victimActionBtn: { paddingVertical: 4, paddingHorizontal: 8 },
  editText: { fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '85%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20 },
  modalScroll: { maxHeight: 500 },
  destinationSection: { marginTop: 8 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 10 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  toggleText: { fontSize: 14, flex: 1 },
});
