import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

const VENDOR_INCLUDE = {
  vendor: {
    select: { id: true, fullName: true, avatar: true, role: true },
  },
  category: {
    select: { id: true, name: true, slug: true, icon: true },
  },
  _count: {
    select: { reviews: true },
  },
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const sort = searchParams.get('sort') || 'newest';
    const featured = searchParams.get('featured');
    const vendor = searchParams.get('vendor') || '';
    const all = searchParams.get('all');
    const status = searchParams.get('status') || '';

    const where: Prisma.ProductWhereInput = {};

    // Admin queue: filter by specific status
    if (status) {
      where.status = status;
    }
    // Vendor: show ALL products for a seller when ?vendor=<id>&all=true
    else if (vendor && all === 'true') {
      where.vendorId = vendor;
      // No status filter — return all statuses
    }
    // Default marketplace: only published products
    else {
      where.status = 'published';
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (category) {
      where.category = { slug: category };
    }

    if (featured === 'true') {
      where.isFeatured = true;
    }

    // If vendor param is set without ?all=true, just filter by vendor
    if (vendor && all !== 'true') {
      where.vendorId = vendor;
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput;
    switch (sort) {
      case 'price-asc':
        orderBy = { priceBasic: 'asc' };
        break;
      case 'price-desc':
        orderBy = { priceBasic: 'desc' };
        break;
      case 'popular':
        orderBy = { salesCount: 'desc' };
        break;
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' };
        break;
    }

    const products = await db.product.findMany({
      where,
      orderBy,
      include: VENDOR_INCLUDE,
    });

    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      vendorId,
      storeId,
      categoryId,
      title,
      slug,
      description,
      priceBasic,
      priceStandard,
      pricePremium,
      previewVideoUrl,
      previewImages,
      downloadAssetUrl,
      tags,
    } = body;

    if (!vendorId || !categoryId || !title || !slug) {
      return NextResponse.json(
        { error: 'vendorId, categoryId, title, and slug are required' },
        { status: 400 }
      );
    }

    const product = await db.product.create({
      data: {
        vendorId,
        storeId: storeId || '',
        categoryId,
        title,
        slug,
        description: description || '',
        priceBasic: priceBasic || 0,
        priceStandard: priceStandard || 0,
        pricePremium: pricePremium || 0,
        previewVideoUrl: previewVideoUrl || '',
        previewImages: previewImages || '[]',
        downloadAssetUrl: downloadAssetUrl || '',
        status: 'pending_approval',
        tags: tags || '[]',
      },
      include: VENDOR_INCLUDE,
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
