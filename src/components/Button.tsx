import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import type { Theme } from '@/src/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  theme: Theme;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export function Button({ title, onPress, theme, variant = 'primary', size = 'medium', disabled, loading, icon, fullWidth }: ButtonProps) {
  const backgroundColor = disabled ? theme.textMuted : variant === 'primary' ? theme.primary : variant === 'danger' ? theme.error : variant === 'ghost' ? 'transparent' : 'transparent';
  const textColor = disabled ? theme.surface : variant === 'primary' || variant === 'danger' ? '#FFFFFF' : variant === 'secondary' ? theme.secondary : theme.primary;
  const borderColor = variant === 'outline' ? theme.primary : variant === 'secondary' ? theme.secondary : variant === 'danger' ? theme.error : 'transparent';

  const padding = size === 'small' ? { paddingVertical: 8, paddingHorizontal: 14 } : size === 'large' ? { paddingVertical: 16, paddingHorizontal: 24 } : { paddingVertical: 12, paddingHorizontal: 18 };
  const fontSize = size === 'small' ? 14 : size === 'large' ? 18 : 16;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        { backgroundColor, borderColor, borderWidth: variant === 'outline' || variant === 'secondary' ? 1.5 : 0 },
        padding,
        fullWidth && { width: '100%' },
      ]}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.text, { color: textColor, fontSize, fontFamily: 'Cairo-SemiBold' }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  text: {
    textAlign: 'center',
  },
});
