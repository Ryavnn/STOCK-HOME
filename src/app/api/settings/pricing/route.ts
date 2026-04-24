import { NextResponse } from 'next/server';
import { CatalogueRepository } from '@/repositories/catalogueRepository';

export async function GET() {
  try {
    const tiers = await CatalogueRepository.getPricingTiers();
    return NextResponse.json({ tiers });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch pricing tiers', details: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { tiers } = body;

    if (!Array.isArray(tiers)) {
      return NextResponse.json({ error: 'Invalid payload: tiers must be an array' }, { status: 400 });
    }

    await CatalogueRepository.updatePricingTiers(tiers);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update pricing tiers', details: error.message }, { status: 500 });
  }
}
