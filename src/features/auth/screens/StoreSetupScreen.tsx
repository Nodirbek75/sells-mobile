import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Button, Input, Card } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { getDefaultPermissions } from '../../../store';
import { validateRequired } from '../../../shared/utils';
import { Currency, Store, User } from '../../../types';
import { v4 as uuidv4 } from 'uuid';
import { createStore, saveUserToFirestore, signOut } from '../../../services/firebase';
import { AuthStackScreenProps } from '../../../app/navigation/types';

type RouteProps = AuthStackScreenProps<'StoreSetup'>['route'];
type NavigationProp = AuthStackScreenProps<'StoreSetup'>['navigation'];

export const StoreSetupScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { userId, userEmail, userName } = route.params;

  const [storeName, setStoreName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [currency, setCurrency] = useState<Currency>('UZS');
  const [acceptsCard, setAcceptsCard] = useState(false);
  const [errors, setErrors] = useState<{ storeName?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleComplete = async () => {
    // Validate
    const nameResult = validateRequired(storeName, t('storeSetup.storeName'));

    if (!nameResult.isValid) {
      setErrors({ storeName: nameResult.error });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const storeId = uuidv4();

      // Create store
      const newStore: Store = {
        id: storeId,
        name: storeName,
        address: address || undefined,
        phone: phone || undefined,
        currency,
        ownerId: userId,
        acceptsCard,
        createdAt: new Date(),
      };

      // Create owner user with approved: false (pending admin approval)
      const owner: User = {
        id: userId,
        email: userEmail,
        name: userName,
        role: 'owner',
        storeId,
        permissions: getDefaultPermissions('owner'),
        createdAt: new Date(),
        approved: false,
      };

      // Save to Firebase
      await createStore(newStore);
      await saveUserToFirestore(owner);

      // Sign out - owner can't use app until approved
      await signOut();

      // Navigate to pending approval screen
      navigation.reset({
        index: 0,
        routes: [{ name: 'PendingApproval', params: { userId } }],
      });
    } catch (error: any) {
      console.error('Store setup error:', error);
      Alert.alert(t('common.error'), error.message || 'Setup failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t('storeSetup.title')}</Text>
          <Text style={styles.subtitle}>
            Set up your store to start selling
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            label={t('storeSetup.storeName')}
            value={storeName}
            onChangeText={setStoreName}
            error={errors.storeName}
            placeholder={t('storeSetup.storeNamePlaceholder')}
          />

          <Input
            label={t('storeSetup.address')}
            value={address}
            onChangeText={setAddress}
            placeholder={t('storeSetup.addressPlaceholder')}
          />

          <Input
            label={t('storeSetup.phone')}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder={t('storeSetup.phonePlaceholder')}
          />

          <View style={styles.currencySection}>
            <Text style={styles.label}>{t('storeSetup.currency')}</Text>
            <View style={styles.currencyButtons}>
              <CurrencyButton
                label="UZS"
                selected={currency === 'UZS'}
                onPress={() => setCurrency('UZS')}
              />
              <CurrencyButton
                label="USD"
                selected={currency === 'USD'}
                onPress={() => setCurrency('USD')}
              />
            </View>
          </View>

          <Card variant="outlined" style={styles.switchCard}>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>{t('storeSetup.acceptsCard')}</Text>
              <Switch
                value={acceptsCard}
                onValueChange={setAcceptsCard}
                trackColor={{ false: colors.border, true: colors.primaryLight }}
                thumbColor={acceptsCard ? colors.primary : colors.surface}
              />
            </View>
          </Card>

          <Button
            title={t('storeSetup.complete')}
            onPress={handleComplete}
            loading={isSubmitting}
            fullWidth
            size="lg"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const CurrencyButton: React.FC<{
  label: string;
  selected: boolean;
  onPress: () => void;
}> = ({ label, selected, onPress }) => (
  <Button
    title={label}
    onPress={onPress}
    variant={selected ? 'primary' : 'outline'}
    style={styles.currencyButton}
  />
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  form: {
    flex: 1,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  currencySection: {
    marginBottom: spacing.md,
  },
  currencyButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  currencyButton: {
    flex: 1,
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
