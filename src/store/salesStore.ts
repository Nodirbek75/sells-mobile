import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Sale, SaleStatus } from '../types';

interface SalesState {
  sales: Sale[];
  isLoading: boolean;
}

interface SalesActions {
  setSales: (sales: Sale[]) => void;
  addSale: (sale: Sale) => void;
  updateSaleStatus: (id: string, status: SaleStatus, syncedAt?: Date) => void;
  getPendingSales: () => Sale[];
  getSaleById: (id: string) => Sale | undefined;
  getTodaySales: () => Sale[];
  getTodayTotal: () => number;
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
