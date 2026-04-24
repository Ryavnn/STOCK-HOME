import { NextResponse } from 'next/server';
import { CatalogueRepository } from '@/repositories/catalogueRepository';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || undefined;
    const category = searchParams.get('category') || undefined;
    
    // We need to update getCatalogueItems to support category
    const items = await CatalogueRepository.getCatalogueItems(query, category);
    return NextResponse.json({ items });
  } catch (error: any) {

    return NextResponse.json({ error: 'Failed to fetch catalogue items', details: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { item, initialQuantity } = body;

    if (!item || !item.canonical_name || !item.category) {
      return NextResponse.json({ error: 'Missing required fields: name and category' }, { status: 400 });
    }

    const newItem = await CatalogueRepository.createCatalogueItem(item, initialQuantity);
    return NextResponse.json({ item: newItem });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create catalogue item', details: error.message }, { status: 500 });
  }
}
