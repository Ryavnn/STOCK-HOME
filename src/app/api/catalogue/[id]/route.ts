import { NextResponse } from 'next/server';
import { CatalogueRepository } from '@/repositories/catalogueRepository';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const updatedItem = await CatalogueRepository.updateCatalogueItem(id, body);
    return NextResponse.json({ item: updatedItem });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update catalogue item', details: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await CatalogueRepository.deleteCatalogueItem(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete catalogue item', details: error.message }, { status: 500 });
  }
}

