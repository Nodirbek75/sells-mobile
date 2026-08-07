import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  StoreSetup: {
    userId: string;
    userEmail: string;
    userName: string;
  };
  PendingApproval: {
    userId: string;
  };
};

// Settings Stack (nested in Owner tabs)
export type SettingsStackParamList = {
  SettingsMain: undefined;
  CashierList: undefined;
  AddCashier: undefined;
};

// Owner Tab Navigator (Owner Mode - no POS)
export type OwnerTabParamList = {
  Reports: undefined;
  Inventory: NavigatorScreenParams<InventoryStackParamList>;
  Sales: NavigatorScreenParams<SalesStackParamList>;
  Settings: NavigatorScreenParams<SettingsStackParamList>;
};

// Cashier Stack Navigator (POS main screen with Sales/Settings as stack screens)
export type CashierStackParamList = {
  POSMain: undefined;
  Sales: NavigatorScreenParams<SalesStackParamList>;
  Settings: NavigatorScreenParams<SettingsStackParamList>;
};

// Inventory Stack (nested in Owner tabs)
export type InventoryStackParamList = {
  InventoryList: undefined;
  ProductForm: { productId?: string };
  StockAdjustment: { productId: string };
};

// Sales Stack (nested in tabs)
export type SalesStackParamList = {
  SalesHistory: undefined;
  SaleDetail: { saleId: string };
};

// Team Stack (nested in Owner tabs)
export type TeamStackParamList = {
  CashierList: undefined;
  AddCashier: undefined;
};

// Root Navigator
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  OwnerMain: NavigatorScreenParams<OwnerTabParamList>;
  CashierMain: NavigatorScreenParams<CashierStackParamList>;
};

// Screen props types
export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type OwnerTabScreenProps<T extends keyof OwnerTabParamList> =
  BottomTabScreenProps<OwnerTabParamList, T>;

export type CashierStackScreenProps<T extends keyof CashierStackParamList> =
  NativeStackScreenProps<CashierStackParamList, T>;

export type InventoryStackScreenProps<T extends keyof InventoryStackParamList> =
  NativeStackScreenProps<InventoryStackParamList, T>;

export type SalesStackScreenProps<T extends keyof SalesStackParamList> =
  NativeStackScreenProps<SalesStackParamList, T>;

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

// Declaration for useNavigation hook
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
