// ─────────────────────────────────────────────────────────────────────────────
// src/types/database.ts
// Auto-maintained TypeScript types mirroring the Supabase schema.
// ─────────────────────────────────────────────────────────────────────────────

export type DealStatus =
  | 'inquiry'
  | 'quoted'
  | 'confirmed'
  | 'sourcing'
  | 'ready'
  | 'delivered'
  | 'closed'
  | 'cancelled';

export type PaymentType = 'inbound' | 'outbound' | 'expense';

export type ProcessingStatus =
  | 'PENDING'
  | 'PROCESSED'
  | 'FAILED_AI'
  | 'FAILED_VALIDATION'
  | 'PARTIAL_SUCCESS';

export type PricingMode = 'auto_tiered' | 'manual';


// ─── Table Row Types ──────────────────────────────────────────────────────────

export interface Deal {
  id: string;
  status: DealStatus;
  quoted_price: number;
  supplier_cost: number;
  delivery_cost: number;
  supplier_id: string | null;
  catalogue_item_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  deal_id: string;
  amount: number;
  type: PaymentType;
  method: string | null;
  transaction_id: string | null;
  date: string;
  created_at: string;
  deleted_at: string | null;
}

export interface Sale {
  id: string;
  stock_record_id: string | null;
  canonical_item_id: string;
  item_name: string;
  quantity_sold: number;
  unit_price: number;
  total_price: number;
  customer_name: string | null;
  payment_method: string;
  created_at: string;
}

export interface StockRecord {
  id: string;
  raw_message_id: string | null;
  supplier_id: string;
  canonical_item_id: string;
  original_item_name: string;
  quantity: number | null;
  price: number | null;
  currency: string;
  created_at: string;
}

export interface RawMessage {
  id: string;
  sender_id: string;
  raw_text: string;
  status: ProcessingStatus;
  created_at: string;
  updated_at: string;
}

export interface CatalogueItem {
  id: string;
  canonical_name: string;
  category: 'laptop' | 'phone' | 'tablet' | 'monitor' | 'accessory' | 'other';
  pricing_mode: PricingMode;
  wholesale_price: number;
  selling_price: number;
  margin: number;
  specs: any;
  created_at: string;
  updated_at: string;
}

export interface PricingTier {
  id: string;
  min_price: number;
  max_price: number | null;
  markup: number;
  created_at: string;
  updated_at: string;
}


// ─── Derived / View Types ─────────────────────────────────────────────────────

export interface DealFinancials {
  deal_id: string;
  status: DealStatus;
  quoted_price: number;
  supplier_cost: number;
  delivery_cost: number;
  customer_paid_amount: number;
  supplier_paid_amount: number;
  net_margin: number;
  receivable_balance: number;
  payable_balance: number;
}

export interface POSInventory {
  catalogue_id: string;
  canonical_name: string;
  category: string;
  pricing_mode: PricingMode;
  selling_price: number;
  margin: number;
  specs: any;
  total_quantity: number;
  min_wholesale_price: number;
}


// ─── API Response Types ───────────────────────────────────────────────────────

export interface DashboardMetrics {
  total_revenue: number;
  total_profit: number;
  active_deals_count: number;
  total_receivables: number;
  cash_exposure: number;
}

export interface PnLReport {
  total_revenue: number;
  total_cogs: number;
  gross_profit: number;
  total_expenses: number;
  net_profit: number;
}

export interface CashFlowReport {
  cash_in: number;
  cash_out: number;
  net_cash_flow: number;
}

// ─── Database Interface (for Supabase generic typing) ─────────────────────────

export interface Database {
  public: {
    Tables: {
      deals: {
        Row: Deal;
        Insert: Omit<Deal, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Deal, 'id' | 'created_at' | 'updated_at'>>;
      };
      payments: {
        Row: Payment;
        Insert: Omit<Payment, 'id' | 'created_at'>;
        Update: Partial<Omit<Payment, 'id' | 'created_at'>>;
      };
      sales: {
        Row: Sale;
        Insert: Omit<Sale, 'id' | 'created_at' | 'total_price'>;
        Update: Partial<Omit<Sale, 'id' | 'created_at' | 'total_price'>>;
      };
      stock_records: {
        Row: StockRecord;
        Insert: Omit<StockRecord, 'id' | 'created_at'>;
        Update: Partial<Omit<StockRecord, 'id' | 'created_at'>>;
      };
      raw_messages: {
        Row: RawMessage;
        Insert: Omit<RawMessage, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<RawMessage, 'id' | 'created_at' | 'updated_at'>>;
      };
      catalogue_items: {
        Row: CatalogueItem;
        Insert: Omit<CatalogueItem, 'id' | 'created_at' | 'updated_at' | 'margin'>;
        Update: Partial<Omit<CatalogueItem, 'id' | 'created_at' | 'updated_at' | 'margin'>>;
      };
      pricing_tiers: {
        Row: PricingTier;
        Insert: Omit<PricingTier, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<PricingTier, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
    Views: {
      deal_financials: {
        Row: DealFinancials;
      };
      pos_inventory: {
        Row: POSInventory;
      };
    };

  };
}
