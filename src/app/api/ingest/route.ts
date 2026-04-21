import { NextResponse } from 'next/server';
import { ingestRequestSchema } from '@/schemas/stock';
import { StockRepository } from '@/repositories/stockRepository';
import { ParserService, CURRENT_PROMPT_VERSION } from '@/services/parserService';
import { ValidationService } from '@/services/validationService';
import { NormalizationService } from '@/services/normalizationService';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // 1. Initial Request Payload Validation
    const parsedRequest = ingestRequestSchema.safeParse(body);
    if (!parsedRequest.success) {
      return NextResponse.json({ error: 'Invalid Request', details: parsedRequest.error.errors }, { status: 400 });
    }
    
    // 2. Unconditional persistence of raw message (Status: PENDING)
    const { sender_id, raw_text } = parsedRequest.data;
    let rawMessageId: string;
    try {
      rawMessageId = await StockRepository.insertRawMessage({ sender_id, raw_text });
    } catch (error: any) {
      return NextResponse.json({ error: 'Database persistence failed' }, { status: 500 });
    }

    // 3. AI Parsing Invocation
    let aiResponseRaw: any = null;
    try {
      aiResponseRaw = await ParserService.extractStockData(raw_text);
    } catch (error: any) {
      await StockRepository.updateRawMessageStatus(rawMessageId, 'FAILED_AI');
      await StockRepository.logProcess({ raw_message_id: rawMessageId, prompt_version: CURRENT_PROMPT_VERSION, validation_errors: { ai_error: error.message } });
      return NextResponse.json({ error: 'AI Parsing failed', details: error.message }, { status: 500 });
    }

    // 4. Strict Schema Validation
    let validStockData;
    try {
      validStockData = ValidationService.validateParsedData(aiResponseRaw);
    } catch (error: any) {
      await StockRepository.updateRawMessageStatus(rawMessageId, 'FAILED_VALIDATION');
      const errPayload = JSON.parse(error.message);
      await StockRepository.logProcess({ raw_message_id: rawMessageId, prompt_version: CURRENT_PROMPT_VERSION, ai_response_raw: aiResponseRaw, validation_errors: errPayload });
      return NextResponse.json({ error: 'Schema validation failed', details: errPayload.details }, { status: 500 });
    }

    // 5. Normalization & Supplier Resolution
    const aiSupplier = validStockData.supplier_info?.name || validStockData.supplier_info?.contact;
    const finalSupplierId = aiSupplier || sender_id;

    const normalizedRecords = await NormalizationService.normalizeItems(validStockData.items, finalSupplierId);
    const dbRecords = normalizedRecords.map(r => ({ ...r, raw_message_id: rawMessageId }));

    // 6. DB Insertion of Structured Stock
    let finalStatus: 'PROCESSED' | 'PARTIAL_SUCCESS' = 'PROCESSED';
    try {
      await StockRepository.insertStockRecords(dbRecords);
    } catch (error: any) {
      // In production, we'd have finer grained partial success handling if only some inserts fail
      // For phase 1, we treat complete insert failure gracefully though the message remains pending/failed
      return NextResponse.json({ error: 'Failed to insert structured records', details: error.message }, { status: 500 });
    }

    // 7. Update status and append successful log
    await StockRepository.updateRawMessageStatus(rawMessageId, finalStatus);
    await StockRepository.logProcess({ 
      raw_message_id: rawMessageId, 
      prompt_version: CURRENT_PROMPT_VERSION, 
      ai_response_raw: aiResponseRaw 
    });

    return NextResponse.json({ 
      success: true, 
      status: finalStatus,
      raw_message_id: rawMessageId,
      parsed_items_count: validStockData.items.length 
    });

  } catch (error: any) {
    console.error('Unhandled Server Error in Ingestion Endpoint', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
