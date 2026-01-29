import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StockMovement, StockMovementType } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface StockMovementState {
  movements: StockMovement[];
  isLoading: boolean;
}

interface StockMovementActions {
  addMovement: (movement: Omit<StockMovement, 'id' | 'createdAt'>) => StockMovement;
  getMovementsByProduct: (productId: string) => StockMovement[];
  getMovementsByType: (type: StockMovementType) => StockMovement[];
  getRecentMovements: (limit?: number) => StockMovement[];
  clearMovements: () => void;
  setLoading: (isLoading: boolean) => void;
}

const initialState: StockMovementState = {
  movements: [],
  isLoading: false,
};

export const useStockMovementStore = create<StockMovementState & StockMovementActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      addMovement: (movementData) => {
        const movement: StockMovement = {
          ...movementData,
          id: uuidv4(),
          createdAt: new Date(),
        };

        set((state) => ({
          movements: [movement, ...state.movements],
        }));

        return movement;
      },

      getMovementsByProduct: (productId) =>
        get().movements.filter((m) => m.productId === productId),

      getMovementsByType: (type) =>
        get().movements.filter((m) => m.type === type),

      getRecentMovements: (limit = 50) =>
        get().movements.slice(0, limit),

      clearMovements: () => set({ movements: [] }),

      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'stock-movement-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        movements: state.movements,
      }),
    }
  )
);

// Helper function to create a stock movement when stock changes
export const createStockMovement = (
  storeId: string,
  productId: string,
  type: StockMovementType,
  quantity: number,
  previousStock: number,
  createdBy: string,
  options?: { refId?: string; note?: string }
): StockMovement => {
  const { addMovement } = useStockMovementStore.getState();

  return addMovement({
    storeId,
    productId,
    type,
    quantity,
    previousStock,
    newStock: previousStock + quantity,
    createdBy,
    refId: options?.refId,
    note: options?.note,
  });
};
