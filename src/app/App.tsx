import React from 'react';
import { StatusBar } from 'react-native';
import { AppProviders } from './providers';
import { RootNavigator } from './navigation';
import { colors } from '../constants';
import { useFirebaseSync } from '../hooks';

const AppContent: React.FC = () => {
  // Initialize Firebase sync when authenticated
  useFirebaseSync();

  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
      />
      <RootNavigator />
    </>
  );
};

const App: React.FC = () => {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
};

export default App;
