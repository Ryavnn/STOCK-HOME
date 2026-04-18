import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables from Next.js project root
config({ path: resolve(__dirname, '../.env.local') });
config({ path: resolve(__dirname, '../.env') });

import { ParserService } from '../src/services/parserService';
import { ValidationService } from '../src/services/validationService';

// A local mock corpus mimicking historical raw messages
const mockCorpus = [
  {
    id: 1,
    text: "Mambo sasa? Niko na ip15p at 130k, s24 ultra 150k. Also 2 pieces of macbook air m2 13 inch ziko available",
  },
  {
    id: 2,
    text: "Dell XPS 15 9530 i9 32GB 1TB at only 290000. HP elitbook 840 G8 i5 16gb 512gb kes 45,000",
  },
  {
    id: 3,
    text: "Oya we have ip 14 pro max 256 gb - 104k 10pcs.\nSamsung A54 40k. \nHmu if interested."
  }
];

async function runReplay() {
  console.log('--- Starting Local Stock Parser Replay ---');
  let successCount = 0;

  for (const message of mockCorpus) {
    console.log(`\n> Processing Message ID: ${message.id}`);
    console.log(`Original Text: "${message.text}"`);

    try {
      const rawAiResponse = await ParserService.extractStockData(message.text);
      console.log('AI Extraction (Raw JSON):', JSON.stringify(rawAiResponse, null, 2));

      const validatedOutput = ValidationService.validateParsedData(rawAiResponse);
      console.log('Validation: SUCCESS. Output:', JSON.stringify(validatedOutput, null, 2));
      successCount++;
    } catch (e: any) {
      console.error('Validation: FAILED.');
      console.error(e.message);
    }
  }

  console.log(`\n--- Completed: ${successCount}/${mockCorpus.length} Messages Successful ---`);
}

runReplay()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
