# Sells - POS Mobile App MVP Plan

## Overview
A mobile-first POS (Point of Sale) application for small retail shops in Uzbekistan with inventory management, sales tracking, offline support, and basic reporting.

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React Native 0.83.1 + TypeScript |
| State Management | Zustand with persist middleware |
| Navigation | React Navigation v6 |
| Backend | Firebase (Firestore + Auth) |
| Offline Storage | AsyncStorage + Zustand persist |
| Barcode Scanning | react-native-vision-camera + ML Kit |
| i18n | i18next (Uzbek, Russian, English) |

---

## Project Structure

```
src/
├── app/
│   ├── App.tsx
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   ├── OwnerNavigator.tsx
│   │   └── CashierNavigator.tsx
│   └── providers/
│       └── AppProviders.tsx
│
├── features/
│   ├── auth/
│   │   ├── screens/
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── RegisterScreen.tsx
│   │   │   └── StoreSetupScreen.tsx  # First-launch onboarding
│   │   ├── components/
│   │   └── hooks/
│   │       └── useAuth.ts
│   │
│   ├── pos/
│   │   ├── screens/
│   │   │   └── POSScreen.tsx
│   │   ├── components/
│   │   │   ├── ProductSearchBar.tsx
│   │   │   ├── CartItem.tsx
│   │   │   ├── Cart.tsx
│   │   │   ├── PaymentModal.tsx
│   │   │   └── BarcodeScanner.tsx
│   │   └── hooks/
│   │       └── useCart.ts
│   │
│   ├── inventory/  # Combined Products + Stock
│   │   ├── screens/
│   │   │   ├── InventoryScreen.tsx
│   │   │   ├── ProductFormScreen.tsx
│   │   │   └── StockAdjustmentScreen.tsx
│   │   ├── components/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductForm.tsx
│   │   │   └── StockCard.tsx
│   │   └── hooks/
│   │       └── useProducts.ts
│   │
│   ├── sales/
│   │   ├── screens/
│   │   │   ├── SalesHistoryScreen.tsx
│   │   │   └── SaleDetailScreen.tsx
│   │   └── components/
│   │       └── SaleCard.tsx
│   │
│   ├── reports/  # Owner only
│   │   ├── screens/
│   │   │   └── ReportsScreen.tsx
│   │   └── components/
│   │       ├── DailySummary.tsx
│   │       └── TopProducts.tsx
│   │
│   └── settings/
│       ├── screens/
│       │   └── SettingsScreen.tsx
│       └── components/
│           └── StoreInfoForm.tsx
│
├── shared/
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   └── LoadingSpinner.tsx
│   ├── hooks/
│   │   ├── useOfflineSync.ts
│   │   └── useNetworkStatus.ts
│   └── utils/
│       ├── formatters.ts
│       └── validators.ts
│
├── store/
│   ├── authStore.ts
│   ├── cartStore.ts
│   ├── productStore.ts
│   ├── salesStore.ts
│   └── settingsStore.ts
│
├── services/
│   ├── firebase/
│   │   ├── config.ts
│   │   ├── auth.ts
│   │   ├── firestore.ts
│   │   └── collections.ts
│   └── receipt/
│       └── receiptGenerator.ts
│
├── types/
│   ├── auth.ts
│   ├── product.ts
│   ├── sale.ts
│   └── store.ts
│
├── locales/
│   ├── index.ts
│   ├── en.json
│   ├── uz.json
│   └── ru.json
│
└── constants/
    ├── colors.ts
    ├── spacing.ts
    └── config.ts
```

---

## Data Models

### User
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'cashier';
  storeId: string;
  permissions: {
    canViewReports: boolean;
    canEditProducts: boolean;
    canAdjustStock: boolean;
    canManageUsers: boolean;
  };
  createdAt: Date;
}
```

### Store
```typescript
interface Store {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  currency: 'UZS' | 'USD';
  ownerId: string;
  acceptsCard: boolean;
  createdAt: Date;
}
```

### Product
```typescript
interface Product {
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
```

### Sale
```typescript
interface Sale {
  id: string;
  storeId: string;
  deviceId: string;  // Important for offline sync
  cashierId: string;
  cashierName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card';
  status: 'completed' | 'pending_sync';
  createdAt: Date;
  syncedAt?: Date;
}

interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
}
```

### StockMovement (Audit Trail)
```typescript
interface StockMovement {
  id: string;
  storeId: string;
  productId: string;
  type: 'SALE' | 'ADJUSTMENT' | 'INITIAL';
  quantity: number;  // negative for sales
  previousStock: number;
  newStock: number;
  refId?: string;  // saleId if type is SALE
  note?: string;
  createdBy: string;
  createdAt: Date;
}
```

---

## Firebase Structure

### Firestore Collections
```
/stores/{storeId}
  - name, address, phone, currency, ownerId, acceptsCard

