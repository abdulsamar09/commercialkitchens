import { NextRequest, NextResponse } from 'next/server';
import { queryProducts } from '@/lib/catalog';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const subcategory = searchParams.get('subcategory') || '';
  const manufacturer = searchParams.get('manufacturer') || '';
  const hasPower = searchParams.get('hasPower') === 'true';
  const hasBtu = searchParams.get('hasBtu') === 'true';
  const hasSize = searchParams.get('hasSize') === 'true';
  const hasWeight = searchParams.get('hasWeight') === 'true';
  const hasImage = searchParams.get('hasImage') === 'true';
  const equipmentOnly = searchParams.get('equipmentOnly') === 'true';
  const sizeQuery = searchParams.get('sizeQuery') || '';
  const weightQuery = searchParams.get('weightQuery') || '';
  const sortParam = searchParams.get('sort') || 'relevance';
  const page = Number(searchParams.get('page') || '1') || 1;
  const pageSize = Number(searchParams.get('pageSize') || '24') || 24;

  const validSorts = new Set([
    'relevance',
    'title-asc',
    'title-desc',
    'manufacturer-asc',
    'item-asc',
  ]);
  const sort = validSorts.has(sortParam)
    ? (sortParam as 'relevance' | 'title-asc' | 'title-desc' | 'manufacturer-asc' | 'item-asc')
    : 'relevance';

  const result = queryProducts({
    q,
    category,
    subcategory,
    manufacturer,
    hasPower,
    hasBtu,
    hasSize,
    hasWeight,
    hasImage,
    equipmentOnly,
    sizeQuery,
    weightQuery,
    sort,
    page,
    pageSize,
  });

  return NextResponse.json(result);
}
