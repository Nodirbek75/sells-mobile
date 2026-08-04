import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { CartItem as CartItemType, Currency } from '../../../types';
import {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
} from '../../../constants';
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
        <View style={styles.titleRow}>
          <Icon name="cart-outline" size={20} color={colors.textPrimary} />
          <Text style={styles.title}>{t('pos.cart')}</Text>
          {hasItems && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{items.length}</Text>
            </View>
          )}
        </View>
        {hasItems && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={onClearCart}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Icon name="delete-outline" size={24} color={colors.error} />
          </TouchableOpacity>
        )}
      </View>

      {hasItems ? (
        <>
          <ScrollView
            style={styles.itemsList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.itemsListContent}
          >
            {items.map(item => (
              <CartItemComponent
                key={item.productId}
                item={item}
                currency={currency}
                onIncrement={() =>
                  onUpdateQuantity(item.productId, item.quantity + 1)
                }
                onDecrement={() =>
                  onUpdateQuantity(item.productId, item.quantity - 1)
                }
                onRemove={() => onRemoveItem(item.productId)}
                onSetQuantity={(qty) => onUpdateQuantity(item.productId, qty)}
              />
            ))}
          </ScrollView>

          <View style={styles.summary}>
            {discount > 0 && (
              <>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{t('pos.subtotal')}</Text>
                  <Text style={styles.summaryValue}>
                    {formatCurrency(subtotal, currency)}
                  </Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{t('pos.discount')}</Text>
                  <Text style={[styles.summaryValue, styles.discountValue]}>
                    -{formatCurrency(discount, currency)}
                  </Text>
                </View>

                <View style={styles.divider} />
              </>
            )}

            <View style={styles.totalRow}>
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
          <View style={styles.emptyIconContainer}>
            <Icon name="cart-off" size={40} color={colors.textDisabled} />
          </View>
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
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    color: colors.textInverse,
  },
  clearButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceVariant,
  },
  itemsList: {
    flex: 1,
  },
  itemsListContent: {
    paddingBottom: spacing.sm,
  },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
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
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptyHint: {
    fontSize: fontSize.sm,
    color: colors.textDisabled,
    textAlign: 'center',
  },
});
