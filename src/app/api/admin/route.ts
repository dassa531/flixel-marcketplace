import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function getMonthLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

// ── GET: Review Queue or Stats ────────────────────────────────

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pending = searchParams.get('pending');
    const statsType = searchParams.get('stats');
    const vendorId = searchParams.get('id');

    // Review queue: products pending_approval or rejected
    if (pending === 'true') {
      const products = await db.product.findMany({
        where: {
          status: { in: ['pending_approval', 'rejected'] },
        },
        orderBy: { createdAt: 'desc' },
        include: {
          vendor: {
            select: { id: true, fullName: true, avatar: true, role: true, email: true },
          },
          category: {
            select: { id: true, name: true, slug: true },
          },
          _count: { select: { reviews: true } },
        },
      });

      return NextResponse.json(products);
    }

    // Vendor stats (kept for seller dashboard analytics)
    if (statsType === 'vendor' && vendorId) {
      const orders = await db.order.findMany({ where: { vendorId } });

      const totalRevenue = orders.reduce((sum, o) => sum + o.vendorEarnings, 0);
      const totalOrders = orders.length;
      const pendingPayout = orders
        .filter((o) => o.paymentStatus === 'completed')
        .reduce((sum, o) => sum + o.vendorEarnings, 0);
      const commissionDeductions = orders.reduce(
        (sum, o) => sum + o.platformCommission,
        0
      );

      const monthlyRevenue: { month: string; revenue: number }[] = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
        const monthLabel = getMonthLabel(monthStart);

        const monthOrders = orders.filter((o) => {
          const orderDate = new Date(o.createdAt);
          return orderDate >= monthStart && orderDate < monthEnd;
        });

        const revenue = monthOrders.reduce((sum, o) => sum + o.vendorEarnings, 0);
        monthlyRevenue.push({ month: monthLabel, revenue });
      }

      if (totalOrders === 0) {
        const mockMonths = [
          { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 5, 1)), revenue: 320.5 },
          { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 4, 1)), revenue: 485.2 },
          { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 3, 1)), revenue: 612.8 },
          { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 2, 1)), revenue: 550.0 },
          { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 1, 1)), revenue: 780.3 },
          { month: getMonthLabel(now), revenue: 420.0 },
        ];
        monthlyRevenue.length = 0;
        monthlyRevenue.push(...mockMonths);
      }

      return NextResponse.json({
        totalRevenue,
        totalOrders,
        pendingPayout,
        commissionDeductions,
        monthlyRevenue,
      });
    }

    // Admin stats
    const [completedOrders, totalProducts, totalUsers] = await Promise.all([
      db.order.findMany({ where: { paymentStatus: 'completed' } }),
      db.product.count(),
      db.profile.count(),
    ]);

    const totalGMV = completedOrders.reduce((sum, o) => sum + o.amount, 0);
    const totalCommission = completedOrders.reduce(
      (sum, o) => sum + o.platformCommission,
      0
    );
    const totalOrders = completedOrders.length;

    const monthlyGMV: { month: string; gmv: number; commission: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthLabel = getMonthLabel(monthStart);

      const monthOrders = completedOrders.filter((o) => {
        const orderDate = new Date(o.createdAt);
        return orderDate >= monthStart && orderDate < monthEnd;
      });

      const gmv = monthOrders.reduce((sum, o) => sum + o.amount, 0);
      const commission = monthOrders.reduce((sum, o) => sum + o.platformCommission, 0);
      monthlyGMV.push({ month: monthLabel, gmv, commission });
    }

    if (totalOrders === 0) {
      const mockMonths = [
        { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 5, 1)), gmv: 1250.0, commission: 187.5 },
        { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 4, 1)), gmv: 1890.5, commission: 283.58 },
        { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 3, 1)), gmv: 2340.0, commission: 351.0 },
        { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 2, 1)), gmv: 2100.0, commission: 315.0 },
        { month: getMonthLabel(new Date(now.getFullYear(), now.getMonth() - 1, 1)), gmv: 2980.5, commission: 447.08 },
        { month: getMonthLabel(now), gmv: 1600.0, commission: 240.0 },
      ];
      monthlyGMV.length = 0;
      monthlyGMV.push(...mockMonths);
    }

    return NextResponse.json({
      totalGMV,
      totalCommission,
      totalProducts,
      totalUsers,
      totalOrders,
      monthlyGMV,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch admin data' }, { status: 500 });
  }
}

// ── PATCH: Approve or Reject products ─────────────────────────

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, productId, feedback } = body;

    if (!action || !productId) {
      return NextResponse.json(
        { error: 'action and productId are required' },
        { status: 400 }
      );
    }

    // Fetch the product first to get vendorId
    const product = await db.product.findUnique({
      where: { id: productId },
      select: { id: true, vendorId: true, title: true },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (action === 'approve') {
      const updated = await db.product.update({
        where: { id: productId },
        data: {
          status: 'published',
          adminFeedback: '',
        },
        include: {
          vendor: { select: { id: true, fullName: true, avatar: true, role: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { reviews: true } },
        },
      });

      // Notify vendor
      await db.notification.create({
        data: {
          profileId: product.vendorId,
          type: 'product_approved',
          title: 'Product Approved!',
          message: `Your product "${product.title}" has been approved and is now live on the marketplace.`,
          metadata: JSON.stringify({ productId }),
        },
      });

      return NextResponse.json(updated);
    }

    if (action === 'reject') {
      const updated = await db.product.update({
        where: { id: productId },
        data: {
          status: 'rejected',
          adminFeedback: feedback || '',
        },
        include: {
          vendor: { select: { id: true, fullName: true, avatar: true, role: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { reviews: true } },
        },
      });

      // Notify vendor
      await db.notification.create({
        data: {
          profileId: product.vendorId,
          type: 'product_rejected',
          title: 'Product Needs Revision',
          message: `Your product "${product.title}" was not approved. Please review the feedback and resubmit.`,
          metadata: JSON.stringify({ productId, feedback: feedback || '' }),
        },
      });

      return NextResponse.json(updated);
    }

    return NextResponse.json(
      { error: 'Invalid action. Use "approve" or "reject"' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}