/stores/{storeId}/users/{userId}
  - email, name, role, permissions, createdAt

/stores/{storeId}/products/{productId}
  - name, barcode, price, stockQuantity, lowStockThreshold, isActive

/stores/{storeId}/sales/{saleId}
  - deviceId, items, total, paymentMethod, cashierId, status, createdAt

/stores/{storeId}/stockMovements/{movementId}
  - productId, type, quantity, previousStock, newStock, refId, createdBy
```

### Security Rules
- Owners can read/write everything in their store
- Cashiers can read products, create sales, but cannot modify products/settings
- Users can only access their own store's data

---

## Navigation

### Owner Navigation (Tab Navigator)
```
┌─────────┬───────────┬──────────┬──────────┬──────────┐
│   POS   │ Inventory │  Sales   │ Reports  │ Settings │
└─────────┴───────────┴──────────┴──────────┴──────────┘
```

### Cashier Navigation (Tab Navigator)
```
┌─────────────────┬─────────────────┬─────────────────┐
│       POS       │  Sales History  │    Settings     │
└─────────────────┴─────────────────┴─────────────────┘
```

### Authentication Flow
```
App Launch
    ↓
[Check Auth State]
    ↓
┌─────────────────┬──────────────────┐
│ Not Logged In   │    Logged In     │
│       ↓         │        ↓         │
│  LoginScreen    │   [Check Role]   │
│       ↓         │        ↓         │
│ RegisterScreen  │  ┌─────┴─────┐   │
│ (Owner creates  │  │           │   │
│  store here)    │ Owner    Cashier │
│       ↓         │   ↓         ↓    │
│ StoreSetupScreen│ OwnerNav CashierNav
└─────────────────┴──────────────────┘
```

---

## Implementation Phases

### Phase 1: Foundation
1. Set up project structure and navigation
2. Configure Firebase (Auth + Firestore)
3. Create Zustand stores with persistence
4. Build shared UI components
5. Implement authentication flow
6. Set up i18n

### Phase 2: Core POS
1. Product management (CRUD)
2. POS screen with cart
3. Search and filtering
4. Payment flow
5. Basic receipt (PDF/share)

### Phase 3: Inventory & Sales
1. Stock tracking with StockMovements
2. Low stock alerts
3. Sales history
4. Sale details view

### Phase 4: Reports & Offline
1. Daily sales summary
2. Payment breakdown
3. Top products
4. Offline mode with sync
5. Network status handling

### Phase 5: Barcode & Polish
1. Barcode scanner integration
2. Add barcode to products
3. UI polish and animations
4. Performance optimization

---

## Dependencies

```json
{
  "dependencies": {
    "@react-navigation/native": "^6.x",
    "@react-navigation/native-stack": "^6.x",
    "@react-navigation/bottom-tabs": "^6.x",
    "react-native-screens": "^4.x",
    "react-native-safe-area-context": "^5.x",
    "zustand": "^4.x",
    "@react-native-async-storage/async-storage": "^2.x",
    "@react-native-firebase/app": "^21.x",
    "@react-native-firebase/auth": "^21.x",
    "@react-native-firebase/firestore": "^21.x",
    "react-native-vision-camera": "^4.x",
    "@react-native-ml-kit/barcode-scanning": "^2.x",
    "react-native-share": "^11.x",
    "@react-native-community/netinfo": "^11.x",
    "react-native-vector-icons": "^10.x",
    "i18next": "^24.x",
    "react-i18next": "^15.x",
    "uuid": "^11.x"
  }
}
```

---

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Mixed payments | Deferred | Adds UI complexity, cash OR card is sufficient for MVP |
| Cost price / profit | Deferred | Nice to have, can add in v1.1 |
| Categories | Deferred | Not filtering by category in MVP screens |
| Thermal printing | Deferred | Phase 2, PDF/share is sufficient |
| deviceId on Sale | Included | Critical for offline sync conflict resolution |
| stockMovements | Included | Essential for audit trail and debugging |
| Permissions object | Included | Future-proofs role system |
| Store Setup Screen | Included | Prevents half-configured stores |

---

## Regional Considerations

- **Currency**: UZS (Uzbek Som) as default
- **Languages**: Uzbek (uz), Russian (ru), English (en)
- **Offline-first**: Important for Uzbekistan's network reliability
- **Receipt sharing**: WhatsApp/Telegram focus (popular in region)
