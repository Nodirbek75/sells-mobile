import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  OwnerTabParamList,
  InventoryStackParamList,
  SalesStackParamList,
  SettingsStackParamList,
} from './types';
import { colors, spacing, fontSize, fontWeight } from '../../constants';
import { useSettingsStore } from '../../store';
import { CashierNavigator } from './CashierNavigator';

// Screens
import { InventoryScreen } from '../../features/inventory/screens/InventoryScreen';
import { ProductFormScreen } from '../../features/inventory/screens/ProductFormScreen';
import { StockAdjustmentScreen } from '../../features/inventory/screens/StockAdjustmentScreen';
import { SalesHistoryScreen } from '../../features/sales/screens/SalesHistoryScreen';
import { SaleDetailScreen } from '../../features/sales/screens/SaleDetailScreen';
import { ReportsScreen } from '../../features/reports/screens/ReportsScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import {
  CashierManagementScreen,
  AddCashierScreen,
} from '../../features/team/screens';

const Tab = createBottomTabNavigator<OwnerTabParamList>();
const InventoryStack = createNativeStackNavigator<InventoryStackParamList>();
const SalesStack = createNativeStackNavigator<SalesStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

const InventoryNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <InventoryStack.Navigator
      screenOptions={({ navigation }) => ({
        headerLeft: ({ canGoBack }) =>
          canGoBack ? (
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Icon name="arrow-left" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : null,
      })}
    >
      <InventoryStack.Screen
        name="InventoryList"
        component={InventoryScreen}
        options={{ headerShown: false }}
      />
      <InventoryStack.Screen
        name="ProductForm"
        component={ProductFormScreen}
        options={({ route }) => ({
          title: route.params?.productId
            ? t('inventory.editProduct')
            : t('inventory.addProduct'),
        })}
      />
      <InventoryStack.Screen
        name="StockAdjustment"
        component={StockAdjustmentScreen}
        options={{ title: t('inventory.adjustStock') }}
      />
    </InventoryStack.Navigator>
  );
};

const SalesNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <SalesStack.Navigator
      screenOptions={({ navigation }) => ({
        headerLeft: ({ canGoBack }) =>
          canGoBack ? (
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Icon name="arrow-left" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : null,
      })}
    >
      <SalesStack.Screen
        name="SalesHistory"
        component={SalesHistoryScreen}
        options={{ headerShown: false }}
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

  return (
    <SettingsStack.Navigator
      screenOptions={({ navigation }) => ({
        headerLeft: ({ canGoBack }) =>
          canGoBack ? (
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Icon name="arrow-left" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : null,
      })}
    >
      <SettingsStack.Screen
        name="SettingsMain"
        component={SettingsScreen}
        options={{ headerShown: false }}
      />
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
              <Text style={styles.addButtonText}>+ {t('team.addCashier')}</Text>
            </TouchableOpacity>
          ),
        })}
      />
      <SettingsStack.Screen
        name="AddCashier"
        component={AddCashierScreen}
        options={{ title: t('team.addCashier') }}
      />
    </SettingsStack.Navigator>
  );
};

const OwnerTabNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          borderTopColor: colors.border,
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          tabBarLabel: t('reports.title'),
          tabBarIcon: ({ color }) => (
            <Icon name="chart-bar" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryNavigator}
        options={{
          tabBarLabel: t('inventory.title'),
          tabBarIcon: ({ color }) => (
            <Icon name="package-variant" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Sales"
        component={SalesNavigator}
        options={{
          tabBarLabel: t('sales.title'),
          tabBarIcon: ({ color }) => (
            <Icon name="receipt" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{
          tabBarLabel: t('settings.title'),
          tabBarIcon: ({ color }) => (
            <Icon name="cogs" size={24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export const OwnerNavigator: React.FC = () => {
  const { ownerViewMode } = useSettingsStore();

  // If owner is in cashier mode, show the CashierNavigator
  if (ownerViewMode === 'cashier') {
    return <CashierNavigator />;
  }

  // Default: Owner mode with bottom tabs (Reports, Inventory, Sales, Settings)
  return <OwnerTabNavigator />;
};

const styles = StyleSheet.create({
  backButton: {
    padding: spacing.xs,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  addButtonText: {
    color: colors.textInverse,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
});
