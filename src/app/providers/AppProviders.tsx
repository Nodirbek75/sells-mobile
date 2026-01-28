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

  useEffect(() => {
    // Initialize device ID for offline sync
    initializeDeviceId();

    // Set language from persisted settings
    if (language) {
      i18n.changeLanguage(language);
    }

    // Mark loading as complete after hydration
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 100);

    return () => clearTimeout(timeout);
  }, []);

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
