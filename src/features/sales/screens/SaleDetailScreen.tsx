import React, { useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Card, Button } from '../../../shared/components';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../../../constants';
import { useSalesStore, useSettingsStore } from '../../../store';
import { formatCurrency, formatDateTime } from '../../../shared/utils';
import { shareReceipt } from '../../../services/receipt/receiptGenerator';
import { SalesStackScreenProps } from '../../../app/navigation/types';

type RouteProps = SalesStackScreenProps<'SaleDetail'>['route'];

export const SaleDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<RouteProps>();
  const { saleId } = route.params;

  const { getSaleById } = useSalesStore();
  const { store } = useSettingsStore();
  const sale = getSaleById(saleId);

  const handleShareReceipt = useCallback(async () => {
    if (!sale || !store) return;

    try {
      await shareReceipt({ sale, store });
    } catch (error) {
      Alert.alert(t('common.error'), 'Failed to share receipt');
    }
  }, [sale, store, t]);

  if (!sale) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>❌</Text>
          <Text style={styles.errorText}>Sale not found</Text>
        </View>
      </View>
    );
  }

  const currency = store?.currency || 'UZS';

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.headerCard}>
        <View style={styles.headerTop}>
          <Text style={styles.saleId}>#{sale.id.slice(0, 8)}</Text>
          {sale.status === 'pending_sync' ? (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>{t('sales.pendingSync')}</Text>
            </View>
          ) : (
            <View style={styles.syncedBadge}>
              <Text style={styles.syncedText}>Synced</Text>
            </View>
          )}
        </View>
        <Text style={styles.headerTotal}>
          {formatCurrency(sale.total, currency)}
        </Text>
        <Text style={styles.headerDate}>{formatDateTime(sale.createdAt)}</Text>
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>{t('sales.items')}</Text>
        {sale.items.map((item, index) => (
          <View
            key={index}
            style={[
              styles.itemRow,
              index < sale.items.length - 1 && styles.itemBorder,
            ]}
          >
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.productName}</Text>
              <Text style={styles.itemQty}>
                {item.quantity} × {formatCurrency(item.unitPrice, currency)}
              </Text>
              {item.discount > 0 && (
                <Text style={styles.itemDiscount}>
                  Discount: -{formatCurrency(item.discount, currency)}
                </Text>
              )}
            </View>
            <Text style={styles.itemTotal}>
              {formatCurrency(item.total, currency)}
            </Text>
          </View>
        ))}
      </Card>

      <Card style={styles.section}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{t('pos.subtotal')}</Text>
          <Text style={styles.totalValue}>
            {formatCurrency(sale.subtotal, currency)}
          </Text>
        </View>
        {sale.discount > 0 && (
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t('pos.discount')}</Text>
            <Text style={[styles.totalValue, styles.discountValue]}>
              -{formatCurrency(sale.discount, currency)}
            </Text>
          </View>
        )}
        <View style={[styles.totalRow, styles.grandTotalRow]}>
          <Text style={styles.grandTotalLabel}>{t('pos.total')}</Text>
          <Text style={styles.grandTotalValue}>
            {formatCurrency(sale.total, currency)}
          </Text>
        </View>
      </Card>

      <Card style={styles.section}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('payment.method')}</Text>
          <View style={styles.paymentBadge}>
            <Text style={styles.paymentIcon}>
              {sale.paymentMethod === 'cash' ? '💵' : '💳'}
            </Text>
            <Text style={styles.infoValue}>{t(`payment.${sale.paymentMethod}`)}</Text>
          </View>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('sales.cashier')}</Text>
          <Text style={styles.infoValue}>{sale.cashierName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('sales.date')}</Text>
          <Text style={styles.infoValue}>{formatDateTime(sale.createdAt)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Device ID</Text>
          <Text style={[styles.infoValue, styles.deviceId]}>{sale.deviceId.slice(0, 8)}</Text>
        </View>
      </Card>

      <View style={styles.actions}>
        <Button
          title={t('payment.shareReceipt')}
          onPress={handleShareReceipt}
          fullWidth
          size="lg"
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
  },
  headerCard: {
    margin: spacing.md,
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  saleId: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    fontFamily: 'monospace',
  },
  pendingBadge: {
    backgroundColor: colors.warningLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  pendingText: {
    fontSize: fontSize.xs,
    color: colors.warningDark,
    fontWeight: fontWeight.medium,
  },
  syncedBadge: {
    backgroundColor: colors.successLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  syncedText: {
    fontSize: fontSize.xs,
    color: colors.successDark,
    fontWeight: fontWeight.medium,
  },
  headerTotal: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  headerDate: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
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
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  itemInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  itemName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  itemQty: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  itemDiscount: {
    fontSize: fontSize.xs,
    color: colors.success,
    marginTop: spacing.xs,
  },
  itemTotal: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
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
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  discountValue: {
    color: colors.success,
  },
  grandTotalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.sm,
    paddingTop: spacing.md,
  },
  grandTotalLabel: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  grandTotalValue: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  infoLabel: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  paymentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  paymentIcon: {
    fontSize: fontSize.md,
  },
  deviceId: {
    fontFamily: 'monospace',
    color: colors.textSecondary,
  },
  actions: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
});
