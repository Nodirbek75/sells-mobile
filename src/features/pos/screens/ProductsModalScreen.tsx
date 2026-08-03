import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  colors,
  spacing,
  fontSize,
  fontWeight,
  borderRadius,
} from '../../../constants';
import {
  useSettingsStore,
  useProductStore,
  useCartStore,
  useCategoryStore,
  useAuthStore,
} from '../../../store';
import { Product } from '../../../types';
import { subscribeToCategories } from '../../../services/firebase';
import { ProductGrid } from '../components/ProductGrid';
import { ProductSearchBar } from '../components/ProductSearchBar';

interface ProductsModalScreenProps {
  onClose: () => void;
}

export const ProductsModalScreen: React.FC<ProductsModalScreenProps> = ({
  onClose,
}) => {
  const { t } = useTranslation();
  const { store } = useSettingsStore();
  const { products } = useProductStore();
  const { addItem } = useCartStore();
  const { user } = useAuthStore();
  const { categories, setCategories } = useCategoryStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [multiSelect, setMultiSelect] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!user?.storeId) return;

    const unsubscribe = subscribeToCategories(
      user.storeId,
      fetchedCategories => {
        setCategories(fetchedCategories);
      },
    );

    return () => unsubscribe();
  }, [user?.storeId, setCategories]);

  const activeProducts = useMemo(() => {
    let filtered = products.filter(p => p.isActive);

    if (selectedCategoryId) {
      filtered = filtered.filter(p => p.categoryId === selectedCategoryId);
    }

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
        unitType: product.unitType || 'piece',
      });
      onClose();
    },
    [addItem, onClose],
  );

  const handleAddSelected = useCallback(() => {
    const selectedProducts = products.filter(p => selectedIds.includes(p.id));
    selectedProducts.forEach(product => {
      addItem({
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
        unitType: product.unitType || 'piece',
      });
    });
    setSelectedIds([]);
    setMultiSelect(false);
    onClose();
  }, [selectedIds, products, addItem, onClose]);

  const toggleMultiSelect = useCallback(() => {
    setMultiSelect(prev => !prev);
    if (multiSelect) {
      setSelectedIds([]);
    }
  }, [multiSelect]);

  return (
    <View style={styles.container}>
      <View style={styles.dragHandleContainer}>
        <View style={styles.dragHandle} />
      </View>

      <SafeAreaView edges={['top']} style={styles.headerSafeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('inventory.products')}</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[
                styles.headerButton,
                multiSelect && styles.headerButtonActive,
              ]}
              onPress={toggleMultiSelect}
              activeOpacity={0.7}
            >
              <Icon
                name="checkbox-multiple-marked-outline"
                size={20}
                color={multiSelect ? colors.textInverse : colors.textSecondary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Icon name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <ProductSearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            showScanButton={false}
          />
        </View>

        {categories.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryTabsContainer}
            style={styles.categoryTabs}
          >
            <TouchableOpacity
              style={[
                styles.categoryTab,
                selectedCategoryId === null && styles.categoryTabActive,
              ]}
              onPress={() => setSelectedCategoryId(null)}
              activeOpacity={0.7}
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

            {categories.map(category => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryTab,
                  selectedCategoryId === category.id &&
                    styles.categoryTabActive,
                ]}
                onPress={() => setSelectedCategoryId(category.id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.categoryTabText,
                    selectedCategoryId === category.id &&
                      styles.categoryTabTextActive,
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </SafeAreaView>

      <View style={styles.gridContainer}>
        <ProductGrid
          products={activeProducts}
          currency={store?.currency || 'UZS'}
          onProductPress={handleProductPress}
          multiSelect={multiSelect}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
        />
      </View>

      {multiSelect && selectedIds.length > 0 && (
        <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.addSelectedButton}
              onPress={handleAddSelected}
              activeOpacity={0.8}
            >
              <Icon name="cart-plus" size={22} color={colors.textInverse} />
              <Text style={styles.addSelectedText}>
                {t('pos.addToCart')} ({selectedIds.length})
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      )}
    </View>
  );
};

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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerButtonActive: {
    backgroundColor: colors.primary,
  },
  searchContainer: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  gridContainer: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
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
    color: colors.textInverse,
  },
  footerSafeArea: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footer: {
    padding: spacing.md,
  },
  addSelectedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  addSelectedText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textInverse,
  },
});
