import { v4 as uuidv4 } from 'uuid';

// Generate a unique device ID on first launch
let deviceId: string | null = null;

export const getDeviceId = (): string => {
  if (!deviceId) {
    deviceId = uuidv4();
  }
  return deviceId;
};

export const setDeviceId = (id: string): void => {
  deviceId = id;
};

export const config = {
  // App info
  appName: 'Sells',
  appVersion: '1.0.0',

  // Default settings
  defaultCurrency: 'UZS' as const,
  defaultLanguage: 'uz' as const,

  // Stock alerts
  defaultLowStockThreshold: 10,

  // Sync settings
  syncIntervalMs: 30000, // 30 seconds
  maxRetryAttempts: 3,

  // Pagination
  defaultPageSize: 20,

  // Search
  searchDebounceMs: 300,
} as const;
