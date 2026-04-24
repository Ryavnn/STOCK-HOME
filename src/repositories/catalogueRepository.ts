import { getSupabaseClient } from '@/lib/supabase';
import { CatalogueItem, POSInventory, PricingMode } from '@/types/database';

export class CatalogueRepository {

  private static get client() {
    return getSupabaseClient();
  }

  /**
   * Fetch all items for the POS from the pos_inventory view.
   * This view joins catalogue items with current stock counts.
   */
  static async getPOSInventory(): Promise<POSInventory[]> {
    const { data, error } = await this.client
      .from('pos_inventory')
      .select('*')
      .order('canonical_name', { ascending: true });

    if (error) {
      console.error('Failed to fetch POS inventory', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Update a catalogue item. 
   * If category is 'laptop', the database trigger will automatically 
   * update the selling_price based on the wholesale_price.
   */
  static async updateCatalogueItem(id: string, updates: Partial<CatalogueItem>) {
    const { data, error } = await this.client
      .from('catalogue_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Failed to update catalogue item', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    return data;
  }

  /**
   * Fetch all pricing tiers from the database.
   */
  static async getPricingTiers() {
    const { data, error } = await this.client
      .from('pricing_tiers')
      .select('*')
      .order('min_price', { ascending: true });

    if (error) {
      console.error('Failed to fetch pricing tiers', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Batch update pricing tiers. 
   * Simple implementation: delete all and insert new ones.
   */
  static async updatePricingTiers(tiers: any[]) {
    // 1. Delete existing
    const { error: delError } = await this.client
      .from('pricing_tiers')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

    if (delError) throw new Error(`Delete Error: ${delError.message}`);

    // 2. Insert new
    if (tiers.length > 0) {
      const { error: insError } = await this.client
        .from('pricing_tiers')
        .insert(tiers.map(t => ({
          min_price: t.min_price,
          max_price: t.max_price,
          markup: t.markup
        })));

      if (insError) throw new Error(`Insert Error: ${insError.message}`);
    }

    return { success: true };
  }


  /**
   * Manually set the selling price for an item (primary use case: Phones).
   * Note: If the item is a laptop, the trigger might override this on the next update 
   * of wholesale_price, but business rules state phones are manual.
   */
  static async setSellingPrice(id: string, sellingPrice: number) {
    const { data, error } = await this.client
      .from('catalogue_items')
      .update({ selling_price: sellingPrice })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Failed to set selling price', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    return data;
  }

  /**
   * Create or update a catalogue item from a stock record.
   * This bridges the gap between raw ingestion and the pricing engine.
   */
  static async upsertFromStock(canonicalName: string, wholesalePrice: number, category: CatalogueItem['category'], specs: any = {}) {
    const { data, error } = await this.client
      .from('catalogue_items')
      .upsert({
        canonical_name: canonicalName,
        wholesale_price: wholesalePrice,
        category: category,
        specs: specs,
        // The DB trigger handles defaulting pricing_mode based on category 
        // if it's not provided.
      }, { onConflict: 'canonical_name' })
      .select()
      .single();

    if (error) {
      console.error('Failed to upsert catalogue item', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    return data;
  }

  /**
   * Fetch all catalogue items with optional filtering.
   */
  static async getCatalogueItems(query?: string, category?: string) {
    let builder = this.client
      .from('catalogue_items')
      .select('*')
      .order('updated_at', { ascending: false });

    if (query) {
      builder = builder.ilike('canonical_name', `%${query}%`);
    }

    if (category && category !== 'all') {
      builder = builder.eq('category', category);
    }


    const { data, error } = await builder;

    if (error) {
      console.error('Failed to fetch catalogue items', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Create a new catalogue item manually.
   * Optionally creates an initial stock record if quantity is provided.
   */
  static async createCatalogueItem(item: Partial<CatalogueItem>, initialQuantity?: number) {
    // 1. Insert into catalogue_items
    const { data, error } = await this.client
      .from('catalogue_items')
      .insert([item])
      .select()
      .single();

    if (error) {
      console.error('Failed to create catalogue item', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    // 2. If initial quantity is provided, create a stock record
    if (initialQuantity && initialQuantity > 0) {
      const { error: stockError } = await this.client
        .from('stock_records')
        .insert([{
          canonical_item_id: data.canonical_name,
          quantity: initialQuantity,
          wholesale_price: data.wholesale_price,
          supplier_id: 'MANUAL_ENTRY',
          currency: 'KES'
        }]);

      if (stockError) {
        console.error('Failed to create initial stock record', stockError);
        // We don't throw here to avoid rolling back the catalogue item, 
        // but in a production app we might use a transaction.
      }
    }

    return data;
  }

  /**
   * Delete a catalogue item.
   */
  static async deleteCatalogueItem(id: string) {
    const { error } = await this.client
      .from('catalogue_items')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Failed to delete catalogue item', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    return { success: true };
  }

}
