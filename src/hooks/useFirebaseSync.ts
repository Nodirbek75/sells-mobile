import { useEffect, useRef, useState } from 'react';
import { useAuthStore, useProductStore, useSalesStore, useSettingsStore } from '../store';
import { subscribeToProducts, subscribeToSales, getStore, syncPendingSales } from '../services/firebase';

export const useFirebaseSync = () => {
  const { user, isAuthenticated, isStoreSetupComplete } = useAuthStore();
  const { setProducts } = useProductStore();
  const { setSales, getPendingSales, updateSaleStatus } = useSalesStore();
  const { store, setStore, isOnline, setLastSyncAt } = useSettingsStore();
  const [isSyncing, setIsSyncing] = useState(false);

  const unsubscribeProductsRef = useRef<(() => void) | null>(null);
  const unsubscribeSalesRef = useRef<(() => void) | null>(null);
  const lastOnlineRef = useRef(isOnline);

  useEffect(() => {
    // Only sync when authenticated and store is set up
    if (!isAuthenticated || !isStoreSetupComplete || !user?.storeId) {
      return;
    }

    const storeId = user.storeId;

    // Fetch store data if not already loaded
    const fetchStore = async () => {
      if (!store || store.id !== storeId) {
        const storeData = await getStore(storeId);
        if (storeData) {
          setStore(storeData);
        }
      }
    };

    fetchStore();

    // Subscribe to products
    unsubscribeProductsRef.current = subscribeToProducts(storeId, (products) => {
      console.log('Products synced:', products.length);
      setProducts(products);
    });

    // Subscribe to sales
    unsubscribeSalesRef.current = subscribeToSales(storeId, (sales) => {
      console.log('Sales synced:', sales.length);
      setSales(sales);
    });

    // Cleanup subscriptions on unmount or when user changes
    return () => {
      if (unsubscribeProductsRef.current) {
        unsubscribeProductsRef.current();
        unsubscribeProductsRef.current = null;
      }
      if (unsubscribeSalesRef.current) {
        unsubscribeSalesRef.current();
        unsubscribeSalesRef.current = null;
      }
    };
  }, [isAuthenticated, isStoreSetupComplete, user?.storeId]);

  // Sync pending sales when coming back online
  useEffect(() => {
    const wasOffline = !lastOnlineRef.current;
    const isNowOnline = isOnline;

    if (wasOffline && isNowOnline && isAuthenticated && user?.storeId) {
      const syncData = async () => {
        setIsSyncing(true);
        try {
          const pendingSales = getPendingSales();

          if (pendingSales.length > 0) {
            console.log(`Syncing ${pendingSales.length} pending sales...`);
            const result = await syncPendingSales(user.storeId, pendingSales);

            // Update status of synced sales
            result.synced.forEach((saleId) => {
              updateSaleStatus(saleId, 'completed', new Date());
            });

            console.log(`Synced ${result.synced.length} sales, ${result.failed.length} failed`);
          }

          setLastSyncAt(new Date());
        } catch (error) {
          console.error('Failed to sync pending data:', error);
        } finally {
          setIsSyncing(false);
        }
      };

      syncData();
    }

    lastOnlineRef.current = isOnline;
  }, [isOnline, isAuthenticated, user?.storeId, getPendingSales, updateSaleStatus, setLastSyncAt]);

  return {
    isConnected: isAuthenticated && isStoreSetupComplete && !!user?.storeId,
    isSyncing,
  };
};
