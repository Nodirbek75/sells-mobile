import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTranslation } from 'react-i18next';
import { CartItem as CartItemType, Currency } from '../../../types';
import {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
} from '../../../constants';
import { formatCurrency } from '../../../shared/utils';

interface CartItemProps {
  item: CartItemType;
  currency: Currency;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
  onSetQuantity: (quantity: number) => void;
}

export const CartItemComponent: React.FC<CartItemProps> = ({
  item,
  currency,
  onIncrement,
  onDecrement,
  onRemove,
  onSetQuantity,
}) => {
  const { t } = useTranslation();
  const itemTotal = item.unitPrice * item.quantity - item.discount;
  const isKg = item.unitType === 'kg';
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState('');

  const handleStartEdit = () => {
    setEditValue(item.quantity.toString());
    setEditing(true);
  };

  const handleEndEdit = () => {
    setEditing(false);
    const parsed = parseFloat(editValue);
    if (!isNaN(parsed) && parsed > 0) {
      onSetQuantity(parsed);
    }
  };

  const quantityDisplay = isKg
    ? `${item.quantity} kg`
    : `${item.quantity}`;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>
          {item.productName}
        </Text>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={onRemove}
          activeOpacity={0.6}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Icon name="close" size={14} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.unitPrice}>
          {formatCurrency(item.unitPrice, currency)}
          {isKg ? ` / kg` : ''}
        </Text>

        {isKg ? (
          // KG: tappable quantity for manual weight input
          editing ? (
            <View style={styles.kgInputContainer}>
              <TextInput
                style={styles.kgInput}
                value={editValue}
                onChangeText={setEditValue}
                keyboardType="decimal-pad"
                autoFocus
                onBlur={handleEndEdit}
                onSubmitEditing={handleEndEdit}
                selectTextOnFocus
              />
              <Text style={styles.kgLabel}>kg</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.kgQuantityButton}
              onPress={handleStartEdit}
              activeOpacity={0.7}
            >
              <Text style={styles.kgQuantityText}>{quantityDisplay}</Text>
              <Icon name="pencil" size={12} color={colors.primary} />
            </TouchableOpacity>
          )
        ) : (
          // Piece: +/- buttons
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={onDecrement}
              activeOpacity={0.7}
            >
              <Icon name="minus" size={16} color={colors.primary} />
            </TouchableOpacity>
            <View style={styles.quantityDisplay}>
              <Text style={styles.quantity}>{item.quantity}</Text>
            </View>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={onIncrement}
              activeOpacity={0.7}
            >
              <Icon name="plus" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.total}>{formatCurrency(itemTotal, currency)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  name: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginRight: spacing.sm,
  },
  removeButton: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: colors.surfaceVariant,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  unitPrice: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    flex: 1,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  quantityButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityDisplay: {
    height: 34,
    paddingHorizontal: spacing.xs,
    justifyContent: 'center',
    backgroundColor: colors.surface,
    minWidth: 36,
  },
  quantity: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  // KG-specific styles
  kgQuantityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: 4,
  },
  kgQuantityText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  kgInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: spacing.sm,
  },
  kgInput: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    minWidth: 50,
    textAlign: 'center',
    paddingVertical: spacing.xs,
  },
  kgLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginLeft: 2,
  },
  total: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    flex: 1,
    textAlign: 'right',
  },
});
