import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Theme } from '@/src/theme';

interface CardProps {
  children: React.ReactNode;
  theme: Theme;
  color?: string;
  onPress?: () => void;
  style?: any;
  elevation?: boolean;
}

import { TouchableOpacity } from 'react-native';

export function Card({ children, theme, color, onPress, style, elevation }: CardProps) {
  const bg = color || theme.surface;
  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={[
          styles.card,
          {
            backgroundColor: bg,
            borderColor: theme.border,
            borderWidth: 1,
          },
          elevation && {
            shadowColor: theme.shadow,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
          },
          style,
        ]}
      >
        {children}
      </TouchableOpacity>
    );
  }
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: bg, borderColor: theme.border, borderWidth: 1 },
        elevation && {
          shadowColor: theme.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 3,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function StatCard({ label, value, theme, color }: { label: string; value: number | string; theme: Theme; color?: string }) {
  return (
    <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 }]}>
      <Text style={[styles.statValue, { color: color || theme.primary, fontFamily: 'Cairo-Bold' }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
  },
  statCard: {
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
    flex: 1,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
});
