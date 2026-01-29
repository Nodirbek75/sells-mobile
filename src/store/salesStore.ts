import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Sale, SaleStatus } from '../types';

interface SalesState {
  sales: Sale[];
  isLoading: boolean;
}

export interface ProductSalesData {
  productId: string;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
  salesCount: number;
}

interface SalesActions {
  setSales: (sales: Sale[]) => void;
  addSale: (sale: Sale) => void;
  updateSaleStatus: (id: string, status: SaleStatus, syncedAt?: Date) => void;
  getPendingSales: () => Sale[];
  getSaleById: (id: string) => Sale | undefined;
  getTodaySales: () => Sale[];
  getTodayTotal: () => number;
  getTopProducts: (limit?: number) => ProductSalesData[];
  setLoading: (isLoading: boolean) => void;
}

const initialState: SalesState = {
  sales: [],
  isLoading: false,
};

export const useSalesStore = create<SalesState & SalesActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setSales: (sales) => set({ sales }),

      addSale: (sale) =>
        set((state) => ({
          sales: [sale, ...state.sales],
        })),

      updateSaleStatus: (id, status, syncedAt) =>
        set((state) => ({
          sales: state.sales.map((s) =>
            s.id === id ? { ...s, status, syncedAt } : s
          ),
        })),

      getPendingSales: () =>
        get().sales.filter((s) => s.status === 'pending_sync'),

      getSaleById: (id) => get().sales.find((s) => s.id === id),

      getTodaySales: () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return get().sales.filter((s) => {
          const saleDate = new Date(s.createdAt);
          saleDate.setHours(0, 0, 0, 0);
          return saleDate.getTime() === today.getTime();
        });
      },

      getTodayTotal: () => {
        const todaySales = get().getTodaySales();
        return todaySales.reduce((sum, sale) => sum + sale.total, 0);
      },

      getTopProducts: (limit = 5) => {
        const todaySales = get().getTodaySales();
        const productMap = new Map<string, ProductSalesData>();

        // Aggregate sales data by product
        todaySales.forEach((sale) => {
          sale.items.forEach((item) => {
            const existing = productMap.get(item.productId);
            if (existing) {
              existing.totalQuantity += item.quantity;
              existing.totalRevenue += item.total;
              existing.salesCount += 1;
            } else {
              productMap.set(item.productId, {
                productId: item.productId,
                productName: item.productName,
                totalQuantity: item.quantity,
                totalRevenue: item.total,
                salesCount: 1,
              });
            }
          });
        });

        // Convert to array and sort by revenue
        return Array.from(productMap.values())
          .sort((a, b) => b.totalRevenue - a.totalRevenue)
          .slice(0, limit);
      },

      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'sales-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        sales: state.sales,
      }),
    }
  )
);

// Selectors
export const selectSalesByDateRange = (
  sales: Sale[],
  startDate: Date,
  endDate: Date
) => {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  return sales.filter((s) => {
    const saleDate = new Date(s.createdAt);
    return saleDate >= start && saleDate <= end;
  });
};

export const selectSalesByPaymentMethod = (
  sales: Sale[],
  paymentMethod: 'cash' | 'card'
) => sales.filter((s) => s.paymentMethod === paymentMethod);

export const calculateTotalRevenue = (sales: Sale[]) =>
  sales.reduce((sum, sale) => sum + sale.total, 0);

export const calculateTotalDiscount = (sales: Sale[]) =>
  sales.reduce((sum, sale) => sum + sale.discount, 0);
