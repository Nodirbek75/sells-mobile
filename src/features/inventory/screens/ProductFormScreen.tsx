import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Alert, TouchableOpacity, Modal } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Button, Input, Card } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useProductStore, useAuthStore } from '../../../store';
import { InventoryStackScreenProps } from '../../../app/navigation/types';
import { v4 as uuidv4 } from 'uuid';
import { createProduct, updateProduct as updateFirebaseProduct } from '../../../services/firebase';
import { BarcodeScanner } from '../../pos/components';

type RouteProps = InventoryStackScreenProps<'ProductForm'>['route'];

export const ProductFormScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteProps>();
  const { productId } = route.params || {};

  const { user } = useAuthStore();
  const { products, addProduct, updateProduct, getProductById } = useProductStore();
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
  const [isActive, setIsActive] = useState(existingProduct?.isActive ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const handleBarcodeScan = (scannedBarcode: string) => {
    setBarcode(scannedBarcode);
    setShowScanner(false);
  };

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
      const storeId = user?.storeId || '';
      const productData = {
        name: name.trim(),
        barcode: barcode.trim() || undefined,
        price: parseFloat(price),
        stockQuantity: parseInt(stock),
        lowStockThreshold: parseInt(lowStockThreshold) || 10,
        isActive,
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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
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
});
