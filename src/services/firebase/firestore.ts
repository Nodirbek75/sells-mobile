import firestore from '@react-native-firebase/firestore';
import { db } from './config';
import { Product, Sale, Store, StockMovement } from '../../types';

// ==================== STORE OPERATIONS ====================

export const createStore = async (store: Store): Promise<void> => {
  await db().collection('stores').doc(store.id).set({
    ...store,
    createdAt: firestore.FieldValue.serverTimestamp(),
  });
};

export const getStore = async (storeId: string): Promise<Store | null> => {
  const doc = await db().collection('stores').doc(storeId).get();
  if (!doc.exists) return null;

  const data = doc.data();
  return {
    id: doc.id,
    name: data?.name || '',
    address: data?.address,
    phone: data?.phone,
    currency: data?.currency || 'UZS',
    ownerId: data?.ownerId || '',
    acceptsCard: data?.acceptsCard || false,
    createdAt: data?.createdAt?.toDate() || new Date(),
  } as Store;
};

export const updateStore = async (storeId: string, updates: Partial<Store>): Promise<void> => {
  await db().collection('stores').doc(storeId).update({
    ...updates,
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
};

// ==================== PRODUCT OPERATIONS ====================

export const createProduct = async (storeId: string, product: Product): Promise<void> => {
  await db()
    .collection('stores')
    .doc(storeId)
    .collection('products')
    .doc(product.id)
    .set({
      ...product,
      createdAt: firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp(),
    });
};

export const updateProduct = async (
  storeId: string,
  productId: string,
  updates: Partial<Product>
): Promise<void> => {
  await db()
    .collection('stores')
    .doc(storeId)
    .collection('products')
    .doc(productId)
    .update({
      ...updates,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    });
};

export const deleteProduct = async (storeId: string, productId: string): Promise<void> => {
  await db()
    .collection('stores')
    .doc(storeId)
    .collection('products')
    .doc(productId)
    .delete();
};

export const getProducts = async (storeId: string): Promise<Product[]> => {
  const snapshot = await db()
    .collection('stores')
    .doc(storeId)
    .collection('products')
    .orderBy('name')
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      storeId,
      name: data.name || '',
      barcode: data.barcode,
      price: data.price || 0,
      stockQuantity: data.stockQuantity || 0,
      lowStockThreshold: data.lowStockThreshold || 5,
      isActive: data.isActive !== false,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as Product;
  });
};

export const subscribeToProducts = (
  storeId: string,
  callback: (products: Product[]) => void
) => {
  return db()
    .collection('stores')
    .doc(storeId)
    .collection('products')
    .orderBy('name')
    .onSnapshot((snapshot) => {
      const products = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          storeId,
          name: data.name || '',
          barcode: data.barcode,
          price: data.price || 0,
          stockQuantity: data.stockQuantity || 0,
          lowStockThreshold: data.lowStockThreshold || 5,
          isActive: data.isActive !== false,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as Product;
      });
      callback(products);
    });
};

// ==================== SALE OPERATIONS ====================

export const createSale = async (storeId: string, sale: Sale): Promise<void> => {
  const batch = db().batch();

  // Create sale document
  const saleRef = db()
    .collection('stores')
    .doc(storeId)
    .collection('sales')
    .doc(sale.id);

  batch.set(saleRef, {
    ...sale,
    createdAt: firestore.FieldValue.serverTimestamp(),
    status: 'completed',
    syncedAt: firestore.FieldValue.serverTimestamp(),
  });

  // Update product stock for each item
  for (const item of sale.items) {
    const productRef = db()
      .collection('stores')
      .doc(storeId)
      .collection('products')
      .doc(item.productId);

    batch.update(productRef, {
      stockQuantity: firestore.FieldValue.increment(-item.quantity),
      updatedAt: firestore.FieldValue.serverTimestamp(),
    });
  }

  await batch.commit();
};

export const getSales = async (storeId: string, limit = 100): Promise<Sale[]> => {
  const snapshot = await db()
    .collection('stores')
    .doc(storeId)
    .collection('sales')
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      storeId,
      deviceId: data.deviceId || '',
      cashierId: data.cashierId || '',
      cashierName: data.cashierName || '',
      items: data.items || [],
      subtotal: data.subtotal || 0,
      discount: data.discount || 0,
      total: data.total || 0,
      paymentMethod: data.paymentMethod || 'cash',
      status: data.status || 'completed',
      createdAt: data.createdAt?.toDate() || new Date(),
      syncedAt: data.syncedAt?.toDate(),
    } as Sale;
  });
};

export const subscribeToSales = (
  storeId: string,
  callback: (sales: Sale[]) => void,
  limit = 100
) => {
  return db()
    .collection('stores')
    .doc(storeId)
    .collection('sales')
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .onSnapshot((snapshot) => {
      const sales = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          storeId,
          deviceId: data.deviceId || '',
          cashierId: data.cashierId || '',
          cashierName: data.cashierName || '',
          items: data.items || [],
          subtotal: data.subtotal || 0,
          discount: data.discount || 0,
          total: data.total || 0,
          paymentMethod: data.paymentMethod || 'cash',
          status: data.status || 'completed',
          createdAt: data.createdAt?.toDate() || new Date(),
          syncedAt: data.syncedAt?.toDate(),
        } as Sale;
      });
      callback(sales);
    });
};

// ==================== STOCK MOVEMENT OPERATIONS ====================

export const createStockMovement = async (
  storeId: string,
  movement: StockMovement
): Promise<void> => {
  await db()
    .collection('stores')
    .doc(storeId)
    .collection('stockMovements')
    .doc(movement.id)
    .set({
      ...movement,
      createdAt: firestore.FieldValue.serverTimestamp(),
    });
};

export const getStockMovements = async (
  storeId: string,
  productId?: string,
  limit = 50
): Promise<StockMovement[]> => {
  let query = db()
    .collection('stores')
    .doc(storeId)
    .collection('stockMovements')
    .orderBy('createdAt', 'desc')
    .limit(limit);

  if (productId) {
    query = query.where('productId', '==', productId);
  }

  const snapshot = await query.get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      storeId,
      productId: data.productId || '',
      type: data.type || 'ADJUSTMENT',
      quantity: data.quantity || 0,
      previousStock: data.previousStock || 0,
      newStock: data.newStock || 0,
      refId: data.refId,
      note: data.note,
      createdBy: data.createdBy || '',
      createdAt: data.createdAt?.toDate() || new Date(),
    } as StockMovement;
  });
};

// ==================== SYNC OPERATIONS ====================

export const syncPendingSales = async (
  storeId: string,
  pendingSales: Sale[]
): Promise<{ synced: string[]; failed: string[] }> => {
  const synced: string[] = [];
  const failed: string[] = [];

  for (const sale of pendingSales) {
    try {
      await createSale(storeId, sale);
      synced.push(sale.id);
    } catch (error) {
      console.error(`Failed to sync sale ${sale.id}:`, error);
      failed.push(sale.id);
    }
  }

  return { synced, failed };
};
