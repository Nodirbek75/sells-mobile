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
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { validateEmail, validatePassword, validateRequired } from '../../../shared/utils';
import { signUp } from '../../../services/firebase';
import { AuthStackScreenProps } from '../../../app/navigation/types';

type NavigationProp = AuthStackScreenProps<'Register'>['navigation'];

export const RegisterScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    // Validate
    const nameResult = validateRequired(name, t('auth.name'));
    const emailResult = validateEmail(email);
    const passwordResult = validatePassword(password);

    const newErrors: typeof errors = {};

    if (!nameResult.isValid) newErrors.name = nameResult.error;
    if (!emailResult.isValid) newErrors.email = emailResult.error;
    if (!passwordResult.isValid) newErrors.password = passwordResult.error;
    if (password !== confirmPassword) {
      newErrors.confirmPassword = t('validation.passwordsNoMatch');
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await signUp(email, password, name);

      if (result.success && result.user) {
        // Navigate to store setup with user data
        navigation.navigate('StoreSetup', {
          userId: result.user.id,
          userEmail: result.user.email,
          userName: result.user.name,
        });
      } else {
        Alert.alert(t('common.error'), result.error || t('auth.registerError'));
      }
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('auth.registerError'));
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
          <Text style={styles.logo}>Sells</Text>
          <Text style={styles.subtitle}>{t('auth.createStore')}</Text>
        </View>

        <View style={styles.form}>
          <Input
            label={t('auth.name')}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            error={errors.name}
            placeholder="John Doe"
          />

          <Input
            label={t('auth.email')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.email}
            placeholder="email@example.com"
          />

          <Input
            label={t('auth.password')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
            placeholder="••••••"
          />

          <Input
            label={t('auth.confirmPassword')}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            error={errors.confirmPassword}
            placeholder="••••••"
          />

          <Button
            title={t('common.next')}
            onPress={handleRegister}
            loading={isSubmitting}
            fullWidth
            size="lg"
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>{t('auth.hasAccount')}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>{t('auth.login')}</Text>
          </TouchableOpacity>
        </View>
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
    marginBottom: spacing.xxl,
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
  form: {
    marginBottom: spacing.xl,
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
  loginLink: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    marginLeft: spacing.xs,
  },
});
