export interface UserPermissions {
  canViewReports: boolean;
  canEditProducts: boolean;
  canAdjustStock: boolean;
  canManageUsers: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'cashier';
  storeId: string;
  permissions: UserPermissions;
  createdAt: Date;
  username?: string;
  approved?: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isStoreSetupComplete: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface CashierLoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export const DEFAULT_OWNER_PERMISSIONS: UserPermissions = {
  canViewReports: true,
  canEditProducts: true,
  canAdjustStock: true,
  canManageUsers: true,
};

export const DEFAULT_CASHIER_PERMISSIONS: UserPermissions = {
  canViewReports: false,
  canEditProducts: false,
  canAdjustStock: false,
  canManageUsers: false,
};
