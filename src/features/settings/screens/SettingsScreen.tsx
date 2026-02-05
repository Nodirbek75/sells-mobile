import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Card, Button } from '../../../shared/components';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import {
  useAuthStore,
  useSettingsStore,
  useProductStore,
} from '../../../store';
import { languages, Language } from '../../../locales';
import i18n from '../../../locales';
import { config } from '../../../constants';
import { signOut, seedSampleProducts } from '../../../services/firebase';
import { SettingsStackParamList } from '../../../app/navigation/types';

type NavigationProp = NativeStackNavigationProp<
  SettingsStackParamList,
  'SettingsMain'
>;

export const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { user, logout } = useAuthStore();
  const { top } = useSafeAreaInsets();
  const {
    store,
    language,
    setLanguage,
    isOnline,
    ownerViewMode,
    setOwnerViewMode,
  } = useSettingsStore();
  const { products } = useProductStore();
  const [isSeeding, setIsSeeding] = useState(false);
  const isOwner = user?.role === 'owner';
  const isCashierMode = ownerViewMode === 'cashier';

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  const handleLogout = async () => {
    await signOut();
    logout();
  };

  const handleSeedData = async () => {
    if (!store) {
      Alert.alert('Error', 'Store not set up');
      return;
    }

    if (products.length > 0) {
      Alert.alert(
        'Products Exist',
        'You already have products. Do you want to add sample products anyway?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add', onPress: () => doSeed() },
        ],
      );
      return;
    }

    doSeed();
  };

  const doSeed = async () => {
    if (!store) return;
    setIsSeeding(true);
    try {
      const result = await seedSampleProducts(store.id);
      if (result.success) {
        Alert.alert('Success', `Added ${result.count} sample products!`);
      } else {
        Alert.alert('Error', result.error || 'Failed to seed data');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to seed data');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <View style={styles.container}>
      {isOwner && !isCashierMode && (
        <View style={[styles.header, { paddingTop: top }]}>
          <Text style={styles.title}>{t('settings.title')}</Text>
          <View
            style={[
              styles.statusBadge,
              isOnline ? styles.online : styles.offline,
            ]}
          >
            <Text style={styles.statusText}>
              {isOnline ? t('common.online') : t('common.offline')}
            </Text>
          </View>
        </View>
      )}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>{t('settings.storeInfo')}</Text>
        <Card style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Store Name</Text>
            <Text style={styles.infoValue}>{store?.name || 'Not set'}</Text>
          </View>
          {store?.address && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>{store.address}</Text>
            </View>
          )}
          {store?.phone && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{store.phone}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Currency</Text>
            <Text style={styles.infoValue}>{store?.currency || 'UZS'}</Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>{t('settings.account')}</Text>
        <Card style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>{user?.name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user?.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Role</Text>
            <Text style={styles.infoValue}>
              {user?.role === 'owner' ? 'Owner' : 'Cashier'}
            </Text>
          </View>
        </Card>

        {isOwner && (
          <>
            <Text style={styles.sectionTitle}>{t('settings.viewMode')}</Text>
            <Card style={styles.card}>
              <View style={styles.modeSwitch}>
                <View style={styles.modeSwitchLeft}>
                  <Icon
                    name={isCashierMode ? 'cash-register' : 'view-dashboard'}
                    size={24}
                    color={colors.primary}
                  />
                  <View style={styles.modeSwitchText}>
                    <Text style={styles.modeSwitchTitle}>
                      {isCashierMode
                        ? t('settings.cashierMode')
                        : t('settings.ownerMode')}
                    </Text>
                    <Text style={styles.modeSwitchSubtitle}>
                      {isCashierMode
                        ? t('settings.cashierModeHint')
                        : t('settings.ownerModeHint')}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={isCashierMode}
                  onValueChange={value =>
                    setOwnerViewMode(value ? 'cashier' : 'owner')
                  }
                  trackColor={{
                    false: colors.border,
                    true: colors.primaryLight,
                  }}
                  thumbColor={isCashierMode ? colors.primary : colors.surface}
                />
              </View>
            </Card>

            <Text style={styles.sectionTitle}>{t('team.title')}</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('CashierList')}
            >
              <Card style={styles.card}>
                <View style={styles.menuRow}>
                  <View style={styles.menuRowLeft}>
                    <Icon
                      name="account-group"
                      size={24}
                      color={colors.textSecondary}
                      style={styles.menuIcon}
                    />
                    <View>
                      <Text style={styles.menuTitle}>
                        {t('team.manageCashiers')}
                      </Text>
                      <Text style={styles.menuSubtitle}>
                        {t('team.manageCashiersHint')}
                      </Text>
                    </View>
                  </View>
                  <Icon
                    name="chevron-right"
                    size={24}
                    color={colors.textSecondary}
                  />
                </View>
              </Card>
            </TouchableOpacity>
          </>
        )}

        <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
        <Card style={styles.card} padding="none">
          {languages.map((lang, index) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.languageRow,
                index < languages.length - 1 && styles.languageRowBorder,
              ]}
              onPress={() => handleLanguageChange(lang.code)}
            >
              <Text style={styles.languageName}>{lang.nativeName}</Text>
              {language === lang.code && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </Card>

        <Text style={styles.sectionTitle}>{t('settings.about')}</Text>
        <Card style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Name</Text>
            <Text style={styles.infoValue}>{config.appName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{t('settings.version')}</Text>
            <Text style={styles.infoValue}>{config.appVersion}</Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Developer Tools</Text>
        <Card style={styles.card}>
          <Button
            title={isSeeding ? 'Seeding...' : 'Seed Sample Products'}
            onPress={handleSeedData}
            loading={isSeeding}
            fullWidth
            variant="outline"
          />
        </Card>

        <Button
          title={t('auth.logout')}
          onPress={handleLogout}
          variant="danger"
          fullWidth
          style={styles.logoutButton}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  online: {
    backgroundColor: colors.successLight + '30',
  },
  offline: {
    backgroundColor: colors.errorLight + '30',
  },
  statusText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  content: {
    paddingHorizontal: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
    textTransform: 'uppercase',
  },
  card: {
    marginBottom: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  infoLabel: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
    fontWeight: fontWeight.medium,
  },
  languageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  languageRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  languageName: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  checkmark: {
    fontSize: fontSize.lg,
    color: colors.primary,
    fontWeight: fontWeight.bold,
  },
  logoutButton: {
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    marginRight: spacing.md,
  },
  menuTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  menuSubtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modeSwitch: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modeSwitchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modeSwitchText: {
    marginLeft: spacing.md,
    flex: 1,
  },
  modeSwitchTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  modeSwitchSubtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
