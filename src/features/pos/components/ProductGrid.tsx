import React, { memo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Product, Currency } from '../../../types';
import {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
} from '../../../constants';
import { formatCurrency } from '../../../shared/utils';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const NUM_COLUMNS = 3;
const GRID_GAP = spacing.sm;
const CARD_WIDTH =
  (SCREEN_WIDTH - spacing.md * 2 - GRID_GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

interface ProductCardProps {
  item: Product;
  currency: Currency;
  onPress: (product: Product) => void;
  isSelected?: boolean;
}

const ProductCard = memo<ProductCardProps>(
  ({ item, currency, onPress, isSelected = false }) => {
    const { t } = useTranslation();
    const isOutOfStock = item.stockQuantity <= 0;
    const isLowStock =
      item.stockQuantity > 0 && item.stockQuantity <= item.lowStockThreshold;

    return (
      <TouchableOpacity
        style={[
          styles.card,
          isOutOfStock && styles.cardDisabled,
          isSelected && styles.cardSelected,
        ]}
        onPress={() => onPress(item)}
        disabled={isOutOfStock}
        activeOpacity={0.7}
      >
        <Text style={styles.name} numberOfLines={2}>
          {item.name}
        </Text>

        <Text style={styles.price}>{formatCurrency(item.price, currency)}</Text>

        <View style={styles.stockBadge}>
          {isOutOfStock ? (
            <Text style={styles.stockOutText}>{t('inventory.outOfStock')}</Text>
          ) : (
            <Text style={[styles.stockText, isLowStock && styles.stockLowText]}>
              {item.stockQuantity}{' '}
              {item.unitType === 'kg'
                ? 'kg'
                : t('inventory.stock').toLowerCase()}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  },
);

interface ProductGridProps {
  products: Product[];
  currency: Currency;
  onProductPress: (product: Product) => void;
  numColumns?: number;
  multiSelect?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = memo(
  ({
    products,
    currency,
    onProductPress,
    numColumns = NUM_COLUMNS,
    multiSelect = false,
    selectedIds = [],
    onSelectionChange,
  }) => {
    const { t } = useTranslation();

    const handleProductPress = useCallback(
      (product: Product) => {
        if (multiSelect && onSelectionChange) {
          const isSelected = selectedIds.includes(product.id);
          if (isSelected) {
            onSelectionChange(selectedIds.filter(id => id !== product.id));
          } else {
            onSelectionChange([...selectedIds, product.id]);
          }
        } else {
          onProductPress(product);
        }
      },
      [multiSelect, selectedIds, onSelectionChange, onProductPress],
    );

    const renderProduct = useCallback(
      ({ item }: { item: Product }) => (
        <ProductCard
          item={item}
          currency={currency}
          onPress={handleProductPress}
          isSelected={selectedIds.includes(item.id)}
        />
      ),
      [currency, handleProductPress, selectedIds],
    );

    const keyExtractor = useCallback((item: Product) => item.id, []);

    const renderEmptyState = useCallback(
      () => (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Icon
              name="package-variant-closed"
              size={48}
              color={colors.textDisabled}
            />
          </View>
          <Text style={styles.emptyTitle}>{t('inventory.products')}</Text>
          <Text style={styles.emptySubtitle}>{t('inventory.addProduct')}</Text>
        </View>
      ),
      [t],
    );

    return (
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={keyExtractor}
        numColumns={numColumns}
        contentContainerStyle={styles.list}
        columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        extraData={selectedIds}
      />
    );
  },
);

const styles = StyleSheet.create({
  list: {
    paddingVertical: spacing.sm,
    flexGrow: 1,
  },
  row: {
    gap: GRID_GAP,
    marginBottom: GRID_GAP,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardDisabled: {
    opacity: 0.4,
  },
  cardSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: colors.surfaceVariant,
  },
  name: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
    height: 40,
    lineHeight: 20,
  },
  price: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  stockBadge: {
    marginTop: spacing.sm,
  },
  stockText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  stockLowText: {
    color: colors.warning,
  },
  stockOutText: {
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
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: fontSize.sm,
    color: colors.textDisabled,
  },
});
