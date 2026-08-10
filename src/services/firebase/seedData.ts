import { v4 as uuidv4 } from 'uuid';
import firestore from '@react-native-firebase/firestore';
import { createProduct } from './firestore';
import { db } from './config';
import { Product, Category } from '../../types';

// Default categories available to all stores
const defaultCategories: Omit<Category, 'id' | 'storeId' | 'createdAt' | 'updatedAt'>[] = [
  { name: 'Food', icon: 'food', color: '#4CAF50', order: 0, isDefault: true },
  { name: 'Drinks', icon: 'cup', color: '#2196F3', order: 1, isDefault: true },
  { name: 'Household', icon: 'home', color: '#FF9800', order: 2, isDefault: true },
  { name: 'Personal Care', icon: 'face-woman', color: '#E91E63', order: 3, isDefault: true },
  { name: 'Other', icon: 'package-variant', color: '#9E9E9E', order: 4, isDefault: true },
];

// Seed default categories (call once from admin/setup)
export const seedDefaultCategories = async (): Promise<{ success: boolean; count: number; error?: string }> => {
  try {
    const batch = db().batch();
    let count = 0;

    for (const categoryData of defaultCategories) {
      const id = uuidv4();
      const categoryRef = db().collection('defaultCategories').doc(id);

      batch.set(categoryRef, {
        ...categoryData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      count++;
    }

    await batch.commit();
    console.log(`Seeded ${count} default categories`);
    return { success: true, count };
  } catch (error: any) {
    console.error('Error seeding default categories:', error);
    return { success: false, count: 0, error: error.message };
  }
};

// Check if default categories exist and create them if not
export const ensureDefaultCategories = async (): Promise<void> => {
  try {
    const snapshot = await db().collection('defaultCategories').limit(1).get();

    if (snapshot.empty) {
      console.log('No default categories found, seeding...');
      await seedDefaultCategories();
    }
  } catch (error) {
    console.error('Error ensuring default categories:', error);
  }
};

// Sample products for a typical store in Uzbekistan
const sampleProducts: Omit<Product, 'id' | 'storeId' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Coca-Cola 1L',
    barcode: '5449000000996',
    price: 12000,
    unitType: 'piece',
    stockQuantity: 50,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Pepsi 1L',
    barcode: '4823063112345',
    price: 11000,
    unitType: 'piece',
    stockQuantity: 45,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Mineral Water 0.5L',
    barcode: '4780001234567',
    price: 3000,
    unitType: 'piece',
    stockQuantity: 100,
    lowStockThreshold: 20,
    isActive: true,
  },
  {
    name: 'Bread (Non)',
    barcode: '4780009876543',
    price: 5000,
    unitType: 'piece',
    stockQuantity: 30,
    lowStockThreshold: 5,
    isActive: true,
  },
  {
    name: 'Milk 1L',
    barcode: '4780007654321',
    price: 15000,
    unitType: 'piece',
    stockQuantity: 25,
    lowStockThreshold: 8,
    isActive: true,
  },
  {
    name: 'Eggs (10 pcs)',
    barcode: '4780001122334',
    price: 25000,
    unitType: 'piece',
    stockQuantity: 40,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Rice 1kg',
    barcode: '4780005566778',
    price: 18000,
    unitType: 'piece',
    stockQuantity: 60,
    lowStockThreshold: 15,
    isActive: true,
  },
  {
    name: 'Sunflower Oil 1L',
    barcode: '4780009988776',
    price: 28000,
    unitType: 'piece',
    stockQuantity: 35,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Sugar 1kg',
    barcode: '4780003344556',
    price: 14000,
    unitType: 'piece',
    stockQuantity: 55,
    lowStockThreshold: 12,
    isActive: true,
  },
  {
    name: 'Tea (100 bags)',
    barcode: '4780007788990',
    price: 35000,
    unitType: 'piece',
    stockQuantity: 20,
    lowStockThreshold: 5,
    isActive: true,
  },
  {
    name: 'Coffee (250g)',
    barcode: '8712566123456',
    price: 65000,
    unitType: 'piece',
    stockQuantity: 15,
    lowStockThreshold: 5,
    isActive: true,
  },
  {
    name: 'Chocolate Bar',
    barcode: '7622210123456',
    price: 8000,
    unitType: 'piece',
    stockQuantity: 70,
    lowStockThreshold: 15,
    isActive: true,
  },
  {
    name: 'Chips (150g)',
    barcode: '5941234567890',
    price: 12000,
    unitType: 'piece',
    stockQuantity: 40,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Biscuits Pack',
    barcode: '4780002233445',
    price: 9000,
    unitType: 'piece',
    stockQuantity: 55,
    lowStockThreshold: 12,
    isActive: true,
  },
  {
    name: 'Soap Bar',
    barcode: '8901030123456',
    price: 6000,
    unitType: 'piece',
    stockQuantity: 80,
    lowStockThreshold: 20,
    isActive: true,
  },
  {
    name: 'Shampoo 400ml',
    barcode: '8901396123456',
    price: 32000,
    unitType: 'piece',
    stockQuantity: 25,
    lowStockThreshold: 8,
    isActive: true,
  },
  {
    name: 'Toothpaste',
    barcode: '8901314123456',
    price: 15000,
    unitType: 'piece',
    stockQuantity: 45,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Tissue Paper Pack',
    barcode: '4780006677889',
    price: 10000,
    unitType: 'piece',
    stockQuantity: 60,
    lowStockThreshold: 15,
    isActive: true,
  },
  {
    name: 'Detergent 1kg',
    barcode: '4780004455667',
    price: 25000,
    unitType: 'piece',
    stockQuantity: 30,
    lowStockThreshold: 8,
    isActive: true,
  },
  {
    name: 'Tomato Paste 400g',
    barcode: '4780008899001',
    price: 12000,
    unitType: 'piece',
    stockQuantity: 3,
    lowStockThreshold: 10,
    isActive: true,
  },
];

export const seedSampleProducts = async (storeId: string): Promise<{ success: boolean; count: number; error?: string }> => {
  try {
    let count = 0;

    for (const productData of sampleProducts) {
      const product: Product = {
        id: uuidv4(),
        storeId,
        ...productData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await createProduct(storeId, product);
      count++;
    }

    console.log(`Seeded ${count} sample products for store ${storeId}`);
    return { success: true, count };
  } catch (error: any) {
    console.error('Error seeding products:', error);
    return { success: false, count: 0, error: error.message };
  }
};
