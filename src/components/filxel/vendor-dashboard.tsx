'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Plus,
  Package,
  DollarSign,
  TrendingUp,
  BarChart3,
  ArrowLeft,
  Bell,
  Check,
  AlertCircle,
  ShoppingCart,
  Store,
  CheckCheck,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { Product, Order, VendorStats, Store as StoreType, FilxelNotification } from '@/lib/types';

const STATUS_STYLES: Record<string, string> = {
  pending_approval: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  published: 'bg-green-100 text-green-800 border-green-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
  draft: 'bg-muted text-muted-foreground',
};

const STATUS_LABELS: Record<string, string> = {
  pending_approval: 'Pending',
  published: 'Published',
  rejected: 'Rejected',
  draft: 'Draft',
};

const ORDER_STATUS_STYLES: Record<string, string> = {
  completed: 'bg-green-100 text-green-800 border-green-200',
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  failed: 'bg-red-100 text-red-800 border-red-200',
};

const FILTER_OPTIONS = ['all', 'published', 'pending_approval', 'rejected', 'draft'] as const;
const FILTER_LABELS: Record<string, string> = {
  all: 'All',
  published: 'Published',
  pending_approval: 'Pending',
  rejected: 'Rejected',
  draft: 'Draft',
};

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  const diffMo = Math.floor(diffDay / 30);
  return `${diffMo}mo ago`;
}

function notifIcon(type: string) {
  switch (type) {
    case 'product_approved':
      return <Check className="h-5 w-5 text-green-600" />;
    case 'product_rejected':
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    case 'new_order':
      return <ShoppingCart className="h-5 w-5 text-filxel-primary" />;
    case 'store_created':
      return <Store className="h-5 w-5 text-filxel-accent" />;
    default:
      return <Bell className="h-5 w-5 text-filxel-muted" />;
  }
}

