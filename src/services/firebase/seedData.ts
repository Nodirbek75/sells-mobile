import { v4 as uuidv4 } from 'uuid';
import { createProduct } from './firestore';
import { Product } from '../../types';

// Sample products for a typical store in Uzbekistan
const sampleProducts: Omit<Product, 'id' | 'storeId' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Coca-Cola 1L',
    barcode: '5449000000996',
    price: 12000,
    stockQuantity: 50,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Pepsi 1L',
    barcode: '4823063112345',
    price: 11000,
    stockQuantity: 45,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Mineral Water 0.5L',
    barcode: '4780001234567',
    price: 3000,
    stockQuantity: 100,
    lowStockThreshold: 20,
    isActive: true,
  },
  {
    name: 'Bread (Non)',
    barcode: '4780009876543',
    price: 5000,
    stockQuantity: 30,
    lowStockThreshold: 5,
    isActive: true,
  },
  {
    name: 'Milk 1L',
    barcode: '4780007654321',
    price: 15000,
    stockQuantity: 25,
    lowStockThreshold: 8,
    isActive: true,
  },
  {
    name: 'Eggs (10 pcs)',
    barcode: '4780001122334',
    price: 25000,
    stockQuantity: 40,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Rice 1kg',
    barcode: '4780005566778',
    price: 18000,
    stockQuantity: 60,
    lowStockThreshold: 15,
    isActive: true,
  },
  {
    name: 'Sunflower Oil 1L',
    barcode: '4780009988776',
    price: 28000,
    stockQuantity: 35,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Sugar 1kg',
    barcode: '4780003344556',
    price: 14000,
    stockQuantity: 55,
    lowStockThreshold: 12,
    isActive: true,
  },
  {
    name: 'Tea (100 bags)',
    barcode: '4780007788990',
    price: 35000,
    stockQuantity: 20,
    lowStockThreshold: 5,
    isActive: true,
  },
  {
    name: 'Coffee (250g)',
    barcode: '8712566123456',
    price: 65000,
    stockQuantity: 15,
    lowStockThreshold: 5,
    isActive: true,
  },
  {
    name: 'Chocolate Bar',
    barcode: '7622210123456',
    price: 8000,
    stockQuantity: 70,
    lowStockThreshold: 15,
    isActive: true,
  },
  {
    name: 'Chips (150g)',
    barcode: '5941234567890',
    price: 12000,
    stockQuantity: 40,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Biscuits Pack',
    barcode: '4780002233445',
    price: 9000,
    stockQuantity: 55,
    lowStockThreshold: 12,
    isActive: true,
  },
  {
    name: 'Soap Bar',
    barcode: '8901030123456',
    price: 6000,
    stockQuantity: 80,
    lowStockThreshold: 20,
    isActive: true,
  },
  {
    name: 'Shampoo 400ml',
    barcode: '8901396123456',
    price: 32000,
    stockQuantity: 25,
    lowStockThreshold: 8,
    isActive: true,
  },
  {
    name: 'Toothpaste',
    barcode: '8901314123456',
    price: 15000,
    stockQuantity: 45,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    name: 'Tissue Paper Pack',
    barcode: '4780006677889',
    price: 10000,
    stockQuantity: 60,
    lowStockThreshold: 15,
    isActive: true,
  },
  {
    name: 'Detergent 1kg',
    barcode: '4780004455667',
    price: 25000,
    stockQuantity: 30,
    lowStockThreshold: 8,
    isActive: true,
  },
  {
    name: 'Tomato Paste 400g',
    barcode: '4780008899001',
    price: 12000,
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
