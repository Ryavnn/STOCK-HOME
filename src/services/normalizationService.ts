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
    const aliases = items.map(i => i.original_item_name).filter(Boolean) as string[];
    const dictionary = await StockRepository.getCanonicalIdsForAliases(aliases);
    
    const normalizedRecords: NormalizedStockRecord[] = [];

    for (const item of items) {
      if (!item.original_item_name) continue;

      const supplier_id = item.supplier_id || fallbackSupplierId;
      const normalizedAlias = item.original_item_name.trim().toLowerCase();
      
      let canonical_item_id = dictionary[normalizedAlias];

      if (!canonical_item_id) {
        // Still need to add new ones, but we can do it more cleanly.
        // In a high-traffic system, we might want to batch these too.
        canonical_item_id = await StockRepository.addUnresolvedAlias(item.original_item_name, item.suggested_canonical_name);
        // Cache it for the rest of this loop in case of duplicates in same message
        dictionary[normalizedAlias] = canonical_item_id;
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
