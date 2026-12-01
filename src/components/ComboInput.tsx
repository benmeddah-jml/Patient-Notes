import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, Platform } from 'react-native';
import type { Theme } from '@/src/theme';
import { ChevronDown, X } from 'lucide-react-native';

interface ComboInputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  suggestions: string[];
  theme: Theme;
  placeholder?: string;
  optional?: boolean;
  onSuggestionPick?: (text: string) => void;
}

export function ComboInput({ label, value, onChangeText, suggestions, theme, placeholder, optional, onSuggestionPick }: ComboInputProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [filtered, setFiltered] = useState<string[]>([]);

  useEffect(() => {
    if (!value.trim()) {
      setFiltered(suggestions);
    } else {
      const q = value.trim().toLowerCase();
      setFiltered(suggestions.filter(s => s.toLowerCase().includes(q)));
    }
  }, [value, suggestions]);

  const toggleDropdown = () => {
    setShowDropdown(prev => {
      const next = !prev;
      if (next) {
        if (!value.trim()) {
          setFiltered(suggestions);
        } else {
          const q = value.trim().toLowerCase();
          setFiltered(suggestions.filter(s => s.toLowerCase().includes(q)));
        }
      }
      return next;
    });
  };

  const handlePick = (item: string) => {
    onChangeText(item);
    setShowDropdown(false);
    onSuggestionPick?.(item);
  };

  return (
    <View style={[styles.container, showDropdown && styles.containerOpen]}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>{label}</Text>
          {optional && <Text style={[styles.optional, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>اختياري</Text>}
        </View>
      )}
      <View style={[styles.inputRow, { backgroundColor: theme.inputBg, borderColor: showDropdown ? theme.primary : theme.border }]}>
        <TextInput
          value={value}
          onChangeText={(t) => { onChangeText(t); setShowDropdown(true); }}
          placeholder={placeholder}
          placeholderTextColor={theme.textMuted}
          textAlign="right"
          style={[styles.input, { color: theme.text, fontFamily: 'Cairo-Regular' }]}
          onFocus={() => setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
        />
        {value ? (
          <TouchableOpacity onPress={() => { onChangeText(''); }} style={styles.sideBtn}>
            <X size={18} color={theme.textMuted} />
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity onPress={toggleDropdown} style={styles.sideBtn}>
          <ChevronDown size={20} color={theme.textMuted} style={{ transform: [{ rotate: showDropdown ? '180deg' : '0deg' }] }} />
        </TouchableOpacity>
      </View>

      {showDropdown && filtered.length > 0 && (
        <View style={[styles.dropdown, {
          backgroundColor: theme.surface,
          borderColor: showDropdown ? theme.primary : theme.border,
          shadowColor: theme.shadow,
        }]}>
          <FlatList
            data={filtered}
            keyExtractor={(item, idx) => item + idx}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => handlePick(item)}
                style={[styles.option, { borderBottomColor: theme.border, borderBottomWidth: 1, backgroundColor: value === item ? theme.primaryLight : 'transparent' }]}
                hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
              >
                <Text style={[styles.optionText, { color: value === item ? theme.primary : theme.text, fontFamily: 'Cairo-Regular' }]}>{item}</Text>
              </TouchableOpacity>
            )}
            scrollEnabled={filtered.length > 5}
            style={{ maxHeight: 240 }}
            keyboardShouldPersistTaps="always"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14, position: 'relative', zIndex: 1 },
  containerOpen: { zIndex: 10000 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 14 },
  optional: { fontSize: 12 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    height: 52,
    zIndex: 101,
  },
  input: { flex: 1, fontSize: 16, paddingHorizontal: 16, height: '100%' },
  sideBtn: { paddingHorizontal: 14, height: '100%', justifyContent: 'center' },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    zIndex: 10001,
    elevation: 12,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    overflow: 'hidden',
  },
  option: { paddingVertical: 16, paddingHorizontal: 16 },
  optionText: { fontSize: 16 },
});
