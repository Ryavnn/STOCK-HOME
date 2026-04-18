import { parsedStockResponseSchema, ParsedStockResponse } from '@/schemas/stock';

export class ValidationService {
  /**
   * Validates the parsed structure from Gemini strictly as per Zod definitions.
   * If validation fails, it throws an error with the detailed validation issues.
   */
  static validateParsedData(data: unknown): ParsedStockResponse {
    try {
      return parsedStockResponseSchema.parse(data);
    } catch (error: any) {
      // Return structured validation errors
      throw new Error(JSON.stringify({
        message: 'Schema validation failed',
        details: error.errors || error.message
      }));
    }
  }
}
