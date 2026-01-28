import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Card, Button } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useSalesStore, useSettingsStore } from '../../../store';
import { formatCurrency, formatDateTime } from '../../../shared/utils';
import { SalesStackScreenProps } from '../../../app/navigation/types';

type RouteProps = SalesStackScreenProps<'SaleDetail'>['route'];

export const SaleDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<RouteProps>();
  const { saleId } = route.params;

  const { getSaleById } = useSalesStore();
  const { store } = useSettingsStore();
  const sale = getSaleById(saleId);

  if (!sale) {
    return (
      <View style={styles.container}>
        <Text>Sale not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.headerCard}>
        <Text style={styles.saleId}>#{sale.id.slice(0, 8)}</Text>
        <Text style={styles.date}>{formatDateTime(sale.createdAt)}</Text>
        <Text
          style={[
            styles.status,
            sale.status === 'pending_sync' && styles.pendingStatus,
          ]}
        >
          {sale.status === 'pending_sync' ? t('sales.pendingSync') : 'Synced'}
        </Text>
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>{t('sales.items')}</Text>
        {sale.items.map((item, index) => (
          <View key={index} style={styles.itemRow}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.productName}</Text>
              <Text style={styles.itemQty}>
                {item.quantity} × {formatCurrency(item.unitPrice, store?.currency || 'UZS')}
              </Text>
            </View>
            <Text style={styles.itemTotal}>
              {formatCurrency(item.total, store?.currency || 'UZS')}
            </Text>
          </View>
        ))}
      </Card>

      <Card style={styles.section}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{t('pos.subtotal')}</Text>
          <Text style={styles.totalValue}>
            {formatCurrency(sale.subtotal, store?.currency || 'UZS')}
          </Text>
        </View>
        {sale.discount > 0 && (
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t('pos.discount')}</Text>
            <Text style={[styles.totalValue, styles.discount]}>
              -{formatCurrency(sale.discount, store?.currency || 'UZS')}
            </Text>
          </View>
        )}
        <View style={[styles.totalRow, styles.grandTotal]}>
          <Text style={styles.grandTotalLabel}>{t('pos.total')}</Text>
          <Text style={styles.grandTotalValue}>
            {formatCurrency(sale.total, store?.currency || 'UZS')}
          </Text>
        </View>
      </Card>

      <Card style={styles.section}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('payment.method')}</Text>
          <Text style={styles.infoValue}>{t(`payment.${sale.paymentMethod}`)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('sales.cashier')}</Text>
          <Text style={styles.infoValue}>{sale.cashierName}</Text>
        </View>
      </Card>

      <View style={styles.actions}>
        <Button
          title={t('payment.shareReceipt')}
          onPress={() => {}}
          variant="outline"
          fullWidth
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerCard: {
    margin: spacing.md,
    alignItems: 'center',
  },
  saleId: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    fontFamily: 'monospace',
  },
  date: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  status: {
    fontSize: fontSize.sm,
    color: colors.success,
    marginTop: spacing.xs,
  },
  pendingStatus: {
    color: colors.warning,
  },
  section: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  itemQty: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  itemTotal: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  totalLabel: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  totalValue: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  discount: {
    color: colors.error,
  },
  grandTotal: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
  },
  grandTotalLabel: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  grandTotalValue: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  infoLabel: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  actions: {
    padding: spacing.md,
  },
});
