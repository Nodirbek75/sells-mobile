import { create } from 'zustand';
import { CartItem, PaymentMethod } from '../types';
import { useProductStore } from './productStore';

interface CartState {
  items: CartItem[];
  discount: number;
}

interface CartActions {
  addItem: (item: Omit<CartItem, 'discount'>) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateItemDiscount: (productId: string, discount: number) => void;
  setCartDiscount: (discount: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}

const initialState: CartState = {
  items: [],
  discount: 0,
};

export const useCartStore = create<CartState & CartActions>()((set, get) => ({
  ...initialState,

  addItem: item =>
    set(state => {
      const product = useProductStore.getState().getProductById(item.productId);
      const stockQuantity = product?.stockQuantity ?? 0;
      const existingItem = state.items.find(
        i => i.productId === item.productId,
      );

      if (existingItem) {
        const newQuantity = Math.min(
          existingItem.quantity + item.quantity,
          stockQuantity,
        );
        if (newQuantity <= existingItem.quantity) return state;
        return {
          items: state.items.map(i =>
            i.productId === item.productId
              ? { ...i, quantity: newQuantity }
              : i,
          ),
        };
      }

      if (stockQuantity <= 0) return state;

      return {
        items: [
          ...state.items,
          {
            ...item,
            quantity: Math.min(item.quantity, stockQuantity),
            discount: 0,
          },
        ],
      };
    }),

  removeItem: productId =>
    set(state => ({
      items: state.items.filter(i => i.productId !== productId),
    })),

  updateQuantity: (productId, quantity) =>
    set(state => {
      if (quantity <= 0) {
        return {
          items: state.items.filter(i => i.productId !== productId),
        };
      }

      const product = useProductStore.getState().getProductById(productId);
      const stockQuantity = product?.stockQuantity ?? 0;
      const clampedQuantity = Math.min(quantity, stockQuantity);

      return {
        items: state.items.map(i =>
          i.productId === productId ? { ...i, quantity: clampedQuantity } : i,
        ),
      };
    }),

  updateItemDiscount: (productId, discount) =>
    set(state => ({
      items: state.items.map(i =>
        i.productId === productId
          ? { ...i, discount: Math.max(0, discount) }
          : i,
      ),
    })),

  setCartDiscount: discount => set({ discount: Math.max(0, discount) }),

  clearCart: () => set(initialState),

  getSubtotal: () => {
    const { items } = get();
    return items.reduce((sum, item) => {
      const itemTotal = item.unitPrice * item.quantity - item.discount;
      return sum + Math.max(0, itemTotal);
    }, 0);
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    const { discount } = get();
    return Math.max(0, subtotal - discount);
  },

  getItemCount: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));

// Helper to convert cart to sale items
export const cartToSaleItems = (items: CartItem[]) =>
  items.map(item => ({
    productId: item.productId,
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    unitType: item.unitType,
    discount: item.discount,
    total: Math.max(0, item.unitPrice * item.quantity - item.discount),
  }));
