import { getServerClient } from '@/lib/supabase';
import type { Sale, StockRecord, POSInventory } from '@/types/database';

export const SalesRepository = {
  /**
   * Fetch recent sales, newest first.
   */
  async getRecentSales(limit = 50): Promise<Sale[]> {
    const { data, error } = await getServerClient()
      .from('sales')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`getRecentSales: ${error.message}`);
    return data ?? [];
  },

  /**
   * Total revenue and units sold — for dashboard KPIs.
   */
  async getSalesSummary(): Promise<{
    total_revenue: number;
    total_units_sold: number;
    sale_count: number;
  }> {
    const { data, error } = await getServerClient()
      .from('sales')
      .select('total_price, quantity_sold');

    if (error) throw new Error(`getSalesSummary: ${error.message}`);

    const rows = data ?? [];
    return {
      total_revenue: rows.reduce((s, r) => s + (r.total_price ?? 0), 0),
      total_units_sold: rows.reduce((s, r) => s + (r.quantity_sold ?? 0), 0),
      sale_count: rows.length,
    };
  },

  /**
   * Record a new POS sale.
   */
  async insertSale(sale: {
    stock_record_id?: string;
    canonical_item_id: string;
    item_name: string;
    quantity_sold: number;
    unit_price: number;
    customer_name?: string;
    payment_method?: string;
  }): Promise<Sale> {
    const { data, error } = await getServerClient()
      .from('sales')
      .insert([{
        ...sale,
        payment_method: sale.payment_method ?? 'cash',
      }])
      .select()
      .single();

    if (error) throw new Error(`insertSale: ${error.message}`);
    return data;
  },
};

/**
 * Fetch available stock (aggregated by catalogue item) for the POS.
 * Uses the pos_inventory view which includes the calculated selling prices.
 */
export async function getAvailableStock(): Promise<POSInventory[]> {
  const { data, error } = await getServerClient()
    .from('pos_inventory')
    .select('*')
    .order('canonical_name', { ascending: true });

  if (error) throw new Error(`getAvailableStock: ${error.message}`);
  return data ?? [];
}

