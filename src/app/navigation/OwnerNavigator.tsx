import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { OwnerTabParamList, InventoryStackParamList, SalesStackParamList, SettingsStackParamList } from './types';
import { colors } from '../../constants';

// Screens
import { POSScreen } from '../../features/pos/screens/POSScreen';
import { InventoryScreen } from '../../features/inventory/screens/InventoryScreen';
import { ProductFormScreen } from '../../features/inventory/screens/ProductFormScreen';
import { StockAdjustmentScreen } from '../../features/inventory/screens/StockAdjustmentScreen';
import { SalesHistoryScreen } from '../../features/sales/screens/SalesHistoryScreen';
import { SaleDetailScreen } from '../../features/sales/screens/SaleDetailScreen';
import { ReportsScreen } from '../../features/reports/screens/ReportsScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import { CashierManagementScreen, AddCashierScreen } from '../../features/team/screens';

const Tab = createBottomTabNavigator<OwnerTabParamList>();
const InventoryStack = createNativeStackNavigator<InventoryStackParamList>();
const SalesStack = createNativeStackNavigator<SalesStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

const InventoryNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <InventoryStack.Navigator>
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
    <SalesStack.Navigator>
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
    <SettingsStack.Navigator>
      <SettingsStack.Screen
        name="SettingsMain"
        component={SettingsScreen}
        options={{ headerShown: false }}
      />
      <SettingsStack.Screen
        name="CashierList"
        component={CashierManagementScreen}
        options={{ headerShown: false }}
      />
      <SettingsStack.Screen
        name="AddCashier"
        component={AddCashierScreen}
        options={{ title: t('team.addCashier') }}
      />
    </SettingsStack.Navigator>
  );
};

// Simple text-based tab icons (replace with actual icons later)
const TabIcon: React.FC<{ name: string; color: string }> = ({ name, color }) => {
  const icons: Record<string, string> = {
    pos: '💰',
    inventory: '📦',
    sales: '📋',
    reports: '📊',
    settings: '⚙️',
  };

  return <Text style={{ fontSize: 20, color }}>{icons[name] || '•'}</Text>;
};

export const OwnerNavigator: React.FC = () => {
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
        name="POS"
        component={POSScreen}
        options={{
          tabBarLabel: t('pos.title'),
          tabBarIcon: ({ color }) => <TabIcon name="pos" color={color} />,
        }}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryNavigator}
        options={{
          tabBarLabel: t('inventory.title'),
          tabBarIcon: ({ color }) => <TabIcon name="inventory" color={color} />,
        }}
      />
      <Tab.Screen
        name="Sales"
        component={SalesNavigator}
        options={{
          tabBarLabel: t('sales.title'),
          tabBarIcon: ({ color }) => <TabIcon name="sales" color={color} />,
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          tabBarLabel: t('reports.title'),
          tabBarIcon: ({ color }) => <TabIcon name="reports" color={color} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{
          tabBarLabel: t('settings.title'),
          tabBarIcon: ({ color }) => <TabIcon name="settings" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};
