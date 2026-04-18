import { NextResponse } from 'next/server';
import { StockRepository } from '@/repositories/stockRepository';

export async function GET() {
  try {
    const stock = await StockRepository.getLatestStock();
    return NextResponse.json({ stock });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch stock', details: error.message }, { status: 500 });
  }
}
