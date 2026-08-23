import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('product') || '';

    const where: Record<string, string> = {};
    if (productId) {
      where.productId = productId;
    }

    const reviews = await db.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        buyer: {
          select: { id: true, fullName: true, avatar: true },
        },
      },
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Reviews GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, buyerId, rating, comment } = body;

    if (!productId || !buyerId || !rating) {
      return NextResponse.json(
        { error: 'productId, buyerId, and rating are required' },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    const review = await db.review.create({
      data: {
        productId,
        buyerId,
        rating,
        comment: comment || '',
      },
      include: {
        buyer: {
          select: { id: true, fullName: true, avatar: true },
        },
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('Reviews POST error:', error);
    return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
  }
}
