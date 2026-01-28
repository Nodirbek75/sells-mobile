import React from 'react';
import { StatusBar } from 'react-native';
import { AppProviders } from './providers';
import { RootNavigator } from './navigation';
import { colors } from '../constants';

const App: React.FC = () => {
  return (
    <AppProviders>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
      />
      <RootNavigator />
    </AppProviders>
  );
};

export default App;
