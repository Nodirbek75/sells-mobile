import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types';

interface ProductState {
  products: Product[];
  isLoading: boolean;
  searchQuery: string;
}

interface ProductActions {
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  setLoading: (isLoading: boolean) => void;
  setSearchQuery: (query: string) => void;
  getProductById: (id: string) => Product | undefined;
  getProductByBarcode: (barcode: string) => Product | undefined;
  getLowStockProducts: () => Product[];
  updateStock: (productId: string, quantity: number) => void;
}

const initialState: ProductState = {
  products: [],
  isLoading: false,
  searchQuery: '',
};

export const useProductStore = create<ProductState & ProductActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setProducts: (products) => set({ products }),

      addProduct: (product) =>
        set((state) => ({
          products: [...state.products, product],
        })),

      updateProduct: (id, updates) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p
          ),
        })),

      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),

      setLoading: (isLoading) => set({ isLoading }),

      setSearchQuery: (searchQuery) => set({ searchQuery }),

      getProductById: (id) => get().products.find((p) => p.id === id),

      getProductByBarcode: (barcode) =>
        get().products.find((p) => p.barcode === barcode && p.isActive),

      getLowStockProducts: () =>
        get().products.filter(
          (p) => p.isActive && p.stockQuantity <= p.lowStockThreshold
        ),

      updateStock: (productId, quantity) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId
              ? { ...p, stockQuantity: p.stockQuantity + quantity, updatedAt: new Date() }
              : p
          ),
        })),
    }),
    {
      name: 'product-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        products: state.products,
      }),
    }
  )
);

// Selectors
export const selectActiveProducts = (state: ProductState) =>
  state.products.filter((p) => p.isActive);

export const selectFilteredProducts = (state: ProductState) => {
  const query = state.searchQuery.toLowerCase();
  if (!query) return selectActiveProducts(state);

  return state.products.filter(
    (p) =>
      p.isActive &&
      (p.name.toLowerCase().includes(query) ||
        p.barcode?.toLowerCase().includes(query))
  );
};
