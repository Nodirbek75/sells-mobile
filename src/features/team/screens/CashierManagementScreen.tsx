import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Button, LoadingSpinner } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useSettingsStore } from '../../../store';
import { getStoreCashiers, deleteCashier } from '../../../services/firebase';
import { User } from '../../../types';
import { SettingsStackParamList } from '../../../app/navigation/types';

type NavigationProp = NativeStackNavigationProp<SettingsStackParamList, 'CashierList'>;

export const CashierManagementScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { store } = useSettingsStore();
  const [cashiers, setCashiers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCashiers = useCallback(async () => {
    if (!store?.id) return;

    try {
      const data = await getStoreCashiers(store.id);
      setCashiers(data);
    } catch (error) {
      console.error('Failed to load cashiers:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [store?.id]);

  useEffect(() => {
    loadCashiers();
  }, [loadCashiers]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadCashiers();
  };

  const handleAddCashier = () => {
    navigation.navigate('AddCashier');
  };

  const handleDeleteCashier = (cashier: User) => {
    Alert.alert(
      t('team.deleteCashier'),
      t('team.deleteCashierConfirm', { name: cashier.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            const result = await deleteCashier(cashier.id);
            if (result.success) {
              setCashiers((prev) => prev.filter((c) => c.id !== cashier.id));
            } else {
              Alert.alert(t('common.error'), result.error);
            }
          },
        },
      ]
    );
  };

  const renderCashier = ({ item }: { item: User }) => (
    <Card style={styles.cashierCard}>
      <View style={styles.cashierInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.cashierDetails}>
          <Text style={styles.cashierName}>{item.name}</Text>
          <Text style={styles.cashierEmail}>{item.email}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteCashier(item)}
      >
        <Text style={styles.deleteButtonText}>{t('common.delete')}</Text>
      </TouchableOpacity>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>👥</Text>
      <Text style={styles.emptyTitle}>{t('team.noCashiers')}</Text>
      <Text style={styles.emptySubtitle}>{t('team.noCashiersHint')}</Text>
      <Button
        title={t('team.addCashier')}
        onPress={handleAddCashier}
        style={styles.emptyButton}
      />
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('team.title')}</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddCashier}>
          <Text style={styles.addButtonText}>+ {t('team.addCashier')}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cashiers}
        renderItem={renderCashier}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  addButtonText: {
    color: colors.textInverse,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: spacing.md,
    flexGrow: 1,
  },
  cashierCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  cashierInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  cashierDetails: {
    flex: 1,
  },
  cashierName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  cashierEmail: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  deleteButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  deleteButtonText: {
    color: colors.error,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  emptyButton: {
    minWidth: 200,
  },
});
