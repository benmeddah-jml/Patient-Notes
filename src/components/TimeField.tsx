import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Platform } from 'react-native';
import type { Theme } from '@/src/theme';
import { Clock, X } from 'lucide-react-native';
import { getCurrentTime } from '@/src/utils/helpers';

interface TimeFieldProps {
  label: string;
  value: string | null;
  onValueChange: (value: string | null) => void;
  theme: Theme;
  optional?: boolean;
}

const ARABIC_INDIC_MAP: Record<string, string> = {
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

function normalizeDigits(input: string): string {
  let out = '';
  for (const ch of input) {
    out += ARABIC_INDIC_MAP[ch] ?? ch;
  }
  return out;
}

export function TimeField({ label, value, onValueChange, theme, optional }: TimeFieldProps) {
  const [pendingReplace, setPendingReplace] = useState(false);

  const handleRecordNow = () => {
    if (value) {
      setPendingReplace(true);
    } else {
      onValueChange(getCurrentTime());
    }
  };

  const confirmReplace = () => {
    onValueChange(getCurrentTime());
    setPendingReplace(false);
  };

  const handleTextChange = (text: string) => {
    const digits = normalizeDigits(text).replace(/[^0-9]/g, '');

    if (digits.length === 0) {
      onValueChange(null);
      return;
    }

    let hh = digits.slice(0, 2);
    let mm = digits.slice(2, 4);

    if (hh.length === 1 && parseInt(hh, 10) > 2) {
      hh = '0' + hh;
    }
    if (hh.length === 2 && parseInt(hh, 10) > 23) hh = '23';
    if (mm.length === 2 && parseInt(mm, 10) > 59) mm = '59';

    const formatted = mm ? `${hh}:${mm}` : hh;
    onValueChange(formatted);
  };

  const isValid = (() => {
    if (!value) return true;
    return /^\d{1,2}:\d{2}$/.test(value) && parseInt(value.split(':')[0], 10) <= 23 && parseInt(value.split(':')[1], 10) <= 59;
  })();

  const displayValue = value || '';

  return (
    <View style={styles.container}>
      {pendingReplace && (
        <View style={[styles.confirmBar, { backgroundColor: theme.warning + '20', borderColor: theme.warning }]}>
          <Text style={[styles.confirmText, { color: theme.warning, fontFamily: 'Cairo-Regular' }]}>
            يوجد وقت مسجل. استبداله بالوقت الحالي؟
          </Text>
          <View style={styles.confirmActions}>
            <TouchableOpacity onPress={confirmReplace}>
              <Text style={[styles.confirmBtn, { color: theme.warning, fontFamily: 'Cairo-SemiBold' }]}>نعم</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setPendingReplace(false)}>
              <Text style={[styles.confirmBtn, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>لا</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>{label}</Text>
        {optional && <Text style={[styles.optional, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>اختياري</Text>}
      </View>
      <View style={[styles.inputRow, { backgroundColor: theme.inputBg, borderColor: !isValid ? theme.error : theme.border }]}>
        <TouchableOpacity onPress={handleRecordNow} style={styles.clockBtn}>
          <Clock size={20} color={theme.primary} />
        </TouchableOpacity>
        <TextInput
          value={displayValue}
          onChangeText={handleTextChange}
          placeholder="HH:MM"
          placeholderTextColor={theme.textMuted}
          keyboardType={Platform.OS === 'web' ? 'text' : 'numeric'}
          textAlign="center"
          maxLength={5}
          style={[styles.input, { color: theme.text, fontFamily: 'Cairo-SemiBold' }]}
        />
        {value ? (
          <TouchableOpacity onPress={() => onValueChange(null)} style={styles.clearBtn}>
            <X size={18} color={theme.textMuted} />
          </TouchableOpacity>
        ) : (
          <View style={styles.clearBtn} />
        )}
      </View>
      {!isValid && (
        <Text style={[styles.errorText, { color: theme.error, fontFamily: 'Cairo-Regular' }]}>الوقت غير صحيح</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 14 },
  optional: { fontSize: 12 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    height: 52,
    paddingRight: 8,
  },
  clockBtn: { paddingHorizontal: 14, height: '100%', justifyContent: 'center' },
  input: { flex: 1, fontSize: 18, fontWeight: '600', paddingVertical: 8 },
  clearBtn: { paddingHorizontal: 8, height: '100%', justifyContent: 'center' },
  errorText: { fontSize: 12, marginTop: 4 },
  confirmBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  confirmText: { fontSize: 13, flex: 1 },
  confirmActions: { flexDirection: 'row', gap: 16 },
  confirmBtn: { fontSize: 14 },
});
