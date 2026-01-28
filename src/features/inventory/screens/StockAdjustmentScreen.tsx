import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Button, Input, Card } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useProductStore } from '../../../store';
import { InventoryStackScreenProps } from '../../../app/navigation/types';

type RouteProps = InventoryStackScreenProps<'StockAdjustment'>['route'];

export const StockAdjustmentScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteProps>();
  const { productId } = route.params;

  const { getProductById, updateStock } = useProductStore();
  const product = getProductById(productId);

  const [adjustment, setAdjustment] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!product) {
    return (
      <View style={styles.container}>
        <Text>Product not found</Text>
      </View>
    );
  }

  const adjustmentValue = parseInt(adjustment) || 0;
  const newStock = product.stockQuantity + adjustmentValue;

  const handleSave = async () => {
    if (adjustmentValue === 0) return;

    setIsSubmitting(true);

    try {
      updateStock(productId, adjustmentValue);
      // TODO: Create stock movement record
      navigation.goBack();
    } catch (error) {
      console.error('Error adjusting stock:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.productCard}>
        <Text style={styles.productName}>{product.name}</Text>
        <View style={styles.stockInfo}>
          <View style={styles.stockItem}>
            <Text style={styles.stockLabel}>{t('inventory.currentStock')}</Text>
            <Text style={styles.stockValue}>{product.stockQuantity}</Text>
          </View>
          <View style={styles.stockItem}>
            <Text style={styles.stockLabel}>{t('inventory.newStock')}</Text>
            <Text
              style={[
                styles.stockValue,
                newStock < 0 && styles.negativeStock,
              ]}
            >
              {newStock}
            </Text>
          </View>
        </View>
      </Card>

      <Input
        label={t('inventory.adjustment')}
        value={adjustment}
        onChangeText={setAdjustment}
        keyboardType="numeric"
        placeholder="Enter + or - value (e.g., 10 or -5)"
        hint="Use positive numbers to add stock, negative to remove"
      />

      <Input
        label={t('inventory.reason')}
        value={reason}
        onChangeText={setReason}
        placeholder="e.g., Received shipment, Damaged goods"
        multiline
        numberOfLines={3}
      />

      <Button
        title={t('common.save')}
        onPress={handleSave}
        loading={isSubmitting}
        disabled={adjustmentValue === 0 || newStock < 0}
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
  productCard: {
    marginBottom: spacing.lg,
  },
  productName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  stockInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stockItem: {
    alignItems: 'center',
  },
  stockLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  stockValue: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  negativeStock: {
    color: colors.error,
  },
});
