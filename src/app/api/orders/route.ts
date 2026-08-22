import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

function generateToken(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const buyerId = searchParams.get('buyer') || '';
    const vendorId = searchParams.get('vendor') || '';

    const where: Prisma.OrderWhereInput = {};

    if (buyerId) {
      where.buyerId = buyerId;
    }

    if (vendorId) {
      where.vendorId = vendorId;
    }

    const orders = await db.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        product: {
          select: { id: true, title: true, slug: true, previewImages: true },
        },
        buyer: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
        vendor: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Orders GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { buyerId, productId, vendorId, selectedTier, amount, paymentMethod } = body;

    if (!buyerId || !productId || !vendorId || !selectedTier || !amount) {
      return NextResponse.json(
        { error: 'buyerId, productId, vendorId, selectedTier, and amount are required' },
        { status: 400 }
      );
    }

    const platformCommission = amount * 0.15;
    const vendorEarnings = amount * 0.85;
    const downloadToken = generateToken();

    const order = await db.order.create({
      data: {
        buyerId,
        productId,
        vendorId,
        selectedTier,
        amount,
        platformCommission,
        vendorEarnings,
        paymentMethod: paymentMethod || 'paypal',
        paymentStatus: 'completed',
        transactionId: `txn_${generateToken().substring(0, 12)}`,
        downloadToken,
      },
      include: {
        product: {
          select: { id: true, title: true, slug: true, previewImages: true },
        },
        buyer: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
        vendor: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
      },
    });

    // Increment product salesCount
    await db.product.update({
      where: { id: productId },
      data: { salesCount: { increment: 1 } },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Orders POST error:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, paymentStatus, transactionId } = body;

    if (!orderId) {
      return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
    }

    const updateData: Prisma.OrderUpdateInput = {};

    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
    }

    if (transactionId) {
      updateData.transactionId = transactionId;
    }

    const order = await db.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        product: {
          select: { id: true, title: true, slug: true, previewImages: true },
        },
        buyer: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
        vendor: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
      },
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error('Orders PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
