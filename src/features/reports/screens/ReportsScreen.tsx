import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Card } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useSalesStore, useSettingsStore } from '../../../store';
import { formatCurrency } from '../../../shared/utils';

export const ReportsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { getTodaySales, getTodayTotal, getTopProducts } = useSalesStore();
  const { store } = useSettingsStore();
  const { top } = useSafeAreaInsets();

  const todaySales = getTodaySales();
  const todayTotal = getTodayTotal();
  const cashSales = todaySales.filter(s => s.paymentMethod === 'cash');
  const cardSales = todaySales.filter(s => s.paymentMethod === 'card');
  const cashTotal = cashSales.reduce((sum, s) => sum + s.total, 0);
  const cardTotal = cardSales.reduce((sum, s) => sum + s.total, 0);
  const averageSale =
    todaySales.length > 0 ? todayTotal / todaySales.length : 0;
  const topProducts = getTopProducts(5);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: top }]}>
        <Text style={styles.title}>{t('reports.title')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>{t('reports.dailySummary')}</Text>

        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>{t('reports.totalSales')}</Text>
            <Text style={styles.statValue}>{todaySales.length}</Text>
          </Card>

          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>{t('reports.totalRevenue')}</Text>
            <Text style={styles.statValuePrimary}>
              {formatCurrency(todayTotal, store?.currency || 'UZS')}
            </Text>
          </Card>

          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>{t('reports.averageSale')}</Text>
            <Text style={styles.statValue}>
              {formatCurrency(averageSale, store?.currency || 'UZS')}
            </Text>
          </Card>
        </View>

        <Text style={styles.sectionTitle}>{t('reports.paymentBreakdown')}</Text>

        <Card style={styles.breakdownCard}>
          <View style={styles.breakdownRow}>
            <View style={styles.breakdownInfo}>
              <Text style={styles.breakdownLabel}>
                {t('reports.cashSales')}
              </Text>
              <Text style={styles.breakdownCount}>
                {cashSales.length} sales
              </Text>
            </View>
            <Text style={styles.breakdownValue}>
              {formatCurrency(cashTotal, store?.currency || 'UZS')}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.breakdownRow}>
            <View style={styles.breakdownInfo}>
              <Text style={styles.breakdownLabel}>
                {t('reports.cardSales')}
              </Text>
              <Text style={styles.breakdownCount}>
                {cardSales.length} sales
              </Text>
            </View>
            <Text style={styles.breakdownValue}>
              {formatCurrency(cardTotal, store?.currency || 'UZS')}
            </Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>{t('reports.topProducts')}</Text>

        <Card style={styles.topProductsCard}>
          {topProducts.length === 0 ? (
            <Text style={styles.placeholder}>{t('reports.noTopProducts')}</Text>
          ) : (
            topProducts.map((product, index) => (
              <View key={product.productId} style={styles.productRow}>
                <View style={styles.productRank}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.productName}</Text>
                  <Text style={styles.productStats}>
                    {product.totalQuantity} {t('reports.units')} •{' '}
                    {product.salesCount} {t('reports.sales')}
                  </Text>
                </View>
                <Text style={styles.productRevenue}>
                  {formatCurrency(
                    product.totalRevenue,
                    store?.currency || 'UZS',
                  )}
                </Text>
              </View>
            ))
          )}
        </Card>
      </ScrollView>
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
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '30%',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  statValue: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  statValuePrimary: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  breakdownCard: {
    padding: 0,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  breakdownInfo: {
    flex: 1,
  },
  breakdownLabel: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  breakdownCount: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  breakdownValue: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  topProductsCard: {
    minHeight: 100,
    padding: 0,
  },
  placeholder: {
    color: colors.textSecondary,
    textAlign: 'center',
    padding: spacing.lg,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  productRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  rankText: {
    color: colors.surface,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  productStats: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  productRevenue: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },
});
