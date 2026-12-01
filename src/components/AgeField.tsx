import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import type { Theme } from '@/src/theme';
import { Cake, CalendarClock } from 'lucide-react-native';
import { ageFromBirthYear } from '@/src/utils/helpers';

interface AgeFieldProps {
  value: string;
  onChange: (age: string) => void;
  theme: Theme;
  optional?: boolean;
}

type AgeMode = 'age' | 'birth';

export function AgeField({ value, onChange, theme, optional }: AgeFieldProps) {
  const [mode, setMode] = useState<AgeMode>('age');
  const [birthYear, setBirthYear] = useState('');

  const computedAge = useMemo(() => ageFromBirthYear(birthYear), [birthYear]);

  // When a full birth year is entered, push the computed age up.
  // Empty/invalid input keeps the previously stored age untouched.
  useEffect(() => {
    if (mode === 'birth' && computedAge) {
      onChange(computedAge);
    }
  }, [mode, computedAge, onChange]);

  const switchMode = (next: AgeMode) => {
    if (next === mode) return;
    setMode(next);
    if (next === 'birth') {
      const asYear = parseInt(value, 10);
      // A stored age of <= 130 is an age, not a birth year
      if (!Number.isNaN(asYear) && asYear > 130) {
        setBirthYear(String(asYear));
      } else {
        setBirthYear('');
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>السن</Text>
        {optional && <Text style={[styles.optional, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>اختياري</Text>}
      </View>

      <View style={[styles.modeRow, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => switchMode('age')}
          style={[
            styles.modeBtn,
            { backgroundColor: mode === 'age' ? theme.primary : 'transparent', borderColor: mode === 'age' ? theme.primary : 'transparent' },
          ]}
        >
          <Cake size={15} color={mode === 'age' ? '#FFFFFF' : theme.textMuted} />
          <Text style={[styles.modeText, { color: mode === 'age' ? '#FFFFFF' : theme.textMuted, fontFamily: 'Cairo-SemiBold' }]}>العمر</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => switchMode('birth')}
          style={[
            styles.modeBtn,
            { backgroundColor: mode === 'birth' ? theme.primary : 'transparent', borderColor: mode === 'birth' ? theme.primary : 'transparent' },
          ]}
        >
          <CalendarClock size={15} color={mode === 'birth' ? '#FFFFFF' : theme.textMuted} />
          <Text style={[styles.modeText, { color: mode === 'birth' ? '#FFFFFF' : theme.textMuted, fontFamily: 'Cairo-SemiBold' }]}>سنة الميلاد</Text>
        </TouchableOpacity>
      </View>

      {mode === 'age' ? (
        <TextInput
          value={value}
          onChangeText={(t) => {
            const digits = t.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^0-9]/g, '').slice(0, 3);
            onChange(digits);
          }}
          placeholder="مثال: 28"
          placeholderTextColor={theme.textMuted}
          textAlign="right"
          keyboardType="number-pad"
          style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text, fontFamily: 'Cairo-Regular' }]}
        />
      ) : (
        <View>
          <TextInput
            value={birthYear}
            onChangeText={(t) => {
              const digits = t.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^0-9]/g, '').slice(0, 4);
              setBirthYear(digits);
            }}
            placeholder="مثال: 1998"
            placeholderTextColor={theme.textMuted}
            textAlign="right"
            keyboardType="number-pad"
            style={[styles.input, { backgroundColor: theme.inputBg, borderColor: computedAge && !value ? theme.error : theme.border, color: theme.text, fontFamily: 'Cairo-Regular' }]}
          />
          {computedAge ? (
            <View style={[styles.resultBox, { backgroundColor: theme.primaryLight, borderColor: theme.primary }]}>
              <CalendarClock size={16} color={theme.primary} />
              <Text style={[styles.resultText, { color: theme.primary, fontFamily: 'Cairo-SemiBold' }]}>
                السن الناتج: {computedAge} سنة
              </Text>
            </View>
          ) : birthYear.length >= 4 ? (
            <Text style={[styles.warningText, { color: theme.error, fontFamily: 'Cairo-Regular' }]}>
              سنة الميلاد غير صالحة
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 14 },
  optional: { fontSize: 12 },
  modeRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 10,
    padding: 3,
    gap: 4,
    marginBottom: 8,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  modeText: { fontSize: 13 },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    height: 52,
    fontSize: 16,
    paddingHorizontal: 16,
  },
  resultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  resultText: { fontSize: 14 },
  warningText: { fontSize: 12, marginTop: 6 },
});
