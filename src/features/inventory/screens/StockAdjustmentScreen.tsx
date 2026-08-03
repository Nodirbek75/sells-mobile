import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Button, Input, Card } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useProductStore, useAuthStore, useSettingsStore, useStockMovementStore, createStockMovement } from '../../../store';
import { formatDateTime } from '../../../shared/utils';
import { InventoryStackScreenProps } from '../../../app/navigation/types';
import { StockMovement } from '../../../types';
import { updateProduct as updateFirebaseProduct } from '../../../services/firebase';

type RouteProps = InventoryStackScreenProps<'StockAdjustment'>['route'];

export const StockAdjustmentScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteProps>();
  const { productId } = route.params;

  const { products, updateStock } = useProductStore();
  const { user } = useAuthStore();
  const { store } = useSettingsStore();
  const { movements: allMovements } = useStockMovementStore();

  const product = useMemo(
    () => products.find((p) => p.id === productId),
    [products, productId]
  );

  const movements = useMemo(
    () => allMovements.filter((m) => m.productId === productId),
    [allMovements, productId]
  );

  const [adjustment, setAdjustment] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!product) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Product not found</Text>
      </View>
    );
  }

  const isKg = product.unitType === 'kg';
  const adjustmentValue = isKg ? (parseFloat(adjustment) || 0) : (parseInt(adjustment) || 0);
  const newStock = Math.round((product.stockQuantity + adjustmentValue) * 100) / 100;

  const handleSave = async () => {
    if (adjustmentValue === 0 || !store || !user) return;

    setIsSubmitting(true);

    try {
      // Create stock movement record
      createStockMovement(
        store.id,
        productId,
        'ADJUSTMENT',
        adjustmentValue,
        product.stockQuantity,
        user.id,
        { note: reason || undefined }
      );

      // Update product stock in Firebase (real-time sync updates local store)
      await updateFirebaseProduct(store.id, productId, {
        stockQuantity: newStock,
      });

      navigation.goBack();
    } catch (error) {
      console.error('Error adjusting stock:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMovementTypeLabel = (type: string): string => {
    switch (type) {
      case 'SALE':
        return t('sales.title');
      case 'ADJUSTMENT':
        return t('inventory.adjustment');
      case 'INITIAL':
        return 'Initial';
      default:
        return type;
    }
  };

  const renderMovement = ({ item }: { item: StockMovement }) => (
    <View style={styles.movementItem}>
      <View style={styles.movementHeader}>
        <Text style={styles.movementType}>{getMovementTypeLabel(item.type)}</Text>
        <Text style={[
          styles.movementQuantity,
          item.quantity > 0 ? styles.positiveQuantity : styles.negativeQuantity
        ]}>
          {item.quantity > 0 ? '+' : ''}{item.quantity}
        </Text>
      </View>
      <View style={styles.movementDetails}>
        <Text style={styles.movementStock}>
          {item.previousStock} → {item.newStock}
        </Text>
        <Text style={styles.movementDate}>
          {formatDateTime(item.createdAt)}
        </Text>
      </View>
      {item.note && (
        <Text style={styles.movementNote}>{item.note}</Text>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Card style={styles.productCard}>
          <Text style={styles.productName}>{product.name}</Text>
          <View style={styles.stockInfo}>
            <View style={styles.stockItem}>
              <Text style={styles.stockLabel}>{t('inventory.currentStock')}</Text>
              <Text style={styles.stockValue}>{product.stockQuantity}{isKg ? ' kg' : ''}</Text>
            </View>
            <View style={styles.stockArrow}>
              <Text style={styles.arrowText}>→</Text>
            </View>
            <View style={styles.stockItem}>
              <Text style={styles.stockLabel}>{t('inventory.newStock')}</Text>
              <Text
                style={[
                  styles.stockValue,
                  newStock < 0 && styles.negativeStock,
                  newStock < product.lowStockThreshold && newStock >= 0 && styles.lowStock,
                ]}
              >
                {newStock}{isKg ? ' kg' : ''}
              </Text>
            </View>
          </View>
        </Card>

        <Input
          label={`${t('inventory.adjustment')}${isKg ? ' (kg)' : ''}`}
          value={adjustment}
          onChangeText={setAdjustment}
          keyboardType={isKg ? 'decimal-pad' : 'numeric'}
          placeholder={isKg ? 'e.g., 2.5 or -1.5' : 'e.g., 10 or -5'}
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

        {movements.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Stock History</Text>
            {movements.slice(0, 10).map((movement) => (
              <View key={movement.id}>
                {renderMovement({ item: movement })}
              </View>
            ))}
          </View>
        )}
      </View>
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
  errorText: {
    fontSize: fontSize.md,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
  productCard: {
    marginBottom: spacing.lg,
  },
  productName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  stockInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  stockItem: {
    alignItems: 'center',
    flex: 1,
  },
  stockArrow: {
    paddingHorizontal: spacing.md,
  },
  arrowText: {
    fontSize: fontSize.xxl,
    color: colors.textSecondary,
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
  lowStock: {
    color: colors.warning,
  },
  historySection: {
    marginTop: spacing.xl,
  },
  historyTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  movementItem: {
    backgroundColor: colors.surface,
    borderRadius: spacing.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  movementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  movementType: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  movementQuantity: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  positiveQuantity: {
    color: colors.success,
  },
  negativeQuantity: {
    color: colors.error,
  },
  movementDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  movementStock: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  movementDate: {
    fontSize: fontSize.xs,
    color: colors.textDisabled,
  },
  movementNote: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
});
