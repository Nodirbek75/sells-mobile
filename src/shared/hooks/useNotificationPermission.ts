import { useState, useCallback, useEffect } from 'react';
import {
  requestNotificationPermission,
  checkNotificationPermission,
} from '../../services/firebase/messaging';
import { useNotificationStore } from '../../store/notificationStore';

export const useNotificationPermission = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const { setPermission, setFCMToken } = useNotificationStore();

  const checkPermission = useCallback(async () => {
    const enabled = await checkNotificationPermission();
    setHasPermission(enabled);
    setPermission(enabled);
    return enabled;
  }, [setPermission]);

  const requestPermission = useCallback(async () => {
    const result = await requestNotificationPermission();

    if (result.success && result.token) {
      setHasPermission(true);
      setPermission(true);
      setFCMToken(result.token);
      return true;
    }

    setHasPermission(false);
    setPermission(false);
    return false;
  }, [setPermission, setFCMToken]);

  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  return {
    hasPermission,
    requestPermission,
    checkPermission,
  };
};
