import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { CashierTabParamList, SalesStackParamList } from './types';
import { colors } from '../../constants';

// Screens
import { POSScreen } from '../../features/pos/screens/POSScreen';
import { SalesHistoryScreen } from '../../features/sales/screens/SalesHistoryScreen';
import { SaleDetailScreen } from '../../features/sales/screens/SaleDetailScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';

const Tab = createBottomTabNavigator<CashierTabParamList>();
const SalesStack = createNativeStackNavigator<SalesStackParamList>();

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

// Simple text-based tab icons (replace with actual icons later)
const TabIcon: React.FC<{ name: string; color: string }> = ({ name, color }) => {
  const icons: Record<string, string> = {
    pos: '💰',
    sales: '📋',
    settings: '⚙️',
  };

  return <Text style={{ fontSize: 20, color }}>{icons[name] || '•'}</Text>;
};

export const CashierNavigator: React.FC = () => {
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
        name="Sales"
        component={SalesNavigator}
        options={{
          tabBarLabel: t('sales.title'),
          tabBarIcon: ({ color }) => <TabIcon name="sales" color={color} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: t('settings.title'),
          tabBarIcon: ({ color }) => <TabIcon name="settings" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};
