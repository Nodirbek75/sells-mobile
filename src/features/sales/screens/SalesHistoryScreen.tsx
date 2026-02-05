import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Card } from '../../../shared/components';
import {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
} from '../../../constants';
import {
  useSalesStore,
  useSettingsStore,
  selectSalesByDateRange,
  calculateTotalRevenue,
  useAuthStore,
} from '../../../store';
import {
  formatCurrency,
  formatDateTime,
  formatDate,
} from '../../../shared/utils';
import { Sale, PaymentMethod } from '../../../types';

type DateFilter = 'today' | 'week' | 'month' | 'all';
type PaymentFilter = 'all' | 'cash' | 'card';

export const SalesHistoryScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const { sales } = useSalesStore();
  const { store, ownerViewMode } = useSettingsStore();
  const { top } = useSafeAreaInsets();

  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all');

  const isOwner = user?.role === 'owner';
  const isCashierMode = ownerViewMode === 'cashier';

  const getDateRange = (filter: DateFilter): { start: Date; end: Date } => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);

    let start = new Date(now);
    start.setHours(0, 0, 0, 0);

    switch (filter) {
      case 'week':
        start.setDate(start.getDate() - 7);
        break;
      case 'month':
        start.setMonth(start.getMonth() - 1);
        break;
      case 'all':
        start = new Date(0);
        break;
    }

    return { start, end };
  };

  const filteredSales = useMemo(() => {
    let filtered = sales;

    // Apply date filter
    if (dateFilter !== 'all') {
      const { start, end } = getDateRange(dateFilter);
      filtered = selectSalesByDateRange(filtered, start, end);
    }

    // Apply payment filter
    if (paymentFilter !== 'all') {
      filtered = filtered.filter(s => s.paymentMethod === paymentFilter);
    }

    return filtered;
  }, [sales, dateFilter, paymentFilter]);

  const stats = useMemo(() => {
    const totalRevenue = calculateTotalRevenue(filteredSales);
    const cashSales = filteredSales.filter(s => s.paymentMethod === 'cash');
    const cardSales = filteredSales.filter(s => s.paymentMethod === 'card');
    const pendingSales = filteredSales.filter(s => s.status === 'pending_sync');

    return {
      totalRevenue,
      totalSales: filteredSales.length,
      cashRevenue: calculateTotalRevenue(cashSales),
      cardRevenue: calculateTotalRevenue(cardSales),
      pendingCount: pendingSales.length,
    };
  }, [filteredSales]);

  const renderSale = ({ item }: { item: Sale }) => (
    <Card
      style={styles.saleCard}
      onPress={() => navigation.navigate('SaleDetail', { saleId: item.id })}
    >
      <View style={styles.saleHeader}>
        <Text style={styles.saleId}>#{item.id.slice(0, 8)}</Text>
        <View style={styles.statusContainer}>
          {item.status === 'pending_sync' ? (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>{t('sales.pendingSync')}</Text>
            </View>
          ) : (
            <Icon name="check" size={18} color={colors.success} />
          )}
        </View>
      </View>
      <View style={styles.saleBody}>
        <View>
          <Text style={styles.saleTotal}>
            {formatCurrency(item.total, store?.currency || 'UZS')}
          </Text>
          <Text style={styles.saleInfo}>
            {item.items.length} {t('sales.items')}
          </Text>
        </View>
        <View style={styles.paymentInfo}>
          <Icon
            name={item.paymentMethod === 'cash' ? 'cash' : 'credit-card'}
            size={20}
            color={
              item.paymentMethod === 'cash' ? colors.success : colors.primary
            }
          />
          <Text style={styles.paymentMethod}>
            {t(`payment.${item.paymentMethod}`)}
          </Text>
        </View>
      </View>
      <View style={styles.saleFooter}>
        <Text style={styles.saleDate}>{formatDateTime(item.createdAt)}</Text>
        <Text style={styles.cashierName}>{item.cashierName}</Text>
      </View>
    </Card>
  );

  const DateFilterButton: React.FC<{ filter: DateFilter; label: string }> = ({
    filter,
    label,
  }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        dateFilter === filter && styles.filterButtonActive,
      ]}
      onPress={() => setDateFilter(filter)}
    >
      <Text
        style={[
          styles.filterButtonText,
          dateFilter === filter && styles.filterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const PaymentFilterButton: React.FC<{
    filter: PaymentFilter;
    label: string;
  }> = ({ filter, label }) => (
    <TouchableOpacity
      style={[
        styles.paymentFilterButton,
        paymentFilter === filter && styles.paymentFilterButtonActive,
      ]}
      onPress={() => setPaymentFilter(filter)}
    >
      <Text
        style={[
          styles.paymentFilterText,
          paymentFilter === filter && styles.paymentFilterTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {isOwner && !isCashierMode && (
        <View style={[styles.header, { paddingTop: top }]}>
          <Text style={styles.title}>{t('sales.history')}</Text>
        </View>
      )}

      <View style={styles.filtersContainer}>
        <View style={styles.dateFilters}>
          <DateFilterButton filter="today" label={t('sales.today')} />
          <DateFilterButton filter="week" label={t('sales.thisWeek')} />
          <DateFilterButton filter="month" label={t('sales.thisMonth')} />
          <DateFilterButton filter="all" label="All" />
        </View>
        <View style={styles.paymentFilters}>
          <PaymentFilterButton filter="all" label="All" />
          <PaymentFilterButton filter="cash" label={t('payment.cash')} />
          <PaymentFilterButton filter="card" label={t('payment.card')} />
        </View>
      </View>

      <Card style={styles.summaryCard}>
        <View style={styles.summaryMain}>
          <Text style={styles.summaryLabel}>{t('reports.totalRevenue')}</Text>
          <Text style={styles.summaryValue}>
            {formatCurrency(stats.totalRevenue, store?.currency || 'UZS')}
          </Text>
          <Text style={styles.summaryCount}>
            {stats.totalSales} {t('sales.title').toLowerCase()}
          </Text>
        </View>
        <View style={styles.summaryBreakdown}>
          <View style={styles.breakdownItem}>
            <Icon name="cash" size={24} color={colors.success} />
            <Text style={styles.breakdownValue}>
              {formatCurrency(stats.cashRevenue, store?.currency || 'UZS')}
            </Text>
          </View>
          <View style={styles.breakdownItem}>
            <Icon name="credit-card" size={24} color={colors.primary} />
            <Text style={styles.breakdownValue}>
              {formatCurrency(stats.cardRevenue, store?.currency || 'UZS')}
            </Text>
          </View>
          {stats.pendingCount > 0 && (
            <View style={styles.breakdownItem}>
              <Icon name="clock-outline" size={24} color={colors.warning} />
              <Text style={[styles.breakdownValue, styles.pendingValue]}>
                {stats.pendingCount} pending
              </Text>
            </View>
          )}
        </View>
      </Card>

      {filteredSales.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="chart-bar" size={48} color={colors.textDisabled} />
          <Text style={styles.emptyText}>{t('sales.noSales')}</Text>
        </View>
      ) : (
        <FlatList
          data={filteredSales}
          keyExtractor={item => item.id}
          renderItem={renderSale}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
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
  filtersContainer: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  dateFilters: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  filterButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceVariant,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  filterButtonText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: fontWeight.medium,
  },
  filterButtonTextActive: {
    color: colors.textInverse,
  },
  paymentFilters: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  paymentFilterButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentFilterButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight + '20',
  },
  paymentFilterText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  paymentFilterTextActive: {
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
  summaryCard: {
    margin: spacing.md,
  },
  summaryMain: {
    alignItems: 'center',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.md,
  },
  summaryLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  summaryCount: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  summaryBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  breakdownItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  breakdownValue: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  pendingValue: {
    color: colors.warning,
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
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  saleId: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontFamily: 'monospace',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pendingBadge: {
    backgroundColor: colors.warningLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  pendingText: {
    fontSize: fontSize.xs,
    color: colors.warningDark,
    fontWeight: fontWeight.medium,
  },
  saleBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  saleTotal: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  saleInfo: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  paymentMethod: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  saleFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  saleDate: {
    fontSize: fontSize.xs,
    color: colors.textDisabled,
  },
  cashierName: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
  },
});
