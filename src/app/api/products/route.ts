import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const sort = searchParams.get('sort') || 'newest';
    const featured = searchParams.get('featured');
    const vendor = searchParams.get('vendor') || '';

    const where: Prisma.ProductWhereInput = {
      status: 'active',
    };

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

    if (vendor) {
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
      include: {
        vendor: {
          select: { id: true, fullName: true, avatar: true, role: true, vendorStatus: true },
        },
        category: {
          select: { id: true, name: true, slug: true, icon: true },
        },
        _count: {
          select: { reviews: true },
        },
      },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error('Products GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      vendorId,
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
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Products POST error:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
