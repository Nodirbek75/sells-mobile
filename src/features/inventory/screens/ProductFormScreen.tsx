import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Button, Input, Card } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useProductStore } from '../../../store';
import { InventoryStackScreenProps } from '../../../app/navigation/types';
import { v4 as uuidv4 } from 'uuid';

type RouteProps = InventoryStackScreenProps<'ProductForm'>['route'];

export const ProductFormScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteProps>();
  const { productId } = route.params || {};

  const { products, addProduct, updateProduct, getProductById } = useProductStore();
  const existingProduct = productId ? getProductById(productId) : undefined;

  const [name, setName] = useState(existingProduct?.name || '');
  const [barcode, setBarcode] = useState(existingProduct?.barcode || '');
  const [price, setPrice] = useState(existingProduct?.price?.toString() || '');
  const [stock, setStock] = useState(existingProduct?.stockQuantity?.toString() || '0');
  const [lowStockThreshold, setLowStockThreshold] = useState(
    existingProduct?.lowStockThreshold?.toString() || '10'
  );
  const [isActive, setIsActive] = useState(existingProduct?.isActive ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = t('validation.required');
    if (!price || parseFloat(price) <= 0) newErrors.price = t('validation.invalidPrice');
    if (isNaN(parseInt(stock)) || parseInt(stock) < 0) {
      newErrors.stock = t('validation.invalidQuantity');
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const productData = {
        name: name.trim(),
        barcode: barcode.trim() || undefined,
        price: parseFloat(price),
        stockQuantity: parseInt(stock),
        lowStockThreshold: parseInt(lowStockThreshold) || 10,
        isActive,
      };

      if (existingProduct) {
        updateProduct(existingProduct.id, productData);
      } else {
        addProduct({
          id: uuidv4(),
          storeId: '', // Will be set from auth context
          ...productData,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      navigation.goBack();
    } catch (error) {
      console.error('Error saving product:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Input
        label={t('inventory.productName')}
        value={name}
        onChangeText={setName}
        error={errors.name}
        placeholder="Enter product name"
      />

      <Input
        label={t('inventory.barcode')}
        value={barcode}
        onChangeText={setBarcode}
        placeholder="Scan or enter barcode (optional)"
      />

      <Input
        label={t('inventory.price')}
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
        error={errors.price}
        placeholder="0"
      />

      <Input
        label={t('inventory.stock')}
        value={stock}
        onChangeText={setStock}
        keyboardType="numeric"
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
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
});
