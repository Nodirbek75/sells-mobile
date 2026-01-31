import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Pressable,
  Animated,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../../constants';
import { useSettingsStore, useProductStore, useCartStore, useCategoryStore, useAuthStore } from '../../../store';
import { Product } from '../../../types';
import { formatCurrency } from '../../../shared/utils';
import { subscribeToCategories } from '../../../services/firebase';

interface ProductsModalScreenProps {
  onClose: () => void;
}

interface ProductCardProps {
  item: Product;
  currency: string;
  onPress: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = React.memo(({ item, currency, onPress }) => {
  const { t } = useTranslation();
  const isOutOfStock = item.stockQuantity <= 0;
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (!isOutOfStock) {
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
        speed: 50,
      }).start();
    }
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  return (
    <Pressable
      onPress={() => !isOutOfStock && onPress(item)}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isOutOfStock}
    >
      <Animated.View
        style={[
          styles.productCard,
          isOutOfStock && styles.productCardDisabled,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Text style={styles.productName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.productPrice}>
          {formatCurrency(item.price, currency as any)}
        </Text>
        {isOutOfStock ? (
          <Text style={styles.outOfStock}>{t('inventory.outOfStock')}</Text>
        ) : (
          <Text style={styles.stock}>
            {t('inventory.stock')}: {item.stockQuantity}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
});

export const ProductsModalScreen: React.FC<ProductsModalScreenProps> = ({ onClose }) => {
  const { t } = useTranslation();
  const { store } = useSettingsStore();
  const { products } = useProductStore();
  const { addItem } = useCartStore();
  const { user } = useAuthStore();
  const { categories, setCategories } = useCategoryStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  // Subscribe to categories from Firebase
  useEffect(() => {
    if (!user?.storeId) return;

    const unsubscribe = subscribeToCategories(user.storeId, (fetchedCategories) => {
      setCategories(fetchedCategories);
    });

    return () => unsubscribe();
  }, [user?.storeId, setCategories]);

  const activeProducts = useMemo(() => {
    let filtered = products.filter(p => p.isActive);

    // Filter by category
    if (selectedCategoryId) {
      filtered = filtered.filter(p => p.categoryId === selectedCategoryId);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.name.toLowerCase().includes(query) ||
          p.barcode?.toLowerCase().includes(query),
      );
    }

    return filtered;
  }, [products, searchQuery, selectedCategoryId]);

  const handleProductPress = useCallback(
    (product: Product) => {
      addItem({
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
      });
      // Close modal after adding product
      onClose();
    },
    [addItem, onClose],
  );

  const renderProduct = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard
        item={item}
        currency={store?.currency || 'UZS'}
        onPress={handleProductPress}
      />
    ),
    [store?.currency, handleProductPress],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  return (
    <View style={styles.container}>
      {/* Drag Handle */}
      <View style={styles.dragHandleContainer}>
        <View style={styles.dragHandle} />
      </View>

      {/* Header */}
      <SafeAreaView edges={['top']} style={styles.headerSafeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('inventory.products')}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder={t('pos.searchProducts')}
            placeholderTextColor={colors.textDisabled}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Category Tabs */}
        {categories.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryTabsContainer}
            style={styles.categoryTabs}
          >
            {/* All Categories Tab */}
            <TouchableOpacity
              style={[
                styles.categoryTab,
                selectedCategoryId === null && styles.categoryTabActive,
              ]}
              onPress={() => setSelectedCategoryId(null)}
            >
              <Text
                style={[
                  styles.categoryTabText,
                  selectedCategoryId === null && styles.categoryTabTextActive,
                ]}
              >
                {t('inventory.allCategories')}
              </Text>
            </TouchableOpacity>

            {/* Individual Category Tabs */}
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryTab,
                  selectedCategoryId === category.id && styles.categoryTabActive,
                ]}
                onPress={() => setSelectedCategoryId(category.id)}
              >
                <Text
                  style={[
                    styles.categoryTabText,
                    selectedCategoryId === category.id && styles.categoryTabTextActive,
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </SafeAreaView>

      {/* Products Grid */}
      <FlatList
        data={activeProducts}
        renderItem={renderProduct}
        keyExtractor={keyExtractor}
        numColumns={3}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{t('inventory.products')}</Text>
          </View>
        }
      />
    </View>
  );
};

const { width } = Dimensions.get('window');
const cardWidth = (width - spacing.md * 2 - spacing.sm * 2) / 3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  dragHandleContainer: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
  },
  headerSafeArea: {
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  searchContainer: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  searchInput: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  listContainer: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  row: {
    justifyContent: 'flex-start',
    gap: spacing.sm,
  },
  productCard: {
    width: cardWidth,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  productCardDisabled: {
    opacity: 0.5,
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
  stock: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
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
  },
  // Category tabs styles
  categoryTabs: {
    maxHeight: 44,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  categoryTabsContainer: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  categoryTab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceVariant,
  },
  categoryTabActive: {
    backgroundColor: colors.primary,
  },
  categoryTabText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  categoryTabTextActive: {
    color: colors.surface,
  },
});
