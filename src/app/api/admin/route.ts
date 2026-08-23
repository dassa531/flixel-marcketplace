import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function getMonthLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const statsType = searchParams.get('stats');
    const vendorId = searchParams.get('id');

    // Vendor stats
    if (statsType === 'vendor' && vendorId) {
      const orders = await db.order.findMany({
        where: { vendorId },
      });

      const totalRevenue = orders.reduce((sum, o) => sum + o.vendorEarnings, 0);
      const totalOrders = orders.length;
      const pendingPayout = orders
        .filter((o) => o.paymentStatus === 'completed')
        .reduce((sum, o) => sum + o.vendorEarnings, 0);
      const commissionDeductions = orders.reduce(
        (sum, o) => sum + o.platformCommission,
        0
      );

      // Build monthly revenue (last 6 months)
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

      // If no real data, add mock data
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
    const [totalOrdersResult, totalProducts, totalUsers] = await Promise.all([
      db.order.findMany({ where: { paymentStatus: 'completed' } }),
      db.product.count(),
      db.profile.count(),
    ]);

    const totalGMV = totalOrdersResult.reduce((sum, o) => sum + o.amount, 0);
    const totalCommission = totalOrdersResult.reduce(
      (sum, o) => sum + o.platformCommission,
      0
    );
    const totalOrders = totalOrdersResult.length;

    // Build monthly GMV (last 6 months)
    const monthlyGMV: { month: string; gmv: number; commission: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthLabel = getMonthLabel(monthStart);

      const monthOrders = totalOrdersResult.filter((o) => {
        const orderDate = new Date(o.createdAt);
        return orderDate >= monthStart && orderDate < monthEnd;
      });

      const gmv = monthOrders.reduce((sum, o) => sum + o.amount, 0);
      const commission = monthOrders.reduce((sum, o) => sum + o.platformCommission, 0);
      monthlyGMV.push({ month: monthLabel, gmv, commission });
    }

    // If no real data, add mock data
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
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, status } = body;

    if (!productId || !status) {
      return NextResponse.json(
        { error: 'productId and status are required' },
        { status: 400 }
      );
    }

    const product = await db.product.update({
      where: { id: productId },
      data: { status },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error('Admin PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}
