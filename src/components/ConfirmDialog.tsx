import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Modal } from 'react-native';
import type { Theme } from '@/src/theme';
import { Button } from './Button';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  theme: Theme;
  danger?: boolean;
}

export function ConfirmDialog({ visible, title, message, confirmText = 'تأكيد', cancelText = 'إلغاء', onConfirm, onCancel, theme, danger }: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <TouchableOpacity style={styles.overlay} onPress={onCancel} activeOpacity={1}>
        <View style={[styles.dialog, { backgroundColor: theme.surface }]}>
          <Text style={[styles.title, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>{title}</Text>
          <Text style={[styles.message, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>{message}</Text>
          <View style={styles.actions}>
            <Button title={cancelText} onPress={onCancel} theme={theme} variant="outline" size="small" />
            <Button title={confirmText} onPress={onConfirm} theme={theme} variant={danger ? 'danger' : 'primary'} size="small" />
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  dialog: {
    borderRadius: 18,
    padding: 24,
    width: '100%',
    maxWidth: 380,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 22,
    lineHeight: 24,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
});
