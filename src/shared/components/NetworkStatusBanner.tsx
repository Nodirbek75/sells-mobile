import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../../store';
import { colors, spacing, fontSize } from '../../constants';
import { useFirebaseSync } from '../../hooks';

export const NetworkStatusBanner: React.FC = () => {
  const { t } = useTranslation();
  const { isOnline } = useSettingsStore();
  const { isSyncing } = useFirebaseSync();

  if (isOnline && !isSyncing) {
    return null;
  }

  return (
    <View style={[styles.banner, isSyncing ? styles.bannerSyncing : styles.bannerOffline]}>
      <Text style={styles.text}>
        {isSyncing ? t('common.syncing') : t('common.offline')}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerOffline: {
    backgroundColor: '#ff9800',
  },
  bannerSyncing: {
    backgroundColor: '#4caf50',
  },
  text: {
    color: '#ffffff',
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
