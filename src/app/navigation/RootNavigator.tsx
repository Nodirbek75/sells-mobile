import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { useAuthStore } from '../../store';
import { AuthNavigator } from './AuthNavigator';
import { OwnerNavigator } from './OwnerNavigator';
import { CashierNavigator } from './CashierNavigator';
import { LoadingSpinner } from '../../shared/components';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, user, isStoreSetupComplete } =
    useAuthStore();

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading..." />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      ) : user?.role === 'owner' ? (
        <Stack.Screen name="OwnerMain" component={OwnerNavigator} />
      ) : (
        <Stack.Screen name="CashierMain" component={CashierNavigator} />
      )}
    </Stack.Navigator>
  );
};
