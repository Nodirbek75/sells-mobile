import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../locales';
import { useSettingsStore, useAuthStore } from '../../store';
import { useNetworkStatus } from '../../shared/hooks';

interface AppProvidersProps {
  children: React.ReactNode;
}

const AppInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { initializeDeviceId, language } = useSettingsStore();
  const { setLoading } = useAuthStore();

  // Initialize network status listener
  useNetworkStatus();

  // Initialize device ID once on mount
  useEffect(() => {
    initializeDeviceId();
  }, [initializeDeviceId]);

  // Sync i18n language whenever the persisted language changes (on rehydration)
  useEffect(() => {
    if (language) {
      i18n.changeLanguage(language);
    }
  }, [language]);

  // Mark loading as complete after initial mount
  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 100);

    return () => clearTimeout(timeout);
  }, [setLoading]);

  return <>{children}</>;
};

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <NavigationContainer>
          <AppInitializer>{children}</AppInitializer>
        </NavigationContainer>
      </SafeAreaProvider>
    </I18nextProvider>
  );
};
