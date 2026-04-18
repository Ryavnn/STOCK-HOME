import { getSupabaseClient } from '@/lib/supabase';
import { ParsedStockItem } from '@/schemas/stock';

export interface RawMessageInsert {
  sender_id: string;
  raw_text: string;
}

export class StockRepository {
  private static get client() {
    return getSupabaseClient();
  }

  /**
   * Persist the raw message with PENDING status unconditionally.
   */
  static async insertRawMessage(data: RawMessageInsert) {
    const { data: result, error } = await this.client
      .from('raw_messages')
      .insert([
        { ...data, status: 'PENDING' }
      ])
      .select('id')
      .single();

    if (error) {
      console.error('Failed to insert raw message', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    return result.id;
  }

  /**
   * Update the status of a raw message.
   */
  static async updateRawMessageStatus(id: string, status: 'PROCESSED' | 'FAILED_AI' | 'FAILED_VALIDATION' | 'PARTIAL_SUCCESS') {
    const { error } = await this.client
      .from('raw_messages')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.error(`Failed to update message status to ${status}`, error);
    }
  }

  /**
   * Log the AI process for audit.
   */
  static async logProcess(data: {
    raw_message_id: string;
    prompt_version: string;
    ai_response_raw?: any;
    validation_errors?: any;
  }) {
    const { error } = await this.client
      .from('process_logs')
      .insert([data]);

    if (error) {
      console.error('Failed to insert process log', error);
    }
  }

  /**
   * Insert normalized stock records.
   */
  static async insertStockRecords(records: any[]) {
    if (records.length === 0) return;

    const { error } = await this.client
      .from('stock_records')
      .insert(records);

    if (error) {
      console.error('Failed to insert stock records', error);
      throw new Error(`Database Error: ${error.message}`);
    }
  }

  /**
   * Fetch canonical names from dictionary based on aliases
   */
  static async getCanonicalIdForAlias(alias: string): Promise<string | null> {
    const normalizedAlias = alias.trim().toLowerCase();
    
    // In a real app we might want to fetch all mappings in bulk to save calls
    const { data, error } = await this.client
      .from('item_dictionary')
      .select('canonical_item_id')
      .eq('alias', normalizedAlias)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is 'not found'
      console.error('Error fetching from item dictionary', error);
      return null;
    }

    return data?.canonical_item_id || null;
  }
  
  /**
   * Adds an unresolved alias to dictionary using an AI suggestion as the canonical ID if available.
   */
  static async addUnresolvedAlias(alias: string, suggestedName?: string): Promise<string> {
    const normalizedAlias = alias.trim().toLowerCase();
    
    // Use the suggested name if provided, otherwise fallback to a generated ID
    const canonical_item_id = suggestedName || `UNRESOLVED_${normalizedAlias.replace(/\s+/g, '_')}`.toUpperCase();

    const { error } = await this.client
      .from('item_dictionary')
      .insert([
        { alias: normalizedAlias, canonical_item_id }
      ]);

    if (error && error.code !== '23505') { // Ignore duplicate keys if multiple simultaneous requests find the same new alias
       console.error('Failed to add unresolved alias', error);
    }

    return canonical_item_id;
  }

  /**
   * Fetch the latest stock records.
   */
  static async getLatestStock(limit = 50) {
    const { data, error } = await this.client
      .from('stock_records')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Failed to fetch latest stock', error);
      throw new Error(`Database Error: ${error.message}`);
    }

    return data;
  }
}
