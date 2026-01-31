import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Store, Currency } from '../types';
import { config, getDeviceId, setDeviceId } from '../constants';

type Language = 'uz' | 'ru' | 'en';
export type OwnerViewMode = 'cashier' | 'owner';

interface SettingsState {
  store: Store | null;
  language: Language;
  deviceId: string;
  isOnline: boolean;
  lastSyncAt: Date | null;
  ownerViewMode: OwnerViewMode;
}

interface SettingsActions {
  setStore: (store: Store | null) => void;
  updateStore: (updates: Partial<Store>) => void;
  setLanguage: (language: Language) => void;
  setOnlineStatus: (isOnline: boolean) => void;
  setLastSyncAt: (date: Date | null) => void;
  initializeDeviceId: () => void;
  setOwnerViewMode: (mode: OwnerViewMode) => void;
}

const initialState: SettingsState = {
  store: null,
  language: config.defaultLanguage,
  deviceId: '',
  isOnline: true,
  lastSyncAt: null,
  ownerViewMode: 'owner',
};

export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setStore: (store) => set({ store }),

      updateStore: (updates) => {
        const currentStore = get().store;
        if (currentStore) {
          set({ store: { ...currentStore, ...updates } });
        }
      },

      setLanguage: (language) => set({ language }),

      setOnlineStatus: (isOnline) => set({ isOnline }),

      setLastSyncAt: (date) => set({ lastSyncAt: date }),

      initializeDeviceId: () => {
        const existingId = get().deviceId;
        if (existingId) {
          setDeviceId(existingId);
        } else {
          const newId = getDeviceId();
          set({ deviceId: newId });
        }
      },

      setOwnerViewMode: (mode) => set({ ownerViewMode: mode }),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        store: state.store,
        language: state.language,
        deviceId: state.deviceId,
        lastSyncAt: state.lastSyncAt,
        ownerViewMode: state.ownerViewMode,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.deviceId) {
          setDeviceId(state.deviceId);
        }
      },
    }
  )
);
