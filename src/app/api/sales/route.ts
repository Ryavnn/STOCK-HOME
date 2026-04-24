import { NextRequest, NextResponse } from 'next/server';
import { SalesRepository } from '@/repositories/salesRepository';
import { autoPostSale } from '@/actions/accountingActions';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.item_name || !body.unit_price || !body.quantity_sold) {
      return NextResponse.json(
        { error: 'item_name, unit_price, and quantity_sold are required.' },
        { status: 400 }
      );
    }

    const sale = await SalesRepository.insertSale({
      stock_record_id: body.stock_record_id,
      canonical_item_id: body.canonical_item_id ?? body.item_name,
      item_name: body.item_name,
      quantity_sold: Number(body.quantity_sold),
      unit_price: Number(body.unit_price),
      customer_name: body.customer_name,
      payment_method: body.payment_method ?? 'cash',
    });

    try {
      await autoPostSale(sale.id);
    } catch (accountingError) {
      console.error('Accounting auto-post failed for sale:', sale.id, accountingError);
      // We don't fail the sale request if accounting fails, just log it.
    }

    return NextResponse.json({ sale, status: 'ok' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const sales = await SalesRepository.getRecentSales(100);
    return NextResponse.json({ sales });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
