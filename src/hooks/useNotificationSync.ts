import { useEffect, useRef } from 'react';
import messaging from '@react-native-firebase/messaging';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';
import { useNotificationStore } from '../store/notificationStore';
import {
  requestNotificationPermission,
  saveFCMToken,
  displayNotification,
} from '../services/firebase/messaging';

export const useNotificationSync = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { deviceId, isOnline } = useSettingsStore();
  const {
    setFCMToken,
    setLastNotification,
    setInitialized,
    incrementUnread,
    pendingTokenUpdate,
    setPendingTokenUpdate,
    setPermission,
  } = useNotificationStore();

  const unsubscribeTokenRefresh = useRef<(() => void) | null>(null);
  const unsubscribeForeground = useRef<(() => void) | null>(null);

  // Initialize FCM for authenticated owners only
  useEffect(() => {
    // Only initialize for owners
    if (!isAuthenticated || user?.role !== 'owner' || !user?.id) {
      console.log('Skipping FCM initialization - not an authenticated owner');
      return;
    }

    const setupMessaging = async () => {
      console.log('Initializing FCM for owner:', user.id);

      // Request permission
      const result = await requestNotificationPermission();

      if (result.success && result.token) {
        setFCMToken(result.token);
        setPermission(true);

        // Save token to Firestore
        try {
          await saveFCMToken(user.id, deviceId, result.token);
        } catch (error) {
          console.error('Failed to save FCM token, will retry when online:', error);
          // Store for later sync when online
          setPendingTokenUpdate({
            userId: user.id,
            deviceId,
            token: result.token,
          });
        }
      } else {
        console.log('FCM permission denied or no token:', result.error);
        setPermission(false);
      }

      setInitialized(true);
    };

    setupMessaging();

    // Token refresh listener
    unsubscribeTokenRefresh.current = messaging().onTokenRefresh(async (token) => {
      console.log('FCM token refreshed:', token.substring(0, 20) + '...');
      setFCMToken(token);

      if (user.id) {
        try {
          await saveFCMToken(user.id, deviceId, token);
        } catch (error) {
          console.error('Failed to save refreshed FCM token:', error);
          setPendingTokenUpdate({
            userId: user.id,
            deviceId,
            token,
          });
        }
      }
    });

    // Foreground message handler
    unsubscribeForeground.current = messaging().onMessage(async (remoteMessage) => {
      console.log('Foreground notification received:', remoteMessage.notification?.title);

      // Display notification using Notifee
      await displayNotification(remoteMessage);

      // Update store
      if (remoteMessage.data) {
        setLastNotification(remoteMessage.data as any);
        incrementUnread();
      }
    });

    // Cleanup
    return () => {
      if (unsubscribeTokenRefresh.current) {
        unsubscribeTokenRefresh.current();
      }
      if (unsubscribeForeground.current) {
        unsubscribeForeground.current();
      }
    };
  }, [isAuthenticated, user?.id, user?.role, deviceId]);

  // Sync pending token update when back online
  useEffect(() => {
    if (isOnline && pendingTokenUpdate && user?.id) {
      const syncToken = async () => {
        try {
          console.log('Syncing pending FCM token update...');
          await saveFCMToken(
            pendingTokenUpdate.userId,
            pendingTokenUpdate.deviceId,
            pendingTokenUpdate.token,
          );
          setPendingTokenUpdate(null);
          console.log('Pending FCM token synced successfully');
        } catch (error) {
          console.error('Failed to sync pending FCM token:', error);
        }
      };

      syncToken();
    }
  }, [isOnline, pendingTokenUpdate, user?.id]);
};
