export interface Category {
  id: string;
  storeId: string;
  name: string;
  icon?: string;
  color?: string;
  order: number;
  isDefault?: boolean; // true = global default category, false/undefined = store-specific
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryFormData {
  name: string;
  icon?: string;
  color?: string;
}

export type UnitType = 'piece' | 'kg';

export interface Product {
  id: string;
  storeId: string;
  name: string;
  barcode?: string;
  price: number;
  categoryId?: string;
  unitType: UnitType;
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
  categoryId?: string;
  unitType: UnitType;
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
