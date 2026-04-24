import { GoogleGenAI } from '@google/genai';

// We don't initialize the AI client here to avoid issues with environment variables
// not being loaded yet when imported in scripts.
let aiInstance: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing from environment variables');
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

// Define prompt as a versioned constant 
export const CURRENT_PROMPT_VERSION = 'v1.2.0';

export const STOCK_PARSING_PROMPT = `
You are a supply chain data extraction assistant processing messages from WhatsApp.
These messages describe informal stock availability from electronics suppliers in English, Swahili, or Sheng.
Extract the electronics items and available quantities/prices.
Strictly output a valid JSON object matching this TypeScript type:
{
  "items": Array<{
    "original_item_name": string (must be the exact fragment from the message like "ip15p"),
    "suggested_canonical_name": string (Normalize the item to a formal name, e.g. "iPhone 15 Pro"),
    "specs"?: string (Hardware specs like RAM, Storage, Color, etc. Extract this from the name if possible),
    "quantity"?: number,
    "price"?: number,
    "currency"?: string (default "KES")
  }>,
  "supplier_info"?: {
    "name"?: string (e.g. "Derrick Silla"),
    "contact"?: string (e.g. "0758050866")
  },
  "message_summary"?: string
}

Rules:
1. "price" must be purely numeric (no commas). Look for indicators like "k" (thousands) and resolve them if unambiguous (e.g. 104k -> 104000).
2. "quantity" must be an integer. If not specified, leave undefined.
3. Ignore promotional chatter.
4. "suggested_canonical_name" should be the most official, unambiguous name for the item found. If the message says "ip14", suggest "iPhone 14".
5. "specs": If the item description contains technical details (e.g. "256GB", "8GB RAM", "Space Gray", "M3 Max"), extract them into this field. Keep them comma-separated. Do NOT include specs in the suggested_canonical_name.
6. "supplier_info": Scan the text for the name and contact info of the supplier (e.g., phrases like "from Derrick Silla 0758050866"). Extract the name and contact into separate fields.
7. Output NOTHING but the raw JSON object. Do not include markdown \`\`\`json\`\`\` code blocks. Start directly with { and end with }.
`;

export class ParserService {
  /**
   * Invokes Gemini to extract JSON from raw text.
   * A pure function: Text -> JSON
   */
  static async extractStockData(rawText: string): Promise<any> {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is missing');
    }

    const ai = getAiClient();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',


        contents: [
          { role: 'user', parts: [{ text: STOCK_PARSING_PROMPT }] },
          { role: 'user', parts: [{ text: `Raw Message:\n${rawText}` }] }
        ],
        config: {
          temperature: 0.1, // Low temperature for consistent extraction
          responseMimeType: 'application/json', // Force JSON validation on Gemini side
        }
      });

      const responseText = response.text || '';
      
      try {
        return JSON.parse(responseText);
      } catch (parseError) {
        throw new Error(`AI response is not valid JSON string: ${responseText}`);
      }
    } catch (error: any) {
      throw new Error(`Gemini Invocation Error: ${error.message}`);
    }
  }
}
