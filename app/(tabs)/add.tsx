import React, { Suspense, lazy } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

const AddScreen = lazy(() => import('./add-screen'));

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

export default function AddTab() {
  return (
    <Suspense fallback={
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#1565C0" />
      </View>
    }>
      <AddScreen />
    </Suspense>
  );
}