export default function VendorDashboard() {
  const {
    currentUser,
    sellerTab,
    setSellerTab,
    setView,
  } = useAppStore();

  const [storeData, setStoreData] = useState<StoreType | null>(null);
  const [storeError, setStoreError] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [vendorStats, setVendorStats] = useState<VendorStats | null>(null);
  const [notifications, setNotifications] = useState<FilxelNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const userId = currentUser?.id;

  // Fetch store on mount
  const fetchStore = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/store?profileId=${userId}`);
      if (!res.ok) {
        setStoreError(true);
        return;
      }
      const data = await res.json();
      setStoreData(data);
    } catch {
      setStoreError(true);
    }
  }, [userId]);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/products?vendor=${userId}&all=true`);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setProducts([]);
    }
  }, [userId]);

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/orders?vendor=${userId}`);
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrders([]);
    }
  }, [userId]);

  // Fetch vendor stats
  const fetchStats = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/admin?stats=vendor&id=${userId}`);
      const data = await res.json();
      setVendorStats(data);
    } catch {
      // stats stay null
    }
  }, [userId]);

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/notifications?profileId=${userId}`);
      const data = await res.json();
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
      setUnreadCount(typeof data.unreadCount === 'number' ? data.unreadCount : 0);
    } catch {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [userId]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([
        fetchStore(),
        fetchProducts(),
        fetchOrders(),
        fetchStats(),
        fetchNotifications(),
      ]);
      setLoading(false);
    };
    load();
  }, [fetchStore, fetchProducts, fetchOrders, fetchStats, fetchNotifications]);

  // Mark single notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId }),
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // silent fail
    }
  }, []);

  // Mark all as read
  const markAllRead = useCallback(async () => {
    if (!userId) return;
    try {
      await fetch(`/api/notifications?markAll=true&profileId=${userId}`, {
        method: 'PATCH',
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // silent fail
    }
  }, [userId]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    if (statusFilter === 'all') return products;
    return products.filter((p) => p.status === statusFilter);
  }, [products, statusFilter]);

  // Tab definitions
  const tabs: { key: 'products' | 'analytics' | 'orders' | 'notifications'; label: string; icon: React.ReactNode }[] = [
    { key: 'products', label: 'Products', icon: <Package className="h-4 w-4" /> },
    { key: 'analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
    { key: 'orders', label: 'Orders', icon: <TrendingUp className="h-4 w-4" /> },
    {
      key: 'notifications',
      label: 'Notifications',
      icon: (
        <span className="relative inline-flex">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </span>
      ),
    },
  ];

  // ── Store error state ──
  if (storeError) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="bg-card border rounded-xl p-8 text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h2 className="mb-2 text-xl font-semibold">Store Not Found</h2>
          <p className="mb-6 text-sm text-filxel-muted">
            You need to set up a store before accessing the seller dashboard.
          </p>
          <Button variant="outline" onClick={() => setView('buyer-dashboard')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>
      </div>
    );
  }

  // ── Stat cards data ──
  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${(vendorStats?.totalRevenue || 0).toFixed(2)}`,
      icon: DollarSign,
      color: 'text-green-600',
    },
    {
      title: 'Total Orders',
      value: vendorStats?.totalOrders || 0,
      icon: BarChart3,
      color: 'text-filxel-primary',
    },
    {
      title: 'Pending Payout',
      value: `$${(vendorStats?.pendingPayout || 0).toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-yellow-600',
    },
    {
      title: 'Commission Deductions',
      value: `$${(vendorStats?.commissionDeductions || 0).toFixed(2)}`,
      icon: DollarSign,
      color: 'text-red-500',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* ── Header Bar ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setView('buyer-dashboard')}
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              {storeData ? (
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">{storeData.storeName}</h1>
                  <Badge
                    variant="outline"
                    className="border-filxel-border text-filxel-muted text-xs"
                  >
                    {storeData.storeSlug}
                  </Badge>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Skeleton className="h-7 w-48" />
                  <Skeleton className="h-5 w-24" />
                </div>
              )}
              <p className="text-sm text-filxel-muted">Seller Dashboard</p>
            </div>
          </div>
          <Button
            className="bg-filxel-primary text-white hover:bg-filxel-primary-light"
            onClick={() => setView('seller-create-product')}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add New Product
          </Button>
        </div>

        {/* Tab Buttons */}
        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <Button
              key={tab.key}
              variant="ghost"
              size="sm"
              className={`gap-2 rounded-lg px-4 py-2 font-medium transition-colors ${
                sellerTab === tab.key
                  ? 'bg-filxel-primary text-white'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setSellerTab(tab.key)}
            >
              {tab.icon}
              {tab.label}
            </Button>
          ))}
        </div>
      </motion.div>

      {/* ── Products Tab ── */}
      {sellerTab === 'products' && (
        <motion.div
          key="products"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <h2 className="mb-1 text-lg font-semibold">My Products</h2>
          <div className="h-1 w-12 bg-gradient-to-r from-filxel-primary to-filxel-accent rounded-full mb-4" />

          {/* Filter Pills */}
          <div className="mb-6 flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((f) => (
              <button
                key={f}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === f
                    ? 'bg-filxel-primary text-white border-filxel-primary'
                    : 'border-border hover:border-filxel-primary/40 text-filxel-muted'
                }`}
                onClick={() => setStatusFilter(f)}
              >
                {FILTER_LABELS[f]}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-36 w-full rounded-xl" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <Package className="mb-3 h-10 w-10 text-filxel-muted-light" />
              <p className="text-filxel-muted">No products found</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-card border rounded-xl p-6 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold">{product.title}</h3>
                      <p className="mt-0.5 text-xs text-filxel-muted">
                        {product.category?.name || 'Uncategorized'}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`shrink-0 text-[10px] ${STATUS_STYLES[product.status] || ''}`}
                    >
                      {STATUS_LABELS[product.status] || product.status}
                    </Badge>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="font-semibold">${product.priceBasic.toFixed(2)}</span>
                    <span className="text-xs text-filxel-muted">{product.salesCount} sales</span>
                  </div>

                  <p className="mt-2 text-xs text-filxel-muted-light">
                    Created {new Date(product.createdAt).toLocaleDateString()}
                  </p>

                  {/* Admin feedback for rejected products */}
                  {product.status === 'rejected' && product.adminFeedback && (
                    <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
                      <p className="text-xs font-medium text-red-700">Admin Feedback:</p>
                      <p className="mt-1 text-xs text-red-600">{product.adminFeedback}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ── Analytics Tab ── */}
      {sellerTab === 'analytics' && (
        <motion.div
          key="analytics"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <h2 className="mb-1 text-lg font-semibold">Analytics</h2>
          <div className="h-1 w-12 bg-gradient-to-r from-filxel-primary to-filxel-accent rounded-full mb-6" />

          {/* 4 Stat Cards */}
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards.map((s) => (
              <div key={s.title} className="bg-card border rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-filxel-muted">{s.title}</p>
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                </div>
                <p className="mt-2 text-2xl font-bold">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Monthly Revenue Chart */}
          <div className="bg-card border rounded-xl p-6">
            <h3 className="mb-4 text-sm font-semibold">Monthly Revenue</h3>
            {vendorStats?.monthlyRevenue && vendorStats.monthlyRevenue.length > 0 ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={vendorStats.monthlyRevenue}>
                    <defs>
                      <linearGradient id="vendorRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0541E8" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0541E8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D6DFED" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #D6DFED',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#0541E8"
                      fill="url(#vendorRevenueGrad)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center text-sm text-filxel-muted">
                No revenue data yet
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* ── Orders Tab ── */}
      {sellerTab === 'orders' && (
        <motion.div
          key="orders"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <h2 className="mb-1 text-lg font-semibold">Orders</h2>
          <div className="h-1 w-12 bg-gradient-to-r from-filxel-primary to-filxel-accent rounded-full mb-6" />

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <ShoppingCart className="mb-3 h-10 w-10 text-filxel-muted-light" />
              <p className="text-filxel-muted">No orders yet</p>
            </div>
          ) : (
            <div className="max-h-[600px] space-y-3 overflow-y-auto custom-scrollbar">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-card border rounded-xl p-5 transition-shadow hover:shadow-sm"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-filxel-muted">
                          {order.id.slice(0, 8)}...
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] capitalize ${ORDER_STATUS_STYLES[order.paymentStatus] || ''}`}
                        >
                          {order.paymentStatus}
                        </Badge>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold">
                        {order.product?.title || 'Product'}
                      </p>
                      <p className="text-xs text-filxel-muted">
                        Buyer: {order.buyer?.fullName || 'Unknown'}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-right sm:text-right">
                      <div>
                        <p className="text-sm font-bold">${order.amount.toFixed(2)}</p>
                        <Badge
                          variant="outline"
                          className="mt-1 text-[10px] capitalize"
                        >
                          {order.selectedTier}
                        </Badge>
                      </div>
                      <p className="text-xs text-filxel-muted-light whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ── Notifications Tab ── */}
      {sellerTab === 'notifications' && (
        <motion.div
          key="notifications"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="mb-1 text-lg font-semibold">Notifications</h2>
              <div className="h-1 w-12 bg-gradient-to-r from-filxel-primary to-filxel-accent rounded-full" />
            </div>
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-xs"
                onClick={markAllRead}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark All Read
              </Button>
            )}
          </div>

          <div className="mt-6">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-center">
                <Bell className="mb-3 h-10 w-10 text-filxel-muted-light" />
                <p className="text-filxel-muted">No notifications yet</p>
              </div>
            ) : (
              <div className="max-h-[600px] space-y-3 overflow-y-auto custom-scrollbar">
                {notifications.map((notif) => (
                  <button
                    key={notif.id}
                    className={`w-full bg-card border rounded-xl p-5 text-left transition-shadow hover:shadow-sm ${
                      notif.read ? 'opacity-70' : ''
                    }`}
                    onClick={() => {
                      if (!notif.read) markAsRead(notif.id);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-filxel-light-bg">
                        {notifIcon(notif.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className={`text-sm font-semibold ${notif.read ? 'text-filxel-muted' : ''}`}>                            {notif.title}
                          </p>
                          {!notif.read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-filxel-primary" />
                          )}
                        </div>
                        <p className="mt-1 text-xs text-filxel-muted leading-relaxed">
                          {notif.message}
                        </p>
                        <p className="mt-2 text-[11px] text-filxel-muted-light">
                          {timeAgo(notif.createdAt)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
