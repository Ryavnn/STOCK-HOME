import { getServerClient } from '@/lib/supabase';
import type { Deal, DealStatus } from '@/types/database';

export const DealsRepository = {
  /**
   * Fetch all non-cancelled deals, ordered by most recent first.
   */
  async getActiveDeals(): Promise<Deal[]> {
    const { data, error } = await getServerClient()
      .from('deals')
      .select('*')
      .neq('status', 'cancelled')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`getActiveDeals: ${error.message}`);
    return data ?? [];
  },

  /**
   * Fetch a single deal by ID.
   */
  async getDealById(id: string): Promise<Deal | null> {
    const { data, error } = await getServerClient()
      .from('deals')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(`getDealById: ${error.message}`);
    }
    return data ?? null;
  },

  /**
   * Create a new deal. supplier_cost is snapshotted at creation.
   */
  async insertDeal(deal: {
    quoted_price: number;
    supplier_cost: number;
    delivery_cost?: number;
    supplier_id?: string;
    catalogue_item_id?: string;
  }): Promise<Deal> {
    const { data, error } = await getServerClient()
      .from('deals')
      .insert([{ ...deal, status: 'inquiry', delivery_cost: deal.delivery_cost ?? 0 }])
      .select()
      .single();

    if (error) throw new Error(`insertDeal: ${error.message}`);
    return data;
  },

  /**
   * Update the status of a deal. Business rules are enforced via DB triggers.
   */
  async updateDealStatus(id: string, status: DealStatus): Promise<void> {
    const { error } = await getServerClient()
      .from('deals')
      .update({ status })
      .eq('id', id);

    if (error) throw new Error(`updateDealStatus: ${error.message}`);
  },

  /**
   * Count of deals by status — used for dashboard metrics.
   */
  async getActiveDealCount(): Promise<number> {
    const { count, error } = await getServerClient()
      .from('deals')
      .select('*', { count: 'exact', head: true })
      .not('status', 'in', '(closed,cancelled)');

    if (error) throw new Error(`getActiveDealCount: ${error.message}`);
    return count ?? 0;
  },
};
