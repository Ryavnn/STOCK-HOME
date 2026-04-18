import * as dotenv from 'dotenv';
import { ParserService } from '../src/services/parserService';

dotenv.config({ path: '.env.local' });

async function run() {
  const text = `17 pro max 512Gb Orange SIM card 219000  Non active
17 pro Max 512Gb blue SIM card 219000  Non active 
17 pro max 512Gb silver SIM card 219000  Non active 

17 pro max 512Gb Orange Esim 193000 Non  active
17 pro max 512Gb blue Esim 193000  Non active
17 pro max 512Gb silver eSIM 193,000

17 pro max 256Gb orange SIM card 184500 Non Active
17 pro max 256Gb blue SIM card 184500 Non active
17 pro max 256Gb silver SIM card 184500  Non active 

17 pro max 256Gb orange ESIM 170,000  Non active
17 pro max 256Gb blue ESIM 170,000  Non active
17 pro max 256Gb silver eSIM 170,000 Non active 

17 pro 256Gb orange SIM card 170,00Non active
17 pro 256Gb blue SIM card 170,000non active
17 pro 256Gb silver SIM card 170,000 Non active

17 pro 256Gb blue eSIM 154000 Non active
17 pro 56Gb orange eSIM 154000  Non active 
17 pro 256Gb silver eSIM 154,000 
 
17 256Gb 118500 mix colors SIM card  non active
  
Samsung Galaxy warranty EAST AFRICA 🌍 
S25 ultra 512gb          135000 
S25 ultra ultra 256gb  116500
A17 128+6gb.              18300
A17 128+4gb.              16300
A16 128+4gb.              15000
A07 128+4gb.             12500
A07 64+4gb.               11300
A06 64+4gb.             10500
A06 128+4gb.           11800

Dubia Samsung Galaxy. 1year warranty 
Fold 7 512+12gb.   198000
Fold 7 256+12gb.   183000 
A56 26+8gb.           41300`;

  console.log("Extracting...");
  try {
    const start = Date.now();
    const result = await ParserService.extractStockData(text);
    console.log("Done in", Date.now() - start, "ms");
    console.log(JSON.stringify(result, null, 2));
  } catch(e) {
    console.log("Error", e);
  }
}
run();
