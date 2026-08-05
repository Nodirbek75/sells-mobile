import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { Input, Button, Card } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { useSettingsStore } from '../../../store';
import { createCashier } from '../../../services/firebase';

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

export const AddCashierScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { store } = useSettingsStore();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [createdCashier, setCreatedCashier] = useState<{ username: string; password: string } | null>(null);

  const validateForm = (): boolean => {
    if (!name.trim()) {
      Alert.alert(t('common.error'), t('team.nameRequired'));
      return false;
    }
    if (!username.trim()) {
      Alert.alert(t('common.error'), t('team.usernameRequired'));
      return false;
    }
    if (!USERNAME_REGEX.test(username.trim())) {
      Alert.alert(t('common.error'), t('team.usernameInvalid'));
      return false;
    }
    if (!password || password.length < 6) {
      Alert.alert(t('common.error'), t('team.passwordMinLength'));
      return false;
    }
    if (password !== confirmPassword) {
      Alert.alert(t('common.error'), t('team.passwordMismatch'));
      return false;
    }
    return true;
  };

  const handleCreateCashier = async () => {
    if (!validateForm() || !store?.id) return;

    setIsLoading(true);
    try {
      const result = await createCashier({
        username: username.trim().toLowerCase(),
        password,
        name: name.trim(),
        storeId: store.id,
      });

      if (result.success) {
        setCreatedCashier({ username: username.trim().toLowerCase(), password });
        setShowCredentials(true);
      } else {
        let errorMessage = result.error || t('team.createFailed');
        if (result.error === 'USERNAME_TAKEN') {
          errorMessage = t('team.usernameTaken');
        } else if (result.error?.includes('WEAK_PASSWORD')) {
          errorMessage = t('team.weakPassword');
        }
        Alert.alert(t('common.error'), errorMessage);
      }
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('team.createFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDone = () => {
    navigation.goBack();
  };

  if (showCredentials && createdCashier) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.successContent}>
          <View style={styles.successIcon}>
            <Text style={styles.successIconText}>✓</Text>
          </View>
          <Text style={styles.successTitle}>{t('team.cashierCreated')}</Text>
          <Text style={styles.successSubtitle}>
            {t('team.shareCredentials')}
          </Text>

          <Card style={styles.credentialsCard}>
            <Text style={styles.credentialsLabel}>{t('auth.username')}</Text>
            <Text style={styles.credentialsValue} selectable>
              {createdCashier.username}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.credentialsLabel}>{t('auth.password')}</Text>
            <Text style={styles.credentialsValue} selectable>
              {createdCashier.password}
            </Text>
          </Card>

          <Text style={styles.securityNote}>
            {t('team.securityNote')}
          </Text>

          <Button
            title={t('common.done')}
            onPress={handleDone}
            fullWidth
            style={styles.doneButton}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.description}>
            {t('team.addCashierDescription')}
          </Text>

          <Input
            label={t('team.cashierName')}
            value={name}
            onChangeText={setName}
            placeholder={t('team.namePlaceholder')}
            autoCapitalize="words"
          />

          <Input
            label={t('auth.username')}
            value={username}
            onChangeText={setUsername}
            placeholder={t('team.usernamePlaceholder')}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label={t('auth.password')}
            value={password}
            onChangeText={setPassword}
            placeholder={t('team.passwordPlaceholder')}
            secureTextEntry
          />

          <Input
            label={t('team.confirmPassword')}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder={t('team.confirmPasswordPlaceholder')}
            secureTextEntry
          />

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>{t('team.cashierPermissions')}</Text>
            <Text style={styles.infoItem}>• {t('team.permissionSales')}</Text>
            <Text style={styles.infoItem}>• {t('team.permissionViewProducts')}</Text>
            <Text style={styles.infoItem}>• {t('team.permissionScanBarcode')}</Text>
          </View>

          <Button
            title={t('team.createCashier')}
            onPress={handleCreateCashier}
            loading={isLoading}
            fullWidth
            style={styles.createButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
  },
  description: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  infoBox: {
    backgroundColor: colors.primary + '10',
    padding: spacing.md,
    borderRadius: 8,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  infoTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  infoItem: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  createButton: {
    marginTop: spacing.md,
  },
  // Success screen styles
  successContent: {
    flex: 1,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.success + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  successIconText: {
    fontSize: 40,
    color: colors.success,
  },
  successTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  successSubtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  credentialsCard: {
    width: '100%',
    marginBottom: spacing.md,
  },
  credentialsLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  credentialsValue: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  securityNote: {
    fontSize: fontSize.sm,
    color: colors.warning,
    textAlign: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  doneButton: {
    minWidth: 200,
  },
});
