import { useEffect, useRef } from 'react';
import { useAuthStore, useProductStore, useSalesStore, useSettingsStore } from '../store';
import { subscribeToProducts, subscribeToSales, getStore } from '../services/firebase';

export const useFirebaseSync = () => {
  const { user, isAuthenticated, isStoreSetupComplete } = useAuthStore();
  const { setProducts } = useProductStore();
  const { setSales } = useSalesStore();
  const { store, setStore } = useSettingsStore();

  const unsubscribeProductsRef = useRef<(() => void) | null>(null);
  const unsubscribeSalesRef = useRef<(() => void) | null>(null);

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

  return {
    isConnected: isAuthenticated && isStoreSetupComplete && !!user?.storeId,
  };
};
