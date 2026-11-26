import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Modal, ScrollView } from 'react-native';
import type { Theme } from '@/src/theme';

interface SelectProps {
  label?: string;
  value: string;
  options: string[];
  onSelect: (value: string) => void;
  theme: Theme;
  placeholder?: string;
  allowCustom?: boolean;
  onCustomText?: (text: string) => void;
  optional?: boolean;
}

export function Select({ label, value, options, onSelect, theme, placeholder, allowCustom, optional }: SelectProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [customText, setCustomText] = useState('');

  const displayValue = value || placeholder || 'اختر...';

  return (
    <View style={styles.container}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>{label}</Text>
          {optional && <Text style={[styles.optional, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>اختياري</Text>}
        </View>
      )}
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={[
          styles.select,
          { backgroundColor: theme.inputBg, borderColor: theme.border },
        ]}
        activeOpacity={0.7}
      >
        <Text style={[styles.selectText, { color: value ? theme.text : theme.textMuted, fontFamily: 'Cairo-Regular' }]}>
          {displayValue}
        </Text>
        <Text style={{ color: theme.textMuted, fontSize: 12 }}>▼</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity style={styles.overlay} onPress={() => setModalVisible(false)} activeOpacity={1}>
          <View style={[styles.modal, { backgroundColor: theme.surface }]}>
            <ScrollView>
              <TouchableOpacity
                onPress={() => { onSelect(''); setModalVisible(false); }}
                style={[styles.option, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}
              >
                <Text style={[styles.optionText, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>— مسح الاختيار —</Text>
              </TouchableOpacity>
              {options.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => { onSelect(opt); setModalVisible(false); }}
                  style={[styles.option, { borderBottomColor: theme.border, borderBottomWidth: 1, backgroundColor: value === opt ? theme.primaryLight : 'transparent' }]}
                >
                  <Text style={[styles.optionText, { color: value === opt ? theme.primary : theme.text, fontFamily: 'Cairo-SemiBold' }]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 14 },
  optional: { fontSize: 12 },
  select: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: { fontSize: 16 },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modal: {
    borderRadius: 16,
    maxHeight: 400,
    overflow: 'hidden',
  },
  option: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  optionText: {
    fontSize: 16,
  },
});
