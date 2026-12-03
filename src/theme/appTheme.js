import { StyleSheet } from 'react-native';

export const COLORS = {
  primary: '#f38c45',
  primaryDark: '#e0752e',
  primaryLight: '#FFF7ED',
  navy: '#132d5b',
  navyDeep: '#0f172a',
  secondary: '#1e8742',
  secondaryLight: '#ECFDF5',
  whatsapp: '#25D366',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  border: '#E2E8F0',
  disabled: '#F1F5F9',
  danger: '#DC2626',
  warning: '#F59E0B',
  white: '#FFFFFF',
  black: '#000000',
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
};

export const SHADOWS = StyleSheet.create({
  card: {
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  elevated: {
    elevation: 6,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
});
