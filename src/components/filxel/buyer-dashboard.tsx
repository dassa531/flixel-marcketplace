'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Store,
  ShoppingBag,
  DollarSign,
  Download,
  Package,
  User,
  Mail,
  MapPin,
  CalendarDays,
  LogOut,
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Order } from '@/lib/types';

const tierColors: Record<string, string> = {
  basic: 'bg-filxel-light-bg text-filxel-dark',
  standard: 'bg-filxel-primary/10 text-filxel-primary',
  premium: 'bg-filxel-accent/10 text-filxel-accent',
};

const tierLabels: Record<string, string> = {
  basic: 'Basic',
  standard: 'Standard',
  premium: 'Premium',
};

const paymentStatusConfig: Record<string, { icon: typeof CheckCircle2; color: string; label: string }> = {
  completed: { icon: CheckCircle2, color: 'text-emerald-600', label: 'Completed' },
  pending: { icon: Clock, color: 'text-amber-500', label: 'Pending' },
  failed: { icon: XCircle, color: 'text-red-500', label: 'Failed' },
};

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

export default function BuyerDashboard() {
  const { currentUser, setView, logout, setDownloadModal } = useAppStore();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/orders?buyer=${currentUser.id}`);
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrders([]);
    }
  }, [currentUser]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await fetchOrders();
      setLoading(false);
    };
    load();
  }, [fetchOrders]);

  const stats = useMemo(() => {
    const totalPurchases = orders.length;
    const totalSpent = orders.reduce((sum, o) => sum + o.amount, 0);
    const downloadsAvailable = orders.filter((o) => o.paymentStatus === 'completed').length;
    return { totalPurchases, totalSpent, downloadsAvailable };
  }, [orders]);

  const handleDownload = (order: Order) => {
    if (order.downloadToken) {
      setDownloadModal(true, order.downloadToken);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out');
  };

  if (!currentUser) return null;

  const showSellerCTA = currentUser.role === 'user' && !currentUser.store;
  const memberSince = new Date(currentUser.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const statCards = [
    {
      title: 'Total Purchases',
      value: stats.totalPurchases,
      icon: ShoppingBag,
      color: 'text-filxel-primary',
    },
    {
      title: 'Total Spent',
      value: `$${stats.totalSpent.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-emerald-600',
    },
    {
      title: 'Downloads Available',
      value: stats.downloadsAvailable,
      icon: Download,
      color: 'text-filxel-accent',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Header */}
      <motion.div {...fadeIn} className="mb-8 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setView('marketplace')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Buyer Dashboard</h1>
          <p className="text-sm text-muted-foreground">Manage your purchases and account</p>
        </div>
      </motion.div>

      {/* Profile Card */}
      <motion.div {...fadeIn} transition={{ duration: 0.35, delay: 0.05 }}>
        <Card className="mb-8 rounded-xl border p-6">
          <CardContent className="p-0">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {/* Avatar */}
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-filxel-primary/10">
                <User className="h-8 w-8 text-filxel-primary" />
              </div>
              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-semibold">{currentUser.fullName}</h2>
                  <Badge className="bg-filxel-accent/10 text-filxel-primary border-0 capitalize">
                    {currentUser.role}
                  </Badge>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" />
                    {currentUser.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {currentUser.country}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Member since {memberSince}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Become a Seller CTA */}
      {showSellerCTA && (
        <motion.div {...fadeIn} transition={{ duration: 0.35, delay: 0.1 }} className="mb-8">
          <Card className="rounded-xl border-2 border-filxel-primary/20 bg-gradient-to-br from-filxel-primary/5 to-filxel-accent/5 p-6">
            <CardContent className="p-0">
              <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-filxel-primary/10">
                    <Store className="h-6 w-6 text-filxel-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Turn Your Creativity Into Income</h3>
                    <p className="mt-1 max-w-lg text-sm text-muted-foreground">
                      Open your own store on Filxel and start selling digital products to thousands of buyers worldwide.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium">
                      <span className="flex items-center gap-1.5 text-filxel-primary">
                        <CreditCard className="h-3.5 w-3.5" />
                        0% Listing Fees
                      </span>
                      <span className="flex items-center gap-1.5 text-filxel-primary">
                        <DollarSign className="h-3.5 w-3.5" />
                        85% Earnings
                      </span>
                      <span className="flex items-center gap-1.5 text-filxel-primary">
                        <Download className="h-3.5 w-3.5" />
                        Instant Payouts
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  className="shrink-0 bg-filxel-primary hover:bg-filxel-primary/90"
                  onClick={() => setView('store-setup')}
                >
                  Open Your Store
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick Stats Row */}
      <motion.div {...fadeIn} transition={{ duration: 0.35, delay: 0.15 }} className="mb-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {statCards.map((s) => (
            <Card key={s.title} className="rounded-xl border p-6">
              <CardContent className="p-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">{s.title}</p>
                    <p className="mt-1 text-2xl font-bold">{s.value}</p>
                  </div>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-filxel-primary/5 ${s.color}`}>
                    <s.icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>

      {/* My Purchases Section */}
      <motion.div {...fadeIn} transition={{ duration: 0.35, delay: 0.2 }} className="mb-8">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">My Purchases</h2>
          <div className="h-1 w-12 bg-gradient-to-r from-filxel-primary to-filxel-accent rounded-full mb-3" />
          <p className="text-sm text-muted-foreground">Your order history and downloadable products</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <Card className="rounded-xl border p-8">
            <CardContent className="flex flex-col items-center gap-4 p-0 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-filxel-primary/5">
                <ShoppingBag className="h-8 w-8 text-filxel-primary/40" />
              </div>
              <div>
                <p className="font-medium">No purchases yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Explore the marketplace and find your first digital product.
                </p>
              </div>
              <Button
                variant="outline"
                className="border-filxel-primary/20 text-filxel-primary hover:bg-filxel-primary/5"
                onClick={() => setView('marketplace')}
              >
                Browse Marketplace
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const statusConfig = paymentStatusConfig[order.paymentStatus] || paymentStatusConfig.pending;
              const StatusIcon = statusConfig.icon;
              const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });

              return (
                <Card key={order.id} className="rounded-xl border p-6">
                  <CardContent className="p-0">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-filxel-primary/5">
                          <Package className="h-5 w-5 text-filxel-primary/60" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-medium">
                            {order.product?.title || 'Unknown Product'}
                          </h4>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <Badge
                              variant="secondary"
                              className={`text-[10px] ${tierColors[order.selectedTier] || ''}`}
                            >
                              {tierLabels[order.selectedTier] || order.selectedTier}
                            </Badge>
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <StatusIcon className={`h-3 w-3 ${statusConfig.color}`} />
                              {statusConfig.label}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {orderDate}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-lg font-semibold">
                          ${order.amount.toFixed(2)}
                        </span>
                        {order.paymentStatus === 'completed' && order.downloadToken && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-filxel-primary/20 text-filxel-primary hover:bg-filxel-primary/5"
                            onClick={() => handleDownload(order)}
                          >
                            <Download className="mr-1.5 h-3.5 w-3.5" />
                            Download
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Account Settings Section */}
      <motion.div {...fadeIn} transition={{ duration: 0.35, delay: 0.25 }}>
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Account Settings</h2>
          <div className="h-1 w-12 bg-gradient-to-r from-filxel-primary to-filxel-accent rounded-full mb-3" />
          <p className="text-sm text-muted-foreground">Your account information</p>
        </div>

        <Card className="rounded-xl border p-6">
          <CardContent className="p-0">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1.5">
                  <User className="h-3 w-3" />
                  Full Name
                </label>
                <p className="text-sm font-medium">{currentUser.fullName}</p>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1.5">
                  <Mail className="h-3 w-3" />
                  Email
                </label>
                <p className="text-sm font-medium">{currentUser.email}</p>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1.5">
                  <MapPin className="h-3 w-3" />
                  Country
                </label>
                <p className="text-sm font-medium">{currentUser.country}</p>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1.5">
                  <CalendarDays className="h-3 w-3" />
                  Member Since
                </label>
                <p className="text-sm font-medium">{memberSince}</p>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="flex justify-end">
              <Button
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log Out
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
