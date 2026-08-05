import { UnitType } from './product';

export type PaymentMethod = 'cash' | 'card';
export type SaleStatus = 'completed' | 'pending_sync';

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitType: UnitType;
  discount: number;
  total: number;
}

export interface Sale {
  id: string;
  storeId: string;
  deviceId: string;
  cashierId: string;
  cashierName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  createdAt: Date;
  syncedAt?: Date;
}

export interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitType: UnitType;
  discount: number;
}
