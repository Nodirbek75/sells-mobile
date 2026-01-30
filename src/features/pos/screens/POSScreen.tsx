import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { v4 as uuidv4 } from 'uuid';
import { colors, spacing, fontSize, fontWeight } from '../../../constants';
import {
  useSettingsStore,
  useCartStore,
  useProductStore,
  useSalesStore,
  useAuthStore,
  createStockMovement,
} from '../../../store';
import { cartToSaleItems } from '../../../store/cartStore';
import { Product, PaymentMethod, Sale } from '../../../types';
import {
  ProductSearchBar,
  ProductGrid,
  Cart,
  PaymentModal,
  BarcodeScanner,
} from '../components';
import { shareReceipt } from '../../../services/receipt/receiptGenerator';
import { createSale as createFirebaseSale } from '../../../services/firebase';

export const POSScreen: React.FC = () => {
  const { t } = useTranslation();
  const { store, deviceId } = useSettingsStore();
  const { user } = useAuthStore();
  const { items, discount, addItem, removeItem, updateQuantity, clearCart } =
    useCartStore();
  const { searchQuery, setSearchQuery, products } = useProductStore();
  const { addSale } = useSalesStore();

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);

  // Calculate subtotal and total directly
  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const itemTotal = item.unitPrice * item.quantity - item.discount;
      return sum + Math.max(0, itemTotal);
    }, 0);
  }, [items]);

  const total = useMemo(() => {
    return Math.max(0, subtotal - discount);
  }, [subtotal, discount]);

  const handleProductPress = useCallback(
    (product: Product) => {
      addItem({
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
      });
    },
    [addItem],
  );

  const handleUpdateQuantity = useCallback(
    (productId: string, quantity: number) => {
      updateQuantity(productId, quantity);
    },
    [updateQuantity],
  );

  const handleRemoveItem = useCallback(
    (productId: string) => {
      removeItem(productId);
    },
    [removeItem],
  );

  const handleCheckout = useCallback(() => {
    if (items.length === 0) {
      Alert.alert(t('common.error'), t('pos.emptyCart'));
      return;
    }
    setShowPaymentModal(true);
  }, [items.length, t]);

  const handleClearCart = useCallback(() => {
    Alert.alert(t('pos.clearCart'), t('common.confirm') + '?', [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.confirm'),
        style: 'destructive',
        onPress: clearCart,
      },
    ]);
  }, [clearCart, t]);

  const handleCompleteSale = useCallback(
    async (paymentMethod: PaymentMethod) => {
      if (!store || !user) return;

      const saleItems = cartToSaleItems(items);

      const sale: Sale = {
        id: uuidv4(),
        storeId: store.id,
        deviceId: deviceId,
        cashierId: user.id,
        cashierName: user.name,
        items: saleItems,
        subtotal,
        discount,
        total,
        paymentMethod,
        status: 'pending_sync',
        createdAt: new Date(),
      };

      // Save sale to Firebase (real-time sync will update local store)
      // Firebase createSale also handles stock decrements in a batch
      try {
        await createFirebaseSale(store.id, sale);
      } catch (firebaseError) {
        console.warn(
          'Firebase sale sync failed, saving locally:',
          firebaseError,
        );
        // Fallback to local-only if Firebase fails (offline support)
        addSale(sale);
        const { updateStock } = useProductStore.getState();
        items.forEach(item => {
          updateStock(item.productId, -item.quantity);
        });
      }

      // Create stock movement records locally
      const { getProductById } = useProductStore.getState();
      items.forEach(item => {
        const product = getProductById(item.productId);
        if (product) {
          createStockMovement(
            store.id,
            item.productId,
            'SALE',
            -item.quantity,
            product.stockQuantity,
            user.id,
            { refId: sale.id },
          );
        }
      });

      // Clear the cart
      clearCart();

      // Close payment modal
      setShowPaymentModal(false);

      // Show success and offer to share receipt
      setCompletedSale(sale);

      Alert.alert(t('payment.saleComplete'), '', [
        {
          text: t('payment.shareReceipt'),
          onPress: () => handleShareReceipt(sale),
        },
        {
          text: t('payment.newSale'),
          onPress: () => setCompletedSale(null),
        },
      ]);
    },
    [
      store,
      user,
      items,
      subtotal,
      discount,
      total,
      deviceId,
      addSale,
      clearCart,
      t,
    ],
  );

  const handleShareReceipt = useCallback(
    async (sale: Sale) => {
      if (!store) return;

      try {
        await shareReceipt({ sale, store });
      } catch (error) {
        console.error('Failed to share receipt:', error);
      }
      setCompletedSale(null);
    },
    [store],
  );

  const handleScanBarcode = useCallback(() => {
    setShowScanner(true);
  }, []);

  const handleBarcodeScan = useCallback(
    (barcode: string) => {
      setShowScanner(false);

      // Find product by barcode
      const product = products.find(
        p => p.barcode?.toLowerCase() === barcode.toLowerCase() && p.isActive,
      );

      if (product) {
        // Add product to cart
        addItem({
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.price,
        });
      } else {
        Alert.alert(
          t('scanner.productNotFound'),
          `${t('inventory.barcode')}: ${barcode}`,
          [{ text: t('common.done') }],
        );
      }
    },
    [products, addItem, t],
  );

  const activeProducts = useMemo(() => {
    let filtered = products.filter(p => p.isActive);

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.name.toLowerCase().includes(query) ||
          p.barcode?.toLowerCase().includes(query),
      );
    }

    return filtered;
  }, [products, searchQuery]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('pos.title')}</Text>
        {store && <Text style={styles.storeName}>{store.name}</Text>}
      </View>

      <View style={styles.content}>
        <View style={styles.productsSection}>
          <ProductSearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onScanPress={handleScanBarcode}
          />
          <View style={styles.gridContainer}>
            <ProductGrid
              products={activeProducts}
              currency={store?.currency || 'UZS'}
              onProductPress={handleProductPress}
            />
          </View>
        </View>

        <View style={styles.cartSection}>
          <Cart
            items={items}
            currency={store?.currency || 'UZS'}
            subtotal={subtotal}
            discount={discount}
            total={total}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onCheckout={handleCheckout}
            onClearCart={handleClearCart}
          />
        </View>
      </View>

      <PaymentModal
        visible={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        total={total}
        currency={store?.currency || 'UZS'}
        acceptsCard={store?.acceptsCard || false}
        onCompleteSale={handleCompleteSale}
      />

      <Modal
        visible={showScanner}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowScanner(false)}
      >
        <BarcodeScanner
          onScan={handleBarcodeScan}
          onClose={() => setShowScanner(false)}
        />
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  storeName: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
  },
  productsSection: {
    flex: 2,
    padding: spacing.md,
  },
  gridContainer: {
    flex: 1,
    marginTop: spacing.md,
  },
  cartSection: {
    flex: 1,
    backgroundColor: colors.surface,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
  },
});
