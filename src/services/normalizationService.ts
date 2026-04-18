import { StockRepository } from '@/repositories/stockRepository';
import { ParsedStockItem } from '@/schemas/stock';

export interface NormalizedStockRecord {
  supplier_id: string;
  original_item_name: string;
  canonical_item_id: string;
  specs?: string;
  quantity?: number;
  price?: number;
  currency: string;
}

export class NormalizationService {
  /**
   * Translates incoming items using the dictionary to map aliases to canonical names.
   */
  static async normalizeItems(items: ParsedStockItem[], fallbackSupplierId: string): Promise<NormalizedStockRecord[]> {
    const normalizedRecords: NormalizedStockRecord[] = [];

    for (const item of items) {
      if (!item.original_item_name) continue;

      // Ensure we have a supplier_id
      const supplier_id = item.supplier_id || fallbackSupplierId;
      
      let canonical_item_id = await StockRepository.getCanonicalIdForAlias(item.original_item_name);

      if (!canonical_item_id) {
        // Alias doesn't exist, use the AI suggestion to seed the dictionary
        canonical_item_id = await StockRepository.addUnresolvedAlias(item.original_item_name, item.suggested_canonical_name);
      }

      normalizedRecords.push({
        supplier_id,
        original_item_name: item.original_item_name.trim(),
        canonical_item_id,
        specs: item.specs,
        quantity: item.quantity,
        price: item.price,
        currency: item.currency
      });
    }

    return normalizedRecords;
  }
}
