import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Button, Card } from '../../../shared/components';
import {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
} from '../../../constants';
import { useProductStore, useSettingsStore } from '../../../store';
import { formatCurrency } from '../../../shared/utils';
import { Product } from '../../../types';
import { LowStockAlert } from '../components';

type FilterType = 'all' | 'active' | 'lowStock' | 'outOfStock';

export const InventoryScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { products } = useProductStore();
  const { store } = useSettingsStore();
  const { top } = useSafeAreaInsets();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const lowStockProducts = useMemo(
    () =>
      products.filter(
        p => p.isActive && p.stockQuantity <= p.lowStockThreshold,
      ),
    [products],
  );

  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.name.toLowerCase().includes(query) ||
          p.barcode?.toLowerCase().includes(query),
      );
    }

    // Apply filter
    switch (filter) {
      case 'active':
        filtered = filtered.filter(p => p.isActive);
        break;
      case 'lowStock':
        filtered = filtered.filter(
          p =>
            p.isActive &&
            p.stockQuantity <= p.lowStockThreshold &&
            p.stockQuantity > 0,
        );
        break;
      case 'outOfStock':
        filtered = filtered.filter(p => p.stockQuantity <= 0);
        break;
    }

    return filtered;
  }, [products, searchQuery, filter]);

  const renderProduct = ({ item }: { item: Product }) => {
    const isOutOfStock = item.stockQuantity <= 0;
    const isLowStock =
      item.stockQuantity > 0 && item.stockQuantity <= item.lowStockThreshold;

    return (
      <Card
        style={styles.productCard}
        onPress={() =>
          navigation.navigate('ProductForm', { productId: item.id })
        }
      >
        <View style={styles.productMain}>
          <View style={styles.productInfo}>
            <View style={styles.nameRow}>
              <Text
                style={[
                  styles.productName,
                  !item.isActive && styles.inactiveText,
                ]}
                numberOfLines={1}
              >
                {item.name}
              </Text>
              {!item.isActive && (
                <View style={styles.inactiveBadge}>
                  <Text style={styles.inactiveBadgeText}>
                    {t('inventory.inactive')}
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.productPrice}>
              {formatCurrency(item.price, store?.currency || 'UZS')}
            </Text>
            {item.barcode && <Text style={styles.barcode}>{item.barcode}</Text>}
          </View>
          <View style={styles.stockInfo}>
            <Text
              style={[
                styles.stockText,
                isLowStock && styles.lowStockText,
                isOutOfStock && styles.outOfStockText,
              ]}
            >
              {item.stockQuantity}
            </Text>
            <Text style={styles.stockLabel}>{t('inventory.stock')}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.adjustButton}
          onPress={() =>
            navigation.navigate('StockAdjustment', { productId: item.id })
          }
        >
          <Text style={styles.adjustButtonText}>
            {t('inventory.adjustStock')}
          </Text>
        </TouchableOpacity>
      </Card>
    );
  };

  const FilterButton: React.FC<{
    type: FilterType;
    label: string;
    count?: number;
  }> = ({ type, label, count }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        filter === type && styles.filterButtonActive,
      ]}
      onPress={() => setFilter(type)}
    >
      <Text
        style={[
          styles.filterButtonText,
          filter === type && styles.filterButtonTextActive,
        ]}
      >
        {label}
        {count !== undefined && count > 0 && ` (${count})`}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: top }]}>
        <Text style={styles.title}>{t('inventory.title')}</Text>
        <Button
          title={t('inventory.addProduct')}
          onPress={() => navigation.navigate('ProductForm', {})}
          size="sm"
        />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder={t('common.search')}
            placeholderTextColor={colors.textDisabled}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearButton}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.filtersContainer}>
        <FilterButton
          type="all"
          label={t('inventory.products')}
          count={products.length}
        />
        <FilterButton type="active" label={t('inventory.active')} />
        <FilterButton
          type="lowStock"
          label={t('inventory.lowStock')}
          count={lowStockProducts.filter(p => p.stockQuantity > 0).length}
        />
        <FilterButton
          type="outOfStock"
          label={t('inventory.outOfStock')}
          count={products.filter(p => p.stockQuantity <= 0).length}
        />
      </View>

      {products.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyText}>No products yet</Text>
          <Text style={styles.emptyHint}>
            Add your first product to get started
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={item => item.id}
          renderItem={renderProduct}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            filter === 'all' && lowStockProducts.length > 0 ? (
              <View style={styles.alertContainer}>
                <LowStockAlert
                  products={lowStockProducts}
                  currency={store?.currency || 'UZS'}
                  maxItems={3}
                />
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.noResults}>
              <Text style={styles.noResultsText}>No products found</Text>
            </View>
          }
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  searchContainer: {
    padding: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.sm,
    height: 40,
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  clearButton: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    padding: spacing.xs,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    fontWeight: fontWeight.medium,
  },
  filterButtonTextActive: {
    color: colors.textInverse,
  },
  list: {
    padding: spacing.md,
  },
  alertContainer: {
    marginBottom: spacing.md,
  },
  productCard: {
    marginBottom: spacing.sm,
  },
  productMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  productInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  productName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
    flex: 1,
  },
  inactiveText: {
    color: colors.textDisabled,
  },
  inactiveBadge: {
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  inactiveBadgeText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  productPrice: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
  barcode: {
    fontSize: fontSize.xs,
    color: colors.textDisabled,
    marginTop: spacing.xs,
    fontFamily: 'monospace',
  },
  stockInfo: {
    alignItems: 'center',
    marginLeft: spacing.md,
  },
  stockText: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  lowStockText: {
    color: colors.warning,
  },
  outOfStockText: {
    color: colors.error,
  },
  stockLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  adjustButton: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  adjustButtonText: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptyHint: {
    fontSize: fontSize.sm,
    color: colors.textDisabled,
  },
  noResults: {
    padding: spacing.xxl,
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
});
