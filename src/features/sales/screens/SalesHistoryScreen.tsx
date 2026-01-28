import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Card } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useSalesStore, useSettingsStore } from '../../../store';
import { formatCurrency, formatDateTime } from '../../../shared/utils';
import { Sale } from '../../../types';

export const SalesHistoryScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { sales, getTodayTotal } = useSalesStore();
  const { store } = useSettingsStore();

  const renderSale = ({ item }: { item: Sale }) => (
    <Card
      style={styles.saleCard}
      onPress={() => navigation.navigate('SaleDetail', { saleId: item.id })}
    >
      <View style={styles.saleHeader}>
        <Text style={styles.saleId}>#{item.id.slice(0, 8)}</Text>
        <Text
          style={[
            styles.status,
            item.status === 'pending_sync' && styles.pendingStatus,
          ]}
        >
          {item.status === 'pending_sync' ? t('sales.pendingSync') : '✓'}
        </Text>
      </View>
      <View style={styles.saleBody}>
        <Text style={styles.saleTotal}>
          {formatCurrency(item.total, store?.currency || 'UZS')}
        </Text>
        <Text style={styles.saleInfo}>
          {item.items.length} {t('sales.items')} • {t(`payment.${item.paymentMethod}`)}
        </Text>
      </View>
      <Text style={styles.saleDate}>
        {formatDateTime(item.createdAt)}
      </Text>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('sales.history')}</Text>
      </View>

      <Card style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>{t('sales.today')}</Text>
        <Text style={styles.summaryValue}>
          {formatCurrency(getTodayTotal(), store?.currency || 'UZS')}
        </Text>
      </Card>

      {sales.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>{t('sales.noSales')}</Text>
        </View>
      ) : (
        <FlatList
          data={sales}
          keyExtractor={(item) => item.id}
          renderItem={renderSale}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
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
  summaryCard: {
    margin: spacing.md,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  list: {
    padding: spacing.md,
    paddingTop: 0,
  },
  saleCard: {
    marginBottom: spacing.sm,
  },
  saleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  saleId: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontFamily: 'monospace',
  },
  status: {
    fontSize: fontSize.sm,
    color: colors.success,
  },
  pendingStatus: {
    color: colors.warning,
  },
  saleBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  saleTotal: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  saleInfo: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  saleDate: {
    fontSize: fontSize.xs,
    color: colors.textDisabled,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
  },
});
