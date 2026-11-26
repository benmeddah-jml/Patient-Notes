import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { Theme } from '@/src/theme';

interface TextFieldProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  theme: Theme;
  placeholder?: string;
  multiline?: boolean;
  numberOfLines?: number;
  error?: string;
  optional?: boolean;
}

export function TextField({ label, value, onChangeText, theme, placeholder, multiline, numberOfLines, error, optional }: TextFieldProps) {
  return (
    <View style={styles.container}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>{label}</Text>
          {optional && <Text style={[styles.optional, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>اختياري</Text>}
        </View>
      )}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlign="right"
        style={[
          styles.input,
          {
            backgroundColor: theme.inputBg,
            borderColor: error ? theme.error : theme.border,
            color: theme.text,
            fontFamily: 'Cairo-Regular',
            height: multiline ? (numberOfLines ? numberOfLines * 28 + 20 : 80) : 52,
          },
        ]}
      />
      {error && <Text style={[styles.error, { color: theme.error, fontFamily: 'Cairo-Regular' }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
  },
  optional: {
    fontSize: 12,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 16,
    writingDirection: 'rtl',
  },
  error: {
    fontSize: 12,
    marginTop: 4,
  },
});
