import { Tabs } from 'expo-router';
import { Home, PlusCircle, Archive, Settings as SettingsIcon } from 'lucide-react-native';
import { useApp } from '@/src/context/AppContext';
import { useTheme } from '@/src/theme';
import { StyleSheet, Platform } from 'react-native';

export default function TabLayout() {
  const { settings } = useApp();
  const theme = useTheme(settings.theme);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.headerBg,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'Cairo-SemiBold',
          fontSize: 12,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color }) => <Home size={24} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'إضافة تدخل',
          tabBarIcon: ({ color }) => <PlusCircle size={24} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="archive"
        options={{
          title: 'الأرشيف',
          tabBarIcon: ({ color }) => <Archive size={24} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'الإعدادات',
          tabBarIcon: ({ color }) => <SettingsIcon size={24} color={color} strokeWidth={2} />,
        }}
      />
    </Tabs>
  );
}
