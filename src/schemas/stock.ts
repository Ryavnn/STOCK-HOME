import { z } from 'zod';

// The expected structure from the Gemini AI response
export const parsedStockItemSchema = z.object({
  original_item_name: z.string().min(1, "Item name cannot be empty"),
  suggested_canonical_name: z.string().describe("AI-suggested clean, formal product name (e.g. 'iPhone 15 Pro')"),
  specs: z.string().optional().describe("Hardware specifications like Storage, RAM, Color, etc. (e.g. '256GB, Blue')"),
  supplier_id: z.string().optional().describe("Can be inferred or extracted if the message implies a specific supplier"),
  quantity: z.number().int().nonnegative().optional(),
  price: z.number().nonnegative().optional(),
  currency: z.string().default("KES"),
});

export const parsedStockResponseSchema = z.object({
  items: z.array(parsedStockItemSchema),
  message_summary: z.string().optional(),
  supplier_info: z.object({
    name: z.string().optional(),
    contact: z.string().optional(),
  }).optional().describe("Information about the supplier if found in the text (e.g. 'Derrick Silla 0758050866')"),
});

export type ParsedStockItem = z.infer<typeof parsedStockItemSchema>;
export type ParsedStockResponse = z.infer<typeof parsedStockResponseSchema>;

// API Request Schema
export const ingestRequestSchema = z.object({
  sender_id: z.string().optional().default('AI_EXTRACTED_SUPPLIER'),
  raw_text: z.string().min(1, "Text body cannot be empty"),
});

export type IngestRequestParams = z.infer<typeof ingestRequestSchema>;
