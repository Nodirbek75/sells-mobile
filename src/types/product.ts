export interface Product {
  id: string;
  storeId: string;
  name: string;
  barcode?: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFormData {
  name: string;
  barcode?: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  isActive: boolean;
}

export type StockMovementType = 'SALE' | 'ADJUSTMENT' | 'INITIAL';

export interface StockMovement {
  id: string;
  storeId: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  refId?: string;
  note?: string;
  createdBy: string;
  createdAt: Date;
}
