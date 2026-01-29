import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { CartItem as CartItemType, Currency } from '../../../types';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../../../constants';
import { formatCurrency } from '../../../shared/utils';
import { CartItemComponent } from './CartItem';
import { Button } from '../../../shared/components';

interface CartProps {
  items: CartItemType[];
  currency: Currency;
  subtotal: number;
  discount: number;
  total: number;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
  onClearCart: () => void;
}

export const Cart: React.FC<CartProps> = ({
  items,
  currency,
  subtotal,
  discount,
  total,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onClearCart,
}) => {
  const { t } = useTranslation();
  const hasItems = items.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('pos.cart')}</Text>
        {hasItems && (
          <TouchableOpacity onPress={onClearCart}>
            <Text style={styles.clearText}>{t('pos.clearCart')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {hasItems ? (
        <>
          <ScrollView style={styles.itemsList} showsVerticalScrollIndicator={false}>
            {items.map((item) => (
              <CartItemComponent
                key={item.productId}
                item={item}
                currency={currency}
                onIncrement={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                onDecrement={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                onRemove={() => onRemoveItem(item.productId)}
              />
            ))}
          </ScrollView>

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('pos.subtotal')}</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(subtotal, currency)}
              </Text>
            </View>

            {discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{t('pos.discount')}</Text>
                <Text style={[styles.summaryValue, styles.discountValue]}>
                  -{formatCurrency(discount, currency)}
                </Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>{t('pos.total')}</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(total, currency)}
              </Text>
            </View>
          </View>

          <Button
            title={t('pos.checkout')}
            onPress={onCheckout}
            size="lg"
            fullWidth
          />
        </>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyText}>{t('pos.emptyCart')}</Text>
          <Text style={styles.emptyHint}>{t('pos.addProducts')}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  clearText: {
    fontSize: fontSize.sm,
    color: colors.error,
  },
  itemsList: {
    flex: 1,
    marginBottom: spacing.md,
  },
  summary: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  summaryLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  discountValue: {
    color: colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  totalLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  totalValue: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptyHint: {
    fontSize: fontSize.sm,
    color: colors.textDisabled,
    textAlign: 'center',
  },
});
