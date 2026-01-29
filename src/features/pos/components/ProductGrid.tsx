import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Product, Currency } from '../../../types';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../../../constants';
import { formatCurrency } from '../../../shared/utils';

interface ProductGridProps {
  products: Product[];
  currency: Currency;
  onProductPress: (product: Product) => void;
  numColumns?: number;
}

const { width } = Dimensions.get('window');

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  currency,
  onProductPress,
  numColumns = 3,
}) => {
  const { t } = useTranslation();

  const renderProduct = ({ item }: { item: Product }) => {
    const isOutOfStock = item.stockQuantity <= 0;
    const isLowStock = item.stockQuantity > 0 && item.stockQuantity <= item.lowStockThreshold;

    return (
      <TouchableOpacity
        style={[
          styles.productCard,
          isOutOfStock && styles.productCardDisabled,
        ]}
        onPress={() => !isOutOfStock && onProductPress(item)}
        disabled={isOutOfStock}
        activeOpacity={0.7}
      >
        <View style={styles.productContent}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.productPrice}>
            {formatCurrency(item.price, currency)}
          </Text>
          <View style={styles.stockContainer}>
            {isOutOfStock ? (
              <Text style={styles.outOfStock}>{t('inventory.outOfStock')}</Text>
            ) : isLowStock ? (
              <Text style={styles.lowStock}>
                {t('inventory.stock')}: {item.stockQuantity}
              </Text>
            ) : (
              <Text style={styles.stock}>
                {t('inventory.stock')}: {item.stockQuantity}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>{t('inventory.products')}</Text>
      <Text style={styles.emptyHint}>{t('inventory.addProduct')}</Text>
    </View>
  );

  return (
    <FlatList
      data={products}
      renderItem={renderProduct}
      keyExtractor={(item) => item.id}
      numColumns={numColumns}
      contentContainerStyle={styles.listContainer}
      columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={renderEmptyState}
    />
  );
};

const styles = StyleSheet.create({
  listContainer: {
    paddingVertical: spacing.sm,
    flexGrow: 1,
  },
  row: {
    justifyContent: 'flex-start',
    gap: spacing.sm,
  },
  productCard: {
    flex: 1,
    maxWidth: (width - spacing.md * 2 - spacing.sm * 2) / 3,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  productCardDisabled: {
    opacity: 0.5,
  },
  productContent: {
    padding: spacing.sm,
  },
  productName: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    minHeight: 36,
  },
  productPrice: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  stockContainer: {
    marginTop: spacing.xs,
  },
  stock: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  lowStock: {
    fontSize: fontSize.xs,
    color: colors.warning,
    fontWeight: fontWeight.medium,
  },
  outOfStock: {
    fontSize: fontSize.xs,
    color: colors.error,
    fontWeight: fontWeight.medium,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptyHint: {
    fontSize: fontSize.sm,
    color: colors.textDisabled,
  },
});
