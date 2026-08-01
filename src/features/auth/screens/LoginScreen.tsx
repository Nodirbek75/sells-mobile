import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Button, Input } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../../constants';
import { useAuthStore, useSettingsStore } from '../../../store';
import { validateEmail, validatePassword } from '../../../shared/utils';
import { signIn, signInCashier, getStore } from '../../../services/firebase';
import { AuthStackScreenProps } from '../../../app/navigation/types';

type NavigationProp = AuthStackScreenProps<'Login'>['navigation'];

type LoginTab = 'owner' | 'cashier';

export const LoginScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { login, setStoreSetupComplete } = useAuthStore();
  const { setStore } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<LoginTab>('owner');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; username?: string; password?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOwnerLogin = async () => {
    const emailResult = validateEmail(email);
    const passwordResult = validatePassword(password);

    if (!emailResult.isValid || !passwordResult.isValid) {
      setErrors({
        email: emailResult.error,
        password: passwordResult.error,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await signIn(email, password);

      if (result.success && result.user) {
        if (result.user.storeId) {
          const store = await getStore(result.user.storeId);
          if (store) {
            setStore(store);
            login(result.user);
            setStoreSetupComplete(true);
          } else {
            navigation.navigate('StoreSetup', {
              userId: result.user.id,
              userEmail: result.user.email,
              userName: result.user.name,
            });
          }
        } else {
          navigation.navigate('StoreSetup', {
            userId: result.user.id,
            userEmail: result.user.email,
            userName: result.user.name,
          });
        }
      } else {
        if (result.error === 'ACCOUNT_NOT_APPROVED') {
          Alert.alert(t('auth.pendingApproval'), t('auth.accountNotApproved'));
        } else {
          Alert.alert(t('common.error'), result.error || t('auth.loginError'));
        }
      }
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('auth.loginError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCashierLogin = async () => {
    const newErrors: typeof errors = {};

    if (!username.trim()) {
      newErrors.username = t('team.usernameRequired');
    }
    if (!password || password.length < 6) {
      newErrors.password = t('validation.passwordTooShort');
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await signInCashier(username.trim(), password);

      if (result.success && result.user) {
        if (result.user.storeId) {
          const store = await getStore(result.user.storeId);
          if (store) {
            setStore(store);
            login(result.user);
            setStoreSetupComplete(true);
          }
        }
      } else {
        if (result.error === 'USERNAME_NOT_FOUND') {
          Alert.alert(t('common.error'), t('auth.loginError'));
        } else {
          Alert.alert(t('common.error'), result.error || t('auth.loginError'));
        }
      }
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('auth.loginError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogin = () => {
    if (activeTab === 'owner') {
      handleOwnerLogin();
    } else {
      handleCashierLogin();
    }
  };

  const handleTabChange = (tab: LoginTab) => {
    setActiveTab(tab);
    setErrors({});
    setPassword('');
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
          <Text style={styles.logo}>Sells</Text>
          <Text style={styles.subtitle}>{t('auth.welcomeBack')}</Text>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'owner' && styles.activeTab]}
            onPress={() => handleTabChange('owner')}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, activeTab === 'owner' && styles.activeTabText]}>
              {t('auth.owner')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'cashier' && styles.activeTab]}
            onPress={() => handleTabChange('cashier')}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, activeTab === 'cashier' && styles.activeTabText]}>
              {t('auth.cashierLogin')}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          {activeTab === 'owner' ? (
            <Input
              label={t('auth.email')}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.email}
              placeholder={t('auth.emailPlaceholder')}
            />
          ) : (
            <Input
              label={t('auth.username')}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.username}
              placeholder={t('auth.usernamePlaceholder')}
            />
          )}

          <Input
            label={t('auth.password')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
            placeholder="••••••"
          />

          {activeTab === 'owner' && (
            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>
                {t('auth.forgotPassword')}
              </Text>
            </TouchableOpacity>
          )}

          <Button
            title={t('auth.login')}
            onPress={handleLogin}
            loading={isSubmitting}
            fullWidth
            size="lg"
          />
        </View>

        {activeTab === 'owner' && (
          <View style={styles.footer}>
            <Text style={styles.footerText}>{t('auth.noAccount')}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLink}>{t('auth.createAccount')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    fontSize: 48,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.lg,
    padding: 4,
    marginBottom: spacing.xl,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: borderRadius.md,
  },
  activeTab: {
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: fontWeight.semibold,
  },
  form: {
    marginBottom: spacing.xl,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
    marginTop: -spacing.sm,
  },
  forgotPasswordText: {
    color: colors.primary,
    fontSize: fontSize.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  registerLink: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    marginLeft: spacing.xs,
  },
});
