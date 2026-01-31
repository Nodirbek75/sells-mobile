import React, { useEffect } from 'react';
import { StatusBar, View, StyleSheet } from 'react-native';
import { AppProviders } from './providers';
import { RootNavigator } from './navigation';
import { colors } from '../constants';
import { useFirebaseSync } from '../hooks';
import { NetworkStatusBanner } from '../shared/components';
import { ensureDefaultCategories } from '../services/firebase';

const AppContent: React.FC = () => {
  // Initialize Firebase sync when authenticated
  useFirebaseSync();

  // Ensure default categories exist in Firebase
  useEffect(() => {
    ensureDefaultCategories();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
      />
      <NetworkStatusBanner />
      <RootNavigator />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

const App: React.FC = () => {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
};

export default App;
