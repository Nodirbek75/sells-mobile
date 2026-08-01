import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import { checkOwnerApproval } from '../../../services/firebase';
import { AuthStackScreenProps } from '../../../app/navigation/types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

type RouteProps = AuthStackScreenProps<'PendingApproval'>['route'];
type NavigationProp = AuthStackScreenProps<'PendingApproval'>['navigation'];

export const PendingApprovalScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { userId } = route.params;
  const [isChecking, setIsChecking] = useState(false);

  const handleCheckStatus = async () => {
    setIsChecking(true);
    try {
      const isApproved = await checkOwnerApproval(userId);
      if (isApproved) {
        Alert.alert(
          t('common.success'),
          t('auth.accountNotApproved').replace(
            t('auth.accountNotApproved'),
            'Your account has been approved! Please login.',
          ),
          [
            {
              text: t('auth.login'),
              onPress: () => {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                });
              },
            },
          ],
        );
      } else {
        Alert.alert(t('auth.pendingApproval'), t('auth.accountNotApproved'));
      }
    } catch (error) {
      Alert.alert(t('common.error'), 'Failed to check status');
    } finally {
      setIsChecking(false);
    }
  };

  const handleBackToLogin = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Icon name="clock-outline" size={64} color={colors.warning} />
        </View>

        <Text style={styles.title}>{t('auth.pendingApproval')}</Text>
        <Text style={styles.message}>{t('auth.pendingApprovalMessage')}</Text>

        <Button
          title={t('auth.checkStatus')}
          onPress={handleCheckStatus}
          loading={isChecking}
          fullWidth
          size="lg"
          style={styles.checkButton}
        />

        <Button
          title={t('auth.backToLogin')}
          onPress={handleBackToLogin}
          variant="outline"
          fullWidth
          size="lg"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
  },
  content: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.warning + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  message: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xxl,
    paddingHorizontal: spacing.md,
  },
  checkButton: {
    marginBottom: spacing.md,
  },
});
