export type Currency = 'UZS' | 'USD';

export interface Store {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  currency: Currency;
  ownerId: string;
  acceptsCard: boolean;
  createdAt: Date;
}

export interface StoreSetupData {
  name: string;
  address?: string;
  phone?: string;
  currency: Currency;
  acceptsCard: boolean;
}
