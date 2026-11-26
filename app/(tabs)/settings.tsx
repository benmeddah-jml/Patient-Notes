import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Platform, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import { writeAsStringAsync, readAsStringAsync, EncodingType, documentDirectory, cacheDirectory } from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import { useApp } from '@/src/context/AppContext';
import { useTheme } from '@/src/theme';
import { Card } from '@/src/components/Card';
import { Button } from '@/src/components/Button';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { createBackup, validateBackup } from '@/src/utils/storage';
import { calculateStats } from '@/src/utils/search';
import { Download, Upload, Moon, Sun, Smartphone, Info, Check, AlertTriangle, Shield, FileText, Tag, Plus, Pencil, Trash2, X, MapPin } from 'lucide-react-native';
import type { ThemeMode } from '@/src/theme';

export default function SettingsScreen() {
  const { interventions, settings, updateSettings, replaceAllData } = useApp();
  const theme = useTheme(settings.theme);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState<string | null>(null);
  const [restoreData, setRestoreData] = useState<any>(null);

  const stats = calculateStats(interventions);

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 3000);
  };
  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 4000);
  };

  const handleBackup = async () => {
    setBusy(true);
    try {
      const json = await createBackup(interventions, settings);
      const filename = `patient_notes_backup_${new Date().toISOString().slice(0, 10)}.json`;

      if (Platform.OS === 'web') {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        showMessage('تم إنشاء النسخة الاحتياطية بنجاح');
      } else {
        const fileUri = `${cacheDirectory}${filename}`;
        await writeAsStringAsync(fileUri, json, { encoding: EncodingType.UTF8 });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, { mimeType: 'application/json', dialogTitle: 'حفظ النسخة الاحتياطية' });
        }
        showMessage('تم إنشاء النسخة الاحتياطية');
      }
    } catch (e) {
      showError('فشل إنشاء النسخة الاحتياطية');
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    setBusy(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.length) {
        setBusy(false);
        return;
      }
      const fileUri = result.assets[0].uri;
      const content = await readAsStringAsync(fileUri, { encoding: EncodingType.UTF8 });
      const data = validateBackup(content);
      if (!data) {
        showError('الملف غير صالح أو تالف');
        setBusy(false);
        return;
      }
      setRestoreData(data);
      setConfirmRestore(`سيتم استبدال ${interventions.length} تدخل حالي بـ ${data.interventions.length} تدخل من النسخة الاحتياطية. هل تريد المتابعة؟`);
    } catch (e) {
      showError('فشل قراءة الملف');
    } finally {
      setBusy(false);
    }
  };

  const doRestore = () => {
    if (restoreData) {
      replaceAllData(restoreData.interventions, restoreData.settings);
      showMessage('تمت استعادة البيانات بنجاح');
    }
    setConfirmRestore(null);
    setRestoreData(null);
  };

  const themeOptions: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'light', label: 'فاتح', icon: <Sun size={18} color={theme.text} /> },
    { mode: 'dark', label: 'داكن', icon: <Moon size={18} color={theme.text} /> },
    { mode: 'system', label: 'تلقائي', icon: <Smartphone size={18} color={theme.text} /> },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: theme.headerBg, borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>الإعدادات</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Card theme={theme} style={{ marginBottom: 16 }}>
          <View style={styles.cardTitleRow}>
            <Smartphone size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>المظهر</Text>
          </View>
          <View style={styles.themeRow}>
            {themeOptions.map((opt) => (
              <TouchableOpacity
                key={opt.mode}
                onPress={() => updateSettings({ theme: opt.mode })}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: settings.theme === opt.mode ? theme.primary : theme.inputBg,
                    borderColor: settings.theme === opt.mode ? theme.primary : theme.border,
                    borderWidth: 1.5,
                  },
                ]}
              >
                {opt.icon}
                <Text style={{ color: settings.theme === opt.mode ? '#FFFFFF' : theme.text, fontFamily: 'Cairo-SemiBold', fontSize: 14, marginTop: 6 }}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card theme={theme} style={{ marginBottom: 16 }}>
          <View style={styles.cardTitleRow}>
            <MapPin size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>إدارة اقتراحات العنوان</Text>
          </View>
          <Text style={[styles.descText, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>
            عند اختيار اقتراح يمكنك الكتابة بجانبه لإضافة التفاصيل (رقم الباب، العمارة...). يمكنك أيضًا كتابة عنوان كامل دون اختيار أي اقتراح.
          </Text>
          <SuggestionManager
            title="اقتراحات العنوان"
            items={settings.locationOptions}
            color={theme.accent}
            bgColor={theme.accent + '20'}
            theme={theme}
            onAdd={(item) => updateSettings({ locationOptions: [...settings.locationOptions, item] })}
            onEdit={(index, newValue) => updateSettings({ locationOptions: settings.locationOptions.map((s, j) => j === index ? newValue : s) })}
            onDelete={(index) => updateSettings({ locationOptions: settings.locationOptions.filter((_, j) => j !== index) })}
          />
        </Card>

        <Card theme={theme} style={{ marginBottom: 16 }}>
          <View style={styles.cardTitleRow}>
            <Tag size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>قوائم الحالات والوجهات</Text>
          </View>

          <SuggestionManager
            title="اقتراحات حالة الضحية"
            items={settings.statusOptions}
            color={theme.primary}
            bgColor={theme.primaryLight}
            theme={theme}
            onAdd={(item) => updateSettings({ statusOptions: [...settings.statusOptions, item] })}
            onEdit={(index, newValue) => updateSettings({ statusOptions: settings.statusOptions.map((s, j) => j === index ? newValue : s) })}
            onDelete={(index) => updateSettings({ statusOptions: settings.statusOptions.filter((_, j) => j !== index) })}
          />

          <View style={[styles.suggestionDivider, { backgroundColor: theme.border }]} />

          <SuggestionManager
            title="اقتراحات الوجهة"
            items={settings.destinationOptions}
            color={theme.secondary}
            bgColor={theme.secondary + '20'}
            theme={theme}
            onAdd={(item) => updateSettings({ destinationOptions: [...settings.destinationOptions, item] })}
            onEdit={(index, newValue) => updateSettings({ destinationOptions: settings.destinationOptions.map((s, j) => j === index ? newValue : s) })}
            onDelete={(index) => updateSettings({ destinationOptions: settings.destinationOptions.filter((_, j) => j !== index) })}
          />
        </Card>

        <Card theme={theme} style={{ marginBottom: 16 }}>
          <View style={styles.cardTitleRow}>
            <FileText size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>النسخ الاحتياطي والاستعادة</Text>
          </View>
          <Text style={[styles.descText, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>
            احتفظ بنسخة من بياناتك خارج التطبيق. يمكنك استعادتها في أي وقت.
          </Text>
          {busy ? (
            <ActivityIndicator color={theme.primary} size="large" style={{ marginVertical: 20 }} />
          ) : (
            <View style={styles.backupActions}>
              <Button title="إنشاء نسخة احتياطية" onPress={handleBackup} theme={theme} variant="primary" icon={<Download size={18} color="#FFF" />} />
              <Button title="استعادة من ملف" onPress={handleRestore} theme={theme} variant="outline" icon={<Upload size={18} color={theme.primary} />} />
            </View>
          )}
        </Card>

        <Card theme={theme} style={{ marginBottom: 16 }}>
          <View style={styles.cardTitleRow}>
            <Info size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>الإحصائيات</Text>
          </View>
          <View style={styles.statsGrid}>
            <StatBox label="إجمالي التدخلات" value={stats.totalInterventions} theme={theme} />
            <StatBox label="إجمالي الضحايا" value={stats.totalVictims} theme={theme} />
          </View>
          <View style={styles.statsGrid}>
            <StatBox label="نشطة" value={stats.activeCount} theme={theme} />
            <StatBox label="مؤرشفة" value={stats.archivedCount} theme={theme} />
          </View>
        </Card>

        <Card theme={theme} style={{ marginBottom: 16 }}>
          <View style={styles.cardTitleRow}>
            <Shield size={20} color={theme.warning} />
            <Text style={[styles.cardTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>الخصوصية والأمان</Text>
          </View>
          <Text style={[styles.privacyText, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>
            • جميع البيانات مخزنة محليًا على جهازك فقط.{'\n'}
            • لا يتم إرسال أي بيانات إلى أي خادم خارجي.{'\n'}
            • لا يستخدم التطبيق إعلانات أو أدوات تتبع.{'\n'}
            • لا يتم مشاركة أي سجل إلا بضغطك على زر المشاركة.{'\n'}
            • التخزين المحلي وحده لا يوفر تشفيرًا كاملًا. الوصول إلى هاتف غير مقفل قد يسمح بالاطلاع على البيانات.{'\n'}
            • لا تستخدم التطبيق ببيانات حقيقية إلا بعد موافقة الجهة المختصة ومراجعة متطلبات حماية البيانات.
          </Text>
        </Card>

        <Text style={[styles.versionText, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>Patient Notes - الإصدار 1.0.0</Text>
      </ScrollView>

      {message && (
        <View style={styles.toast}>
          <Check size={18} color="#22C55E" />
          <Text style={styles.toastText}>{message}</Text>
        </View>
      )}
      {error && (
        <View style={[styles.toast, { backgroundColor: '#7F1D1D' }]}>
          <AlertTriangle size={18} color="#FFF" />
          <Text style={styles.toastText}>{error}</Text>
        </View>
      )}

      <ConfirmDialog
        visible={confirmRestore !== null}
        title="استعادة البيانات"
        message={confirmRestore || ''}
        confirmText="استعادة"
        danger
        onConfirm={doRestore}
        onCancel={() => { setConfirmRestore(null); setRestoreData(null); }}
        theme={theme}
      />
    </SafeAreaView>
  );
}

function SuggestionManager({ title, items, color, bgColor, theme, onAdd, onEdit, onDelete }: {
  title: string;
  items: string[];
  color: string;
  bgColor: string;
  theme: any;
  onAdd: (item: string) => void;
  onEdit: (index: number, newValue: string) => void;
  onDelete: (index: number) => void;
}) {
  const [newItem, setNewItem] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  const handleAdd = () => {
    const trimmed = newItem.trim();
    if (!trimmed) return;
    if (items.some(it => it === trimmed)) return;
    onAdd(trimmed);
    setNewItem('');
  };

  const startEdit = (index: number) => {
    setEditingIndex(index);
    setEditValue(items[index]);
  };

  const saveEdit = () => {
    if (editingIndex === null) return;
    const trimmed = editValue.trim();
    if (trimmed && !items.some((it, j) => j !== editingIndex && it === trimmed)) {
      onEdit(editingIndex, trimmed);
    }
    setEditingIndex(null);
    setEditValue('');
  };

  return (
    <View>
      <Text style={[styles.fieldLabel, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>{title}</Text>

      <View style={styles.tagsRow}>
        {items.map((opt, i) => (
          <View key={i} style={[styles.tag, { backgroundColor: bgColor }]}>
            {editingIndex === i ? (
              <>
                <TextInput
                  value={editValue}
                  onChangeText={setEditValue}
                  style={[styles.editInput, { color, fontFamily: 'Cairo-Regular' }]}
                  autoFocus
                  onSubmitEditing={saveEdit}
                />
                <TouchableOpacity onPress={saveEdit}><Check size={16} color={color} /></TouchableOpacity>
                <TouchableOpacity onPress={() => setEditingIndex(null)}><X size={16} color={color} /></TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={[styles.tagText, { color, fontFamily: 'Cairo-Regular' }]}>{opt}</Text>
                <TouchableOpacity onPress={() => startEdit(i)} style={styles.tagAction}><Pencil size={14} color={color} /></TouchableOpacity>
                <TouchableOpacity onPress={() => onDelete(i)}><Trash2 size={14} color={color} /></TouchableOpacity>
              </>
            )}
          </View>
        ))}
      </View>

      {items.length === 0 && (
        <Text style={[styles.emptyHint, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>لا توجد اقتراحات بعد</Text>
      )}

      <View style={[styles.addRow, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
        <TextInput
          value={newItem}
          onChangeText={setNewItem}
          placeholder="أضف اقتراحًا جديدًا..."
          placeholderTextColor={theme.textMuted}
          style={[styles.addInput, { color: theme.text, fontFamily: 'Cairo-Regular' }]}
          textAlign="right"
          onSubmitEditing={handleAdd}
        />
        <TouchableOpacity onPress={handleAdd} style={[styles.addBtn, { backgroundColor: color }]}>
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function StatBox({ label, value, theme }: { label: string; value: number; theme: any }) {
  return (
    <View style={[styles.statBox, { backgroundColor: theme.surfaceVariant, borderColor: theme.border, borderWidth: 1 }]}>
      <Text style={[styles.statValue, { color: theme.primary, fontFamily: 'Cairo-Bold' }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  headerTitle: { fontSize: 22 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  cardTitle: { fontSize: 18 },
  themeRow: { flexDirection: 'row', gap: 10 },
  themeOption: { flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: 14 },
  fieldLabel: { fontSize: 14, marginBottom: 8 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6 },
  tagText: { fontSize: 13 },
  tagAction: { opacity: 0.6 },
  editInput: { fontSize: 13, padding: 0, minWidth: 60, maxWidth: 100 },
  emptyHint: { fontSize: 13, fontStyle: 'italic' },
  addRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, marginTop: 12, height: 48 },
  addInput: { flex: 1, fontSize: 14, paddingVertical: 8 },
  addBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  suggestionDivider: { height: 1, marginVertical: 16 },
  descText: { fontSize: 14, lineHeight: 22, marginBottom: 16 },
  backupActions: { gap: 10 },
  statsGrid: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statBox: { flex: 1, borderRadius: 12, padding: 14, alignItems: 'center', minHeight: 70 },
  statValue: { fontSize: 24, fontWeight: '700' },
  statLabel: { fontSize: 12, marginTop: 4, textAlign: 'center' },
  privacyText: { fontSize: 13, lineHeight: 24 },
  versionText: { fontSize: 13, textAlign: 'center', marginTop: 8 },
  toast: { position: 'absolute', bottom: 30, left: 40, right: 40, backgroundColor: '#1A1A2E', padding: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center' },
  toastText: { color: '#FFF', fontFamily: 'Cairo-Regular', fontSize: 14, flex: 1 },
});
