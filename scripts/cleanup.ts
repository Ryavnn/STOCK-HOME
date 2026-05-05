import * as dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';

dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role for cleanup
);

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

async function cleanup() {
  console.log('--- Starting Dictionary Cleanup ---');

  // 1. Find all records that haven't been resolved
  const { data: unresolvedRecords, error } = await supabase
    .from('stock_records')
    .select('original_item_name, canonical_item_id')
    .ilike('canonical_item_id', 'UNRESOLVED_%');

  if (error) {
    console.error('Error fetching unresolved records:', error);
    return;
  }

  if (!unresolvedRecords || unresolvedRecords.length === 0) {
    console.log('No unresolved records found. Everything is clean!');
    return;
  }

  // 2. Group by original name to avoid redundant AI calls
  const uniqueNames = [...new Set(unresolvedRecords.map(r => r.original_item_name))];
  console.log(`Found ${unresolvedRecords.length} records with ${uniqueNames.length} unique unresolved names.`);

  for (const name of uniqueNames) {
    console.log(`\nResolving: "${name}"...`);

    // 3. Ask AI for formal name
    try {
      const result = await genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: `Convert this informal electronics item name into a formal product name. 
    Examples: "ip15p" -> "iPhone 15 Pro", "s24u" -> "Samsung Galaxy S24 Ultra".
    Item: "${name}"
    Just output the formal name, NOTHING else.` }] }]
      });
      
      const suggestedName = result.text?.trim() || 'Unknown';
      console.log(`  -> AI Suggestion: "${suggestedName}"`);

      // 4. Update Dictionary
      const { error: dictError } = await supabase
        .from('item_dictionary')
        .upsert({ alias: name.toLowerCase(), canonical_item_id: suggestedName });

      if (dictError) {
        console.error(`  [!] Failed to update dictionary for ${name}:`, dictError);
        continue;
      }

      // 5. Update Existing Records
      const { error: updateError } = await supabase
        .from('stock_records')
        .update({ canonical_item_id: suggestedName })
        .eq('original_item_name', name);

      if (updateError) {
        console.error(`  [!] Failed to update stock_records for ${name}:`, updateError);
      } else {
        console.log(`  [✓] Successfully updated all records for ${name}`);
      }
    } catch (aiError) {
      console.error(`  [!] AI error for ${name}:`, aiError);
    }
  }

  console.log('\n--- Cleanup Complete ---');
}

cleanup();
