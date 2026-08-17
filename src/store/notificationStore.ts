import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NotificationData } from '../services/firebase/messaging';

interface PendingTokenUpdate {
  userId: string;
  deviceId: string;
  token: string;
}

interface NotificationState {
  hasPermission: boolean;
  fcmToken: string | null;
  lastNotification: NotificationData | null;
  unreadCount: number;
  isInitialized: boolean;
  pendingTokenUpdate: PendingTokenUpdate | null;
}

interface NotificationActions {
  setPermission: (hasPermission: boolean) => void;
  setFCMToken: (token: string | null) => void;
  setLastNotification: (notification: NotificationData | null) => void;
  incrementUnread: () => void;
  resetUnread: () => void;
  setInitialized: (initialized: boolean) => void;
  setPendingTokenUpdate: (update: PendingTokenUpdate | null) => void;
}

const initialState: NotificationState = {
  hasPermission: false,
  fcmToken: null,
  lastNotification: null,
  unreadCount: 0,
  isInitialized: false,
  pendingTokenUpdate: null,
};

export const useNotificationStore = create<NotificationState & NotificationActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setPermission: (hasPermission) => set({ hasPermission }),

      setFCMToken: (token) => set({ fcmToken: token }),

      setLastNotification: (notification) =>
        set({ lastNotification: notification }),

      incrementUnread: () =>
        set((state) => ({ unreadCount: state.unreadCount + 1 })),

      resetUnread: () => set({ unreadCount: 0 }),

      setInitialized: (initialized) => set({ isInitialized: initialized }),

      setPendingTokenUpdate: (update) => set({ pendingTokenUpdate: update }),
    }),
    {
      name: 'notification-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        hasPermission: state.hasPermission,
        fcmToken: state.fcmToken,
        unreadCount: state.unreadCount,
        isInitialized: state.isInitialized,
        pendingTokenUpdate: state.pendingTokenUpdate,
      }),
    },
  ),
);
