import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Modal,
  TouchableOpacity,
  TextInput,
  Keyboard,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { v4 as uuidv4 } from 'uuid';
import {
  colors,
  spacing,
  fontSize,
  fontWeight,
  borderRadius,
  fontFamily,
} from '../../../constants';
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
import { Cart, PaymentModal, BarcodeScanner } from '../components';
import { ProductsModalScreen } from './ProductsModalScreen';
import { shareReceipt } from '../../../services/receipt/receiptGenerator';
import { createSale as createFirebaseSale } from '../../../services/firebase';
import { formatCurrency } from '../../../shared/utils';
import { Card } from '../../../shared/components';

export const POSScreen: React.FC = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { store, deviceId } = useSettingsStore();
  const { user } = useAuthStore();
  const { items, discount, addItem, removeItem, updateQuantity, clearCart } =
    useCartStore();
  const { products } = useProductStore();
  const { addSale, getTodaySales } = useSalesStore();

  // Get today's sales summary
  const todaySales = useMemo(() => getTodaySales(), [getTodaySales]);
  const todayRevenue = useMemo(() => {
    return todaySales.reduce((sum, sale) => sum + sale.total, 0);
  }, [todaySales]);
  const todayCashSales = useMemo(() => {
    return todaySales
      .filter(s => s.paymentMethod === 'cash')
      .reduce((sum, s) => sum + s.total, 0);
  }, [todaySales]);
  const todayCardSales = useMemo(() => {
    return todaySales
      .filter(s => s.paymentMethod === 'card')
      .reduce((sum, s) => sum + s.total, 0);
  }, [todaySales]);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showProductsModal, setShowProductsModal] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);

  const searchInputRef = useRef<TextInput>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Calculate subtotal and total
  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const itemTotal = item.unitPrice * item.quantity - item.discount;
      return sum + Math.max(0, itemTotal);
    }, 0);
  }, [items]);

  const total = useMemo(() => {
    return Math.max(0, subtotal - discount);
  }, [subtotal, discount]);

  // Search products
  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const results = products.filter(
        p =>
          p.isActive &&
          (p.name.toLowerCase().includes(query) ||
            p.barcode?.toLowerCase().includes(query)),
      );
      setSearchResults(results.slice(0, 5));
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, products]);

  // Handle search panel animation
  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: showSearchInput ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();

    if (showSearchInput) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [showSearchInput, slideAnim]);

  const handleProductPress = useCallback(
    (product: Product) => {
      if (product.stockQuantity <= 0) {
        Alert.alert(t('inventory.outOfStock'));
        return;
      }
      addItem({
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
      });
      setSearchQuery('');
      setShowSearchInput(false);
      Keyboard.dismiss();
    },
    [addItem, t],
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

      try {
        await createFirebaseSale(store.id, sale);
      } catch (firebaseError) {
        console.warn(
          'Firebase sale sync failed, saving locally:',
          firebaseError,
        );
        addSale(sale);
        const { updateStock } = useProductStore.getState();
        items.forEach(item => {
          updateStock(item.productId, -item.quantity);
        });
      }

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

      clearCart();
      setShowPaymentModal(false);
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

  const handleBarcodeScan = useCallback(
    (barcode: string) => {
      setShowScanner(false);

      const product = products.find(
        p => p.barcode?.toLowerCase() === barcode.toLowerCase() && p.isActive,
      );

      if (product) {
        if (product.stockQuantity <= 0) {
          Alert.alert(t('inventory.outOfStock'));
          return;
        }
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

  const handleSearchPress = () => {
    setShowSearchInput(true);
  };

  const handleSearchClose = () => {
    setShowSearchInput(false);
    setSearchQuery('');
    Keyboard.dismiss();
  };

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [300, 0],
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{t('pos.title')}</Text>
          {store && <Text style={styles.storeName}>{store.name}</Text>}
        </View>
        {items.length > 0 && (
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{items.length}</Text>
          </View>
        )}
      </View>

      {/* Main Content */}
      <View style={styles.cartContainer}>
        {items.length > 0 ? (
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
        ) : (
          /* Daily Summary View when cart is empty */
          <ScrollView
            style={styles.summaryContainer}
            contentContainerStyle={styles.summaryContent}
          >
            <Text style={styles.summaryTitle}>{t('reports.dailySummary')}</Text>

            {/* Summary Card - matching SalesHistoryScreen design */}
            <Card style={styles.summaryCard}>
              <View style={styles.summaryMain}>
                <Text style={styles.summaryLabel}>
                  {t('reports.totalRevenue')}
                </Text>
                <Text style={styles.summaryValue}>
                  {formatCurrency(todayRevenue, store?.currency || 'UZS')}
                </Text>
                <Text style={styles.summaryCount}>
                  {todaySales.length} {t('reports.sales')}
                </Text>
              </View>
              <View style={styles.summaryBreakdown}>
                <View style={styles.breakdownItem}>
                  <Icon name="cash" size={24} color={colors.success} />
                  <Text style={styles.breakdownValue}>
                    {formatCurrency(todayCashSales, store?.currency || 'UZS')}
                  </Text>
                </View>
                <View style={styles.breakdownItem}>
                  <Icon name="credit-card" size={24} color={colors.primary} />
                  <Text style={styles.breakdownValue}>
                    {formatCurrency(todayCardSales, store?.currency || 'UZS')}
                  </Text>
                </View>
              </View>
            </Card>

            {/* Quick Actions Hint */}
            <View style={styles.hintContainer}>
              <Text style={styles.hintText}>{t('pos.addProducts')}</Text>
            </View>
          </ScrollView>
        )}
      </View>

      {/* Floating Action Bar */}
      <View style={styles.floatingBar}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleSearchPress}
          activeOpacity={0.8}
        >
          <Icon name="magnify" size={24} color={colors.textPrimary} />
          <Text style={styles.actionButtonTxt}>{t('common.search')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowScanner(true)}
          activeOpacity={0.8}
        >
          <Icon name="barcode-scan" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowProductsModal(true)}
          activeOpacity={0.8}
        >
          <Icon
            name="view-grid-plus-outline"
            size={24}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
      </View>

      {/* Search Overlay */}
      {showSearchInput && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.searchOverlay}
        >
          <TouchableOpacity
            style={styles.searchBackdrop}
            activeOpacity={1}
            onPress={handleSearchClose}
          />
          <Animated.View
            style={[styles.searchPanel, { transform: [{ translateY }] }]}
          >
            {/* Search Results */}
            {searchResults.length > 0 && (
              <View style={styles.searchResults}>
                {searchResults.map(product => (
                  <TouchableOpacity
                    key={product.id}
                    style={styles.searchResultItem}
                    onPress={() => handleProductPress(product)}
                  >
                    <View style={styles.searchResultInfo}>
                      <Text style={styles.searchResultName} numberOfLines={1}>
                        {product.name}
                      </Text>
                      <Text style={styles.searchResultStock}>
                        {t('inventory.stock')}: {product.stockQuantity}
                      </Text>
                    </View>
                    <Text style={styles.searchResultPrice}>
                      {formatCurrency(product.price, store?.currency || 'UZS')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Search Input */}
            <View
              style={[
                styles.searchInputContainer,
                { paddingBottom: insets.bottom },
              ]}
            >
              <TextInput
                ref={searchInputRef}
                style={styles.searchInput}
                placeholder={t('pos.searchProducts')}
                placeholderTextColor={colors.textDisabled}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
              />
              <TouchableOpacity
                style={styles.searchCloseButton}
                onPress={handleSearchClose}
              >
                <Text style={styles.searchCloseText}>{t('common.cancel')}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      )}

      {/* Payment Modal */}
      <PaymentModal
        visible={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        total={total}
        currency={store?.currency || 'UZS'}
        acceptsCard={store?.acceptsCard || false}
        onCompleteSale={handleCompleteSale}
      />

      {/* Barcode Scanner Modal */}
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

      {/* Products Modal */}
      <Modal
        visible={showProductsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowProductsModal(false)}
      >
        <ProductsModalScreen onClose={() => setShowProductsModal(false)} />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    marginTop: 2,
  },
  cartBadge: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  cartBadgeText: {
    color: colors.textInverse,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  cartContainer: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  floatingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xs,
    borderRadius: borderRadius.full,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonTxt: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.md,
    marginLeft: spacing.xs,
  },
  // Search Overlay Styles
  searchOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  searchBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  searchPanel: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '60%',
  },
  searchResults: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  searchResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchResultInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  searchResultName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  searchResultStock: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  searchResultPrice: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSize.md,
    color: colors.textPrimary,
    marginRight: spacing.sm,
  },
  searchCloseButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  searchCloseText: {
    fontSize: fontSize.md,
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
  // Daily Summary Styles
  summaryContainer: {
    flex: 1,
  },
  summaryContent: {
    padding: spacing.md,
  },
  summaryTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  summaryCard: {
    marginBottom: spacing.md,
  },
  summaryMain: {
    alignItems: 'center',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.md,
  },
  summaryLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  summaryCount: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  summaryBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  breakdownItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  breakdownValue: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
  },
  hintContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  hintText: {
    fontSize: fontSize.md,
    color: colors.textDisabled,
    textAlign: 'center',
  },
});
