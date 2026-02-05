import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  CashierStackParamList,
  SalesStackParamList,
  SettingsStackParamList,
} from './types';
import { colors, spacing, fontSize, fontWeight } from '../../constants';

// Screens
import { POSScreen } from '../../features/pos/screens/POSScreen';
import { SalesHistoryScreen } from '../../features/sales/screens/SalesHistoryScreen';
import { SaleDetailScreen } from '../../features/sales/screens/SaleDetailScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import {
  CashierManagementScreen,
  AddCashierScreen,
} from '../../features/team/screens';
import { useAuthStore } from '../../store';

const Stack = createNativeStackNavigator<CashierStackParamList>();
const SalesStack = createNativeStackNavigator<SalesStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

const BackButton: React.FC<{ onPress: () => void }> = ({ onPress }) => (
  <TouchableOpacity style={styles.headerButton} onPress={onPress}>
    <Icon name="arrow-left" size={24} color={colors.textPrimary} />
  </TouchableOpacity>
);

const SalesNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <SalesStack.Navigator>
      <SalesStack.Screen
        name="SalesHistory"
        component={SalesHistoryScreen}
        options={({ navigation }) => ({
          title: t('sales.title'),
          headerLeft: () => (
            <BackButton onPress={() => navigation.getParent()?.goBack()} />
          ),
        })}
      />
      <SalesStack.Screen
        name="SaleDetail"
        component={SaleDetailScreen}
        options={{ title: t('sales.saleDetails') }}
      />
    </SalesStack.Navigator>
  );
};

const SettingsNavigator: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const isOwner = user?.role === 'owner';

  return (
    <SettingsStack.Navigator>
      <SettingsStack.Screen
        name="SettingsMain"
        component={SettingsScreen}
        options={({ navigation }) => ({
          title: t('settings.title'),
          headerLeft: () => (
            <BackButton onPress={() => navigation.getParent()?.goBack()} />
          ),
        })}
      />
      {isOwner && (
        <>
          <SettingsStack.Screen
            name="CashierList"
            component={CashierManagementScreen}
            options={({ navigation }) => ({
              title: t('team.title'),
              headerRight: () => (
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => navigation.navigate('AddCashier')}
                >
                  <Text style={styles.addButtonText}>
                    + {t('team.addCashier')}
                  </Text>
                </TouchableOpacity>
              ),
            })}
          />
          <SettingsStack.Screen
            name="AddCashier"
            component={AddCashierScreen}
            options={{ title: t('team.addCashier') }}
          />
        </>
      )}
    </SettingsStack.Navigator>
  );
};

export const CashierNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="POSMain"
        component={POSScreen}
        options={({ navigation }) => ({
          title: t('pos.title'),
          headerShadowVisible: false,
          headerLeft: () => (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => navigation.navigate('Sales' as never)}
            >
              <Icon name="receipt" size={24} color={colors.primaryDark} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => navigation.navigate('Settings' as never)}
            >
              <Icon name="cogs" size={24} color={colors.primaryDark} />
            </TouchableOpacity>
          ),
        })}
      />
      <Stack.Screen
        name="Sales"
        component={SalesNavigator}
        options={{
          title: t('sales.title'),
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{
          title: t('settings.title'),
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  headerButton: {
    padding: spacing.xs,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  addButtonText: {
    color: colors.textInverse,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
});
