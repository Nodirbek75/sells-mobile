import { useEffect } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { useSettingsStore } from '../../store';

export const useNetworkStatus = () => {
  const { isOnline, setOnlineStatus } = useSettingsStore();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const online = state.isConnected ?? false;
      setOnlineStatus(online);
    });

    // Check initial status
    NetInfo.fetch().then((state) => {
      setOnlineStatus(state.isConnected ?? false);
    });

    return () => {
      unsubscribe();
    };
  }, [setOnlineStatus]);

  return { isOnline };
};
