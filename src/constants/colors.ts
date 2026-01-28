export const colors = {
  // Primary
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#3B82F6',

  // Secondary
  secondary: '#64748B',
  secondaryDark: '#475569',
  secondaryLight: '#94A3B8',

  // Success
  success: '#22C55E',
  successDark: '#16A34A',
  successLight: '#4ADE80',

  // Warning
  warning: '#F59E0B',
  warningDark: '#D97706',
  warningLight: '#FBBF24',

  // Error
  error: '#EF4444',
  errorDark: '#DC2626',
  errorLight: '#F87171',

  // Background
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F5F9',

  // Text
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textDisabled: '#94A3B8',
  textInverse: '#FFFFFF',

  // Border
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  borderDark: '#CBD5E1',

  // Status
  offline: '#EF4444',
  online: '#22C55E',
  syncing: '#F59E0B',
} as const;

export type ColorKey = keyof typeof colors;
