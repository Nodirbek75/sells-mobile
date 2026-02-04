import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { PaymentMethod, Currency } from '../../../types';
import {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
} from '../../../constants';
import { formatCurrency } from '../../../shared/utils';
import { Modal, Button } from '../../../shared/components';

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  total: number;
  currency: Currency;
  acceptsCard: boolean;
  onCompleteSale: (paymentMethod: PaymentMethod) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  visible,
  onClose,
  total,
  currency,
  acceptsCard,
  onCompleteSale,
}) => {
  const { t } = useTranslation();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountReceived, setAmountReceived] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const receivedAmount = parseFloat(amountReceived) || 0;
  const change = receivedAmount - total;
  const canComplete = paymentMethod === 'card' || receivedAmount >= total;

  const handleCompleteSale = async () => {
    if (!canComplete) {
      Alert.alert(
        t('common.error'),
        t('payment.amountReceived') + ' ' + t('validation.required'),
      );
      return;
    }

    setIsProcessing(true);
    try {
      await onCompleteSale(paymentMethod);
      setAmountReceived('');
      setPaymentMethod('cash');
    } catch (error) {
      Alert.alert(t('common.error'), String(error));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setAmountReceived('');
    setPaymentMethod('cash');
    onClose();
  };

  const quickAmounts = [
    total,
    Math.ceil(total / 1000) * 1000,
    Math.ceil(total / 5000) * 5000,
    Math.ceil(total / 10000) * 10000,
  ].filter(
    (amount, index, arr) => arr.indexOf(amount) === index && amount >= total,
  );

  return (
    <Modal visible={visible} onClose={handleClose} title={t('payment.title')}>
      <View style={styles.content}>
        {/* Total */}
        <View style={styles.totalSection}>
          <Text style={styles.totalLabel}>{t('pos.total')}</Text>
          <Text style={styles.totalValue}>
            {formatCurrency(total, currency)}
          </Text>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('payment.method')}</Text>
          <View style={styles.methodButtons}>
            <TouchableOpacity
              style={[
                styles.methodButton,
                paymentMethod === 'cash' && styles.methodButtonActive,
              ]}
              onPress={() => setPaymentMethod('cash')}
              activeOpacity={0.7}
            >
              <Icon
                name="cash"
                size={24}
                color={
                  paymentMethod === 'cash'
                    ? colors.primary
                    : colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.methodText,
                  paymentMethod === 'cash' && styles.methodTextActive,
                ]}
              >
                {t('payment.cash')}
              </Text>
            </TouchableOpacity>

            {acceptsCard && (
              <TouchableOpacity
                style={[
                  styles.methodButton,
                  paymentMethod === 'card' && styles.methodButtonActive,
                ]}
                onPress={() => setPaymentMethod('card')}
                activeOpacity={0.7}
              >
                <Icon
                  name="credit-card-outline"
                  size={24}
                  color={
                    paymentMethod === 'card'
                      ? colors.primary
                      : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.methodText,
                    paymentMethod === 'card' && styles.methodTextActive,
                  ]}
                >
                  {t('payment.card')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Cash Payment Options */}
        {paymentMethod === 'cash' && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>
                {t('payment.amountReceived')}
              </Text>
              <TextInput
                style={styles.amountInput}
                value={amountReceived}
                onChangeText={setAmountReceived}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textDisabled}
              />
            </View>

            {quickAmounts.length > 0 && (
              <View style={styles.quickAmounts}>
                {quickAmounts.slice(0, 4).map(amount => (
                  <TouchableOpacity
                    key={amount}
                    style={styles.quickAmountButton}
                    onPress={() => setAmountReceived(amount.toString())}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.quickAmountText}>
                      {formatCurrency(amount, currency)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {receivedAmount > 0 && (
              <View
                style={[
                  styles.changeSection,
                  change < 0 && styles.changeSectionNegative,
                ]}
              >
                <Text
                  style={[
                    styles.changeLabel,
                    change < 0 && styles.changeLabelNegative,
                  ]}
                >
                  {t('payment.change')}
                </Text>
                <Text
                  style={[
                    styles.changeValue,
                    change < 0 && styles.changeValueNegative,
                  ]}
                >
                  {change >= 0
                    ? formatCurrency(change, currency)
                    : `-${formatCurrency(Math.abs(change), currency)}`}
                </Text>
              </View>
            )}
          </>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title={t('common.cancel')}
            onPress={handleClose}
            variant="outline"
            style={styles.actionButton}
          />
          <Button
            title={t('payment.completeSale')}
            onPress={handleCompleteSale}
            disabled={!canComplete}
            loading={isProcessing}
            style={styles.actionButton}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  totalSection: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.lg,
  },
  totalLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  methodButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  methodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.surfaceVariant,
    gap: spacing.sm,
  },
  methodButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  methodText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  methodTextActive: {
    color: colors.primary,
  },
  amountInput: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    fontSize: 24,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  quickAmountButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.md,
  },
  quickAmountText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  changeSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: '#E8F5E9',
    borderRadius: borderRadius.lg,
  },
  changeSectionNegative: {
    backgroundColor: '#FFEBEE',
  },
  changeLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.success,
  },
  changeLabelNegative: {
    color: colors.error,
  },
  changeValue: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.success,
  },
  changeValueNegative: {
    color: colors.error,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
});
