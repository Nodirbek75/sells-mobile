import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useSettingsStore, useCartStore } from '../../../store';
import { formatCurrency } from '../../../shared/utils';

export const POSScreen: React.FC = () => {
  const { t } = useTranslation();
  const { store } = useSettingsStore();
  const { items, getTotal } = useCartStore();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('pos.title')}</Text>
        {store && <Text style={styles.storeName}>{store.name}</Text>}
      </View>

      <View style={styles.content}>
        <View style={styles.productsSection}>
          <Text style={styles.sectionTitle}>{t('pos.searchProducts')}</Text>
          <Text style={styles.placeholder}>Product grid will go here</Text>
        </View>

        <View style={styles.cartSection}>
          <Text style={styles.sectionTitle}>{t('pos.cart')}</Text>
          {items.length === 0 ? (
            <View style={styles.emptyCart}>
              <Text style={styles.emptyCartText}>{t('pos.emptyCart')}</Text>
              <Text style={styles.emptyCartHint}>{t('pos.addProducts')}</Text>
            </View>
          ) : (
            <View style={styles.cartContent}>
              <Text style={styles.itemCount}>
                {items.length} items in cart
              </Text>
              <Text style={styles.total}>
                {formatCurrency(getTotal(), store?.currency || 'UZS')}
              </Text>
            </View>
          )}
        </View>
      </View>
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
  storeName: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
  },
  productsSection: {
    flex: 2,
    padding: spacing.md,
  },
  cartSection: {
    flex: 1,
    backgroundColor: colors.surface,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    padding: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  placeholder: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCartText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptyCartHint: {
    fontSize: fontSize.sm,
    color: colors.textDisabled,
    textAlign: 'center',
  },
  cartContent: {
    flex: 1,
  },
  itemCount: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  total: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    marginTop: spacing.md,
  },
});
