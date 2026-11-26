import { useColorScheme } from 'react-native';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Theme {
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceVariant: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  accent: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textOnPrimary: string;
  textOnSurface: string;
  textOnCardLight: string;
  textSecondaryOnCardLight: string;
  textMutedOnCardLight: string;
  border: string;
  error: string;
  warning: string;
  success: string;
  cardColors: string[];
  cardColorsDarkText: boolean[];
  shadow: string;
  inputBg: string;
  headerBg: string;
}

const lightTheme: Theme = {
  mode: 'light',
  background: '#EEF2F8',
  surface: '#FFFFFF',
  surfaceVariant: '#F0F4FA',
  primary: '#1565C0',
  primaryDark: '#0D47A1',
  primaryLight: '#E3F2FD',
  secondary: '#0288D1',
  accent: '#0277BD',
  text: '#0D1B2A',
  textSecondary: '#37474F',
  textMuted: '#78909C',
  textOnPrimary: '#FFFFFF',
  textOnSurface: '#0D1B2A',
  textOnCardLight: '#0D1B2A',
  textSecondaryOnCardLight: '#37474F',
  textMutedOnCardLight: '#607D8B',
  border: '#D0D9E6',
  error: '#C62828',
  warning: '#E65100',
  success: '#2E7D32',
  cardColors: [
    '#FFFFFF',
    '#E3F2FD',
    '#E0F7FA',
    '#FFF3E0',
    '#F3E5F5',
    '#E8F5E9',
    '#FCE4EC',
  ],
  cardColorsDarkText: [
    true, true, true, true, true, true, true,
  ],
  shadow: '#0D1B2A',
  inputBg: '#FFFFFF',
  headerBg: '#FFFFFF',
};

const darkTheme: Theme = {
  mode: 'dark',
  background: '#0A1628',
  surface: '#142540',
  surfaceVariant: '#1E3358',
  primary: '#4FC3F7',
  primaryDark: '#0277BD',
  primaryLight: '#1E3A5F',
  secondary: '#26C6DA',
  accent: '#4DD0E1',
  text: '#E8F0FA',
  textSecondary: '#A8C0D8',
  textMuted: '#6B88A8',
  textOnPrimary: '#0A1628',
  textOnSurface: '#E8F0FA',
  textOnCardLight: '#E8F0FA',
  textSecondaryOnCardLight: '#A8C0D8',
  textMutedOnCardLight: '#8AA8C8',
  border: '#1E3358',
  error: '#EF5350',
  warning: '#FFB74D',
  success: '#66BB6A',
  cardColors: [
    '#142540',
    '#0D2A4A',
    '#0C3B40',
    '#3D2E0C',
    '#2D1B3D',
    '#0F3320',
    '#3D1B2E',
  ],
  cardColorsDarkText: [
    false, false, false, false, false, false, false,
  ],
  shadow: '#000000',
  inputBg: '#0F2238',
  headerBg: '#142540',
};

export function getTheme(mode: ThemeMode): Theme {
  if (mode === 'light') return lightTheme;
  if (mode === 'dark') return darkTheme;
  return lightTheme;
}

export function useTheme(mode: ThemeMode): Theme {
  const systemMode = useColorScheme();
  if (mode === 'system') {
    return systemMode === 'dark' ? darkTheme : lightTheme;
  }
  return getTheme(mode);
}

export function isCardColorDarkText(theme: Theme, cardColor: string): boolean {
  const idx = theme.cardColors.indexOf(cardColor);
  if (idx >= 0) return theme.cardColorsDarkText[idx];
  if (cardColor === '#FFFFFF') return true;
  return theme.mode === 'light';
}
