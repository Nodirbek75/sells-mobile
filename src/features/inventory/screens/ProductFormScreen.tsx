import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Alert, TouchableOpacity, Modal } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button, Input, Card } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useProductStore, useAuthStore, useCategoryStore } from '../../../store';
import { InventoryStackScreenProps } from '../../../app/navigation/types';
import { v4 as uuidv4 } from 'uuid';
import { createProduct, updateProduct as updateFirebaseProduct, createCategory, subscribeToCategories } from '../../../services/firebase';
import { BarcodeScanner } from '../../pos/components';
import { Category, UnitType } from '../../../types';

type RouteProps = InventoryStackScreenProps<'ProductForm'>['route'];

export const ProductFormScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteProps>();
  const { productId } = route.params || {};

  const { user } = useAuthStore();
  const { products, addProduct, updateProduct, getProductById } = useProductStore();
  const { categories, setCategories, addCategory } = useCategoryStore();
  const existingProduct = productId
    ? products.find((p) => p.id === productId)
    : undefined;

  const [name, setName] = useState(existingProduct?.name || '');
  const [barcode, setBarcode] = useState(existingProduct?.barcode || '');
  const [price, setPrice] = useState(existingProduct?.price?.toString() || '');
  const [stock, setStock] = useState(existingProduct?.stockQuantity?.toString() || '0');
  const [lowStockThreshold, setLowStockThreshold] = useState(
    existingProduct?.lowStockThreshold?.toString() || '10'
  );
  const [unitType, setUnitType] = useState<UnitType>(existingProduct?.unitType || 'piece');
  const [isActive, setIsActive] = useState(existingProduct?.isActive ?? true);
  const [categoryId, setCategoryId] = useState<string | undefined>(existingProduct?.categoryId);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showNewCategoryModal, setShowNewCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  // Subscribe to categories from Firebase
  useEffect(() => {
    if (!user?.storeId) return;

    const unsubscribe = subscribeToCategories(user.storeId, (fetchedCategories) => {
      setCategories(fetchedCategories);
    });

    return () => unsubscribe();
  }, [user?.storeId, setCategories]);

  const selectedCategory = useMemo(() => {
    return categories.find((c) => c.id === categoryId);
  }, [categories, categoryId]);

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    if (!user?.storeId) return;

    setIsCreatingCategory(true);
    try {
      const newCategory: Category = {
        id: uuidv4(),
        storeId: user.storeId,
        name: newCategoryName.trim(),
        order: categories.length,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await createCategory(user.storeId, newCategory);
      addCategory(newCategory);
      setCategoryId(newCategory.id);
      setNewCategoryName('');
      setShowNewCategoryModal(false);
      setShowCategoryPicker(false);
    } catch (error: any) {
      console.error('Error creating category:', error);
      Alert.alert(t('common.error'), error.message || 'Failed to create category');
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const handleBarcodeScan = (scannedBarcode: string) => {
    setBarcode(scannedBarcode);
    setShowScanner(false);
  };

  const handleSave = async () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = t('validation.required');
    if (!price || parseFloat(price) <= 0) newErrors.price = t('validation.invalidPrice');
    if (isNaN(parseFloat(stock)) || parseFloat(stock) < 0) {
      newErrors.stock = t('validation.invalidQuantity');
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const storeId = user?.storeId || '';
      const stockValue = unitType === 'kg' ? parseFloat(stock) : parseInt(stock);
      const productData = {
        name: name.trim(),
        barcode: barcode.trim() || undefined,
        price: parseFloat(price),
        unitType,
        stockQuantity: stockValue,
        lowStockThreshold: parseInt(lowStockThreshold) || 10,
        isActive,
        categoryId: categoryId || undefined,
      };

      if (existingProduct) {
        // Update in Firebase (real-time sync will update local store)
        await updateFirebaseProduct(storeId, existingProduct.id, productData);
      } else {
        const newProduct = {
          id: uuidv4(),
          storeId,
          ...productData,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        // Create in Firebase (real-time sync will update local store)
        await createProduct(storeId, newProduct);
      }

      navigation.goBack();
    } catch (error: any) {
      console.error('Error saving product:', error);
      Alert.alert('Error', error.message || 'Failed to save product');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Input
        label={t('inventory.productName')}
        value={name}
        onChangeText={setName}
        error={errors.name}
        placeholder="Enter product name"
      />

      <View style={styles.barcodeRow}>
        <View style={styles.barcodeInputContainer}>
          <Input
            label={t('inventory.barcode')}
            value={barcode}
            onChangeText={setBarcode}
            placeholder="Scan or enter barcode (optional)"
          />
        </View>
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => setShowScanner(true)}
        >
          <Text style={styles.scanButtonText}>{t('pos.scanBarcode')}</Text>
        </TouchableOpacity>
      </View>

      <Input
        label={t('inventory.price')}
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
        error={errors.price}
        placeholder="0"
      />

      {/* Category Selector */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>{t('inventory.category')}</Text>
        <TouchableOpacity
          style={styles.categorySelector}
          onPress={() => setShowCategoryPicker(true)}
        >
          <Text style={[styles.categorySelectorText, !selectedCategory && styles.placeholder]}>
            {selectedCategory?.name || t('inventory.selectCategory')}
          </Text>
          <Icon name="chevron-down" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Unit Type Selector */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>{t('inventory.unitType')}</Text>
        <View style={styles.unitTypeRow}>
          <TouchableOpacity
            style={[styles.unitTypeButton, unitType === 'piece' && styles.unitTypeButtonActive]}
            onPress={() => setUnitType('piece')}
          >
            <Text style={[styles.unitTypeText, unitType === 'piece' && styles.unitTypeTextActive]}>
              {t('inventory.piece')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.unitTypeButton, unitType === 'kg' && styles.unitTypeButtonActive]}
            onPress={() => setUnitType('kg')}
          >
            <Text style={[styles.unitTypeText, unitType === 'kg' && styles.unitTypeTextActive]}>
              {t('inventory.kg')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Input
        label={`${t('inventory.stock')}${unitType === 'kg' ? ' (kg)' : ''}`}
        value={stock}
        onChangeText={setStock}
        keyboardType={unitType === 'kg' ? 'decimal-pad' : 'numeric'}
        error={errors.stock}
        placeholder="0"
      />

      <Input
        label={t('inventory.lowStockAlert')}
        value={lowStockThreshold}
        onChangeText={setLowStockThreshold}
        keyboardType="numeric"
        hint="Alert when stock falls below this number"
        placeholder="10"
      />

      <Card variant="outlined" style={styles.switchCard}>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t('inventory.active')}</Text>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: colors.border, true: colors.primaryLight }}
            thumbColor={isActive ? colors.primary : colors.surface}
          />
        </View>
      </Card>

      <Button
        title={t('common.save')}
        onPress={handleSave}
        loading={isSubmitting}
        fullWidth
        size="lg"
      />
      </ScrollView>

      <Modal
        visible={showScanner}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowScanner(false)}
      >
        <BarcodeScanner
          onScan={handleBarcodeScan}
          onClose={() => setShowScanner(false)}
        />
      </Modal>

      {/* Category Picker Modal */}
      <Modal
        visible={showCategoryPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('inventory.selectCategory')}</Text>
              <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                <Icon name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.categoryList}>
              {/* No Category Option */}
              <TouchableOpacity
                style={[styles.categoryItem, !categoryId && styles.categoryItemSelected]}
                onPress={() => {
                  setCategoryId(undefined);
                  setShowCategoryPicker(false);
                }}
              >
                <Text style={[styles.categoryItemText, !categoryId && styles.categoryItemTextSelected]}>
                  {t('inventory.noCategory')}
                </Text>
                {!categoryId && <Icon name="check" size={20} color={colors.primary} />}
              </TouchableOpacity>

              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[styles.categoryItem, categoryId === category.id && styles.categoryItemSelected]}
                  onPress={() => {
                    setCategoryId(category.id);
                    setShowCategoryPicker(false);
                  }}
                >
                  <Text style={[styles.categoryItemText, categoryId === category.id && styles.categoryItemTextSelected]}>
                    {category.name}
                  </Text>
                  {categoryId === category.id && <Icon name="check" size={20} color={colors.primary} />}
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Add New Category Button */}
            <TouchableOpacity
              style={styles.addCategoryButton}
              onPress={() => {
                // Close category picker first, then open new category modal
                setShowCategoryPicker(false);
                setTimeout(() => setShowNewCategoryModal(true), 300);
              }}
            >
              <Icon name="plus" size={20} color={colors.primary} />
              <Text style={styles.addCategoryButtonText}>{t('categories.addCategory')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* New Category Modal */}
      <Modal
        visible={showNewCategoryModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowNewCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.newCategoryModal}>
            <Text style={styles.modalTitle}>{t('categories.newCategory')}</Text>
            <Input
              label={t('categories.categoryName')}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              placeholder={t('categories.categoryNamePlaceholder')}
              autoFocus
            />
            <View style={styles.newCategoryButtons}>
              <Button
                title={t('common.cancel')}
                variant="outline"
                onPress={() => {
                  setNewCategoryName('');
                  setShowNewCategoryModal(false);
                }}
                style={styles.newCategoryButton}
              />
              <Button
                title={t('common.add')}
                onPress={handleCreateCategory}
                loading={isCreatingCategory}
                disabled={!newCategoryName.trim()}
                style={styles.newCategoryButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
  },
  switchCard: {
    marginBottom: spacing.lg,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  barcodeRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  barcodeInputContainer: {
    flex: 1,
  },
  scanButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.md,
    height: 48,
    justifyContent: 'center',
  },
  scanButtonText: {
    color: colors.surface,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  // Category selector styles
  inputContainer: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  unitTypeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  unitTypeButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  unitTypeButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '15',
  },
  unitTypeText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    fontWeight: fontWeight.medium,
  },
  unitTypeTextActive: {
    color: colors.primary,
    fontWeight: fontWeight.semibold,
  },
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    height: 48,
  },
  categorySelectorText: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  placeholder: {
    color: colors.textSecondary,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '70%',
    paddingBottom: spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  categoryList: {
    maxHeight: 300,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  categoryItemSelected: {
    backgroundColor: colors.primaryLight + '20',
  },
  categoryItemText: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  categoryItemTextSelected: {
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
  addCategoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
    marginHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  addCategoryButtonText: {
    fontSize: fontSize.md,
    color: colors.primary,
    marginLeft: spacing.xs,
    fontWeight: fontWeight.medium,
  },
  // New category modal
  newCategoryModal: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: 'auto',
    marginBottom: 'auto',
    borderRadius: 16,
    padding: spacing.lg,
  },
  newCategoryButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  newCategoryButton: {
    flex: 1,
  },
});
