import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Product, Currency } from '../../../types';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../../../constants';
import { formatCurrency } from '../../../shared/utils';

interface LowStockAlertProps {
  products: Product[];
  currency: Currency;
  onProductPress?: (product: Product) => void;
  maxItems?: number;
  showHeader?: boolean;
}

export const LowStockAlert: React.FC<LowStockAlertProps> = ({
  products,
  currency,
  onProductPress,
  maxItems = 5,
  showHeader = true,
}) => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();

  if (products.length === 0) {
    return null;
  }

  const displayProducts = products.slice(0, maxItems);
  const hasMore = products.length > maxItems;

  const handlePress = (product: Product) => {
    if (onProductPress) {
      onProductPress(product);
    } else {
      navigation.navigate('Inventory', {
        screen: 'StockAdjustment',
        params: { productId: product.id },
      });
    }
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const isOutOfStock = item.stockQuantity <= 0;

    return (
      <TouchableOpacity
        style={styles.productItem}
        onPress={() => handlePress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.productPrice}>
            {formatCurrency(item.price, currency)}
          </Text>
        </View>
        <View style={styles.stockInfo}>
          <Text
            style={[
              styles.stockBadge,
              isOutOfStock ? styles.outOfStockBadge : styles.lowStockBadge,
            ]}
          >
            {isOutOfStock ? t('inventory.outOfStock') : `${item.stockQuantity} ${t('inventory.stock').toLowerCase()}`}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {showHeader && (
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.warningIcon}>⚠️</Text>
            <Text style={styles.title}>{t('inventory.lowStockAlert')}</Text>
          </View>
          <Text style={styles.count}>{products.length}</Text>
        </View>
      )}

      <FlatList
        data={displayProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      {hasMore && (
        <TouchableOpacity
          style={styles.viewAllButton}
          onPress={() => navigation.navigate('Inventory')}
        >
          <Text style={styles.viewAllText}>
            View all {products.length} items
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

interface LowStockBannerProps {
  count: number;
  onPress: () => void;
}

export const LowStockBanner: React.FC<LowStockBannerProps> = ({
  count,
  onPress,
}) => {
  const { t } = useTranslation();

  if (count === 0) {
    return null;
  }

  return (
    <TouchableOpacity style={styles.banner} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.bannerContent}>
        <Text style={styles.bannerIcon}>⚠️</Text>
        <Text style={styles.bannerText}>
          {count} {count === 1 ? 'product' : 'products'} {t('inventory.lowStock').toLowerCase()}
        </Text>
      </View>
      <Text style={styles.bannerArrow}>→</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.warningLight,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.warningLight,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  warningIcon: {
    fontSize: fontSize.md,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.warningDark,
  },
  count: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.warningDark,
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  productInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  productName: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  productPrice: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  stockInfo: {
    alignItems: 'flex-end',
  },
  stockBadge: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  lowStockBadge: {
    backgroundColor: colors.warningLight,
    color: colors.warningDark,
  },
  outOfStockBadge: {
    backgroundColor: colors.errorLight,
    color: colors.errorDark,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  viewAllButton: {
    padding: spacing.md,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  viewAllText: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.warningLight,
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  bannerIcon: {
    fontSize: fontSize.md,
  },
  bannerText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.warningDark,
  },
  bannerArrow: {
    fontSize: fontSize.lg,
    color: colors.warningDark,
  },
});
