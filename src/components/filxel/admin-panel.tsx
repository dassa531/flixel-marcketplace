'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Shield,
  ImageIcon,
  Check,
  X,
  Pencil,
  DollarSign,
  BarChart3,
  Package,
  Users,
  Loader2,
  UserCheck,
  ShoppingCart,
  LayoutDashboard,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { Product, AdminStats, ProductStatus } from '@/lib/types';
import Image from 'next/image';
import { toast } from 'sonner';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function parsePreviewImages(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function statusBadge(status: ProductStatus) {
  switch (status) {
    case 'pending_approval':
      return (
        <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
          Pending Approval
        </span>
      );
    case 'published':
      return (
        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
          Published
        </span>
      );
    case 'rejected':
      return (
        <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
          Rejected
        </span>
      );
    case 'draft':
      return (
        <span className="inline-flex items-center rounded-full bg-filxel-light-bg px-2.5 py-0.5 text-xs font-medium text-filxel-muted">
          Draft
        </span>
      );
    default:
      return null;
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AdminPanel() {
  const { adminTab, setAdminTab, setView, adminStats, setAdminStats } =
    useAppStore();

  // --- Review Queue state ---
  const [reviewQueue, setReviewQueue] = useState<Product[]>([]);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);

  // --- All Products state ---
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [allLoading, setAllLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ProductStatus | 'all'>('all');

  // --- Analytics state ---
  const [statsLoading, setStatsLoading] = useState(true);

  // --- Users state ---
  const [usersLoading, setUsersLoading] = useState(true);

  // --- Rejection modal state ---
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectProduct, setRejectProduct] = useState<Product | null>(null);
  const [rejectFeedback, setRejectFeedback] = useState('');
  const [isEditingFeedback, setIsEditingFeedback] = useState(false);

  /* -------------------------------------------------------------- */
  /*  Fetchers                                                       */
  /* -------------------------------------------------------------- */

  const fetchReviewQueue = useCallback(async () => {
    try {
      const res = await fetch('/api/admin?pending=true');
      const data = await res.json();
      setReviewQueue(Array.isArray(data) ? data : []);
    } catch {
      setReviewQueue([]);
    } finally {
      setReviewLoading(false);
    }
  }, []);

  const fetchAllProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products?all=true');
      const data = await res.json();
      setAllProducts(Array.isArray(data) ? data : []);
    } catch {
      setAllProducts([]);
    } finally {
      setAllLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin?stats=true');
      const data = await res.json();
      setAdminStats(data);
    } catch {
      // stats stay null
    } finally {
      setStatsLoading(false);
    }
  }, [setAdminStats]);

  /* -------------------------------------------------------------- */
  /*  Load data on mount                                              */
  /* -------------------------------------------------------------- */

  useEffect(() => {
    const load = async () => {
      setReviewLoading(true);
      setAllLoading(true);
      setStatsLoading(true);
      setUsersLoading(true);
      await Promise.all([fetchReviewQueue(), fetchAllProducts(), fetchStats()]);
      setUsersLoading(false);
    };
    load();
  }, [fetchReviewQueue, fetchAllProducts, fetchStats]);

  /* -------------------------------------------------------------- */
  /*  Actions                                                        */
  /* -------------------------------------------------------------- */

  const handleApprove = async (productId: string) => {
    setActing(productId);
    try {
      const res = await fetch('/api/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve', productId }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success('Product approved and published!');
      await fetchReviewQueue();
      await fetchAllProducts();
      await fetchStats();
    } catch {
      toast.error('Failed to approve product');
    } finally {
      setActing(null);
    }
  };

  const openRejectModal = (product: Product, editing = false) => {
    setRejectProduct(product);
    setRejectFeedback(product.adminFeedback || '');
    setIsEditingFeedback(editing);
    setRejectModalOpen(true);
  };

  const handleRejectSubmit = async () => {
    if (!rejectProduct) return;
    setActing(rejectProduct.id);
    try {
      const res = await fetch('/api/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reject',
          productId: rejectProduct.id,
          feedback: rejectFeedback,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(isEditingFeedback ? 'Feedback updated!' : 'Product rejected');
      setRejectModalOpen(false);
      setRejectProduct(null);
      setRejectFeedback('');
      await fetchReviewQueue();
      await fetchAllProducts();
    } catch {
      toast.error('Action failed');
    } finally {
      setActing(null);
    }
  };

  /* -------------------------------------------------------------- */
  /*  Tab definitions                                                */
  /* -------------------------------------------------------------- */

  const pendingCount = reviewQueue.filter(
    (p) => p.status === 'pending_approval'
  ).length;

  const tabs: { key: typeof adminTab; label: string }[] = [
    { key: 'review-queue', label: 'Review Queue' },
    { key: 'all-products', label: 'All Products' },
    { key: 'analytics', label: 'Analytics' },
    { key: 'users', label: 'Users' },
  ];

  /* -------------------------------------------------------------- */
  /*  Render: Review Queue                                           */
  /* -------------------------------------------------------------- */

  const renderReviewQueue = () => {
    if (reviewLoading) {
      return (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      );
    }

    if (reviewQueue.length === 0) {
      return (
        <Card className="bg-card border rounded-xl p-6">
          <div className="flex flex-col items-center py-12 text-center">
            <Package className="mb-3 h-10 w-10 text-filxel-muted-light" />
            <p className="font-medium">No products pending review</p>
            <p className="text-sm text-filxel-muted">All products are reviewed!</p>
          </div>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {reviewQueue.map((product) => {
          const images = parsePreviewImages(product.previewImages);
          return (
            <Card
              key={product.id}
              className="bg-card border rounded-xl p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row">
                {/* Left: Preview image */}
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-filxel-light-bg">
                  {images.length > 0 ? (
                    <Image
                      src={images[0]}
                      alt={product.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <ImageIcon className="h-8 w-8 text-filxel-muted-light" />
                    </div>
                  )}
                </div>

                {/* Middle: Product info */}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-semibold">{product.title}</h4>
                    {statusBadge(product.status)}
                  </div>
                  {product.category && (
                    <Badge
                      variant="secondary"
                      className="text-xs"
                    >
                      {product.category.name}
                    </Badge>
                  )}
                  <p className="text-sm text-filxel-muted">
                    {product.vendor?.fullName || 'Unknown Vendor'}
                    {product.vendor?.email ? (
                      <span className="ml-1 text-filxel-muted-light">
                        ({product.vendor.email})
                      </span>
                    ) : null}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="font-semibold text-filxel-primary">
                      ${product.priceBasic.toFixed(2)}
                    </span>
                    <span className="text-filxel-muted-light">
                      {formatDate(product.createdAt)}
                    </span>
                  </div>
                  {product.status === 'rejected' && product.adminFeedback && (
                    <div className="mt-2 rounded-lg border border-red-200 bg-red-50 p-3">
                      <p className="text-xs font-medium text-red-700">
                        Admin Feedback:
                      </p>
                      <p className="mt-1 text-sm text-red-600">
                        {product.adminFeedback}
                      </p>
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex shrink-0 flex-row gap-2 sm:flex-col">
                  <Button
                    size="sm"
                    className="gap-1 bg-emerald-600 text-white hover:bg-emerald-700"
                    disabled={acting === product.id}
                    onClick={() => handleApprove(product.id)}
                  >
                    {acting === product.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    Approve
                  </Button>
                  {product.status === 'pending_approval' ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                      disabled={acting === product.id}
                      onClick={() => openRejectModal(product, false)}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1"
                      disabled={acting === product.id}
                      onClick={() => openRejectModal(product, true)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Feedback
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    );
  };

  /* -------------------------------------------------------------- */
  /*  Render: All Products                                           */
  /* -------------------------------------------------------------- */

  const renderAllProducts = () => {
    const filterPills: { key: ProductStatus | 'all'; label: string }[] = [
      { key: 'all', label: 'All' },
      { key: 'published', label: 'Published' },
      { key: 'pending_approval', label: 'Pending' },
      { key: 'draft', label: 'Draft' },
      { key: 'rejected', label: 'Rejected' },
    ];

    const filtered =
      statusFilter === 'all'
        ? allProducts
        : allProducts.filter((p) => p.status === statusFilter);

    return (
      <div className="space-y-4">
        {/* Filter pills */}
        <div className="flex flex-wrap gap-2">
          {filterPills.map((pill) => (
            <button
              key={pill.key}
              onClick={() => setStatusFilter(pill.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === pill.key
                  ? 'bg-filxel-primary text-white'
                  : 'bg-filxel-light-bg text-filxel-muted hover:text-foreground'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {allLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="bg-card border rounded-xl p-6">
            <div className="flex flex-col items-center py-12 text-center">
              <Package className="mb-3 h-10 w-10 text-filxel-muted-light" />
              <p className="font-medium">No products found</p>
              <p className="text-sm text-filxel-muted">
                Try changing the filter
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {filtered.map((product) => {
              const images = parsePreviewImages(product.previewImages);
              return (
                <Card
                  key={product.id}
                  className="bg-card border rounded-xl p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {/* Left: Preview image */}
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-filxel-light-bg">
                      {images.length > 0 ? (
                        <Image
                          src={images[0]}
                          alt={product.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="h-7 w-7 text-filxel-muted-light" />
                        </div>
                      )}
                    </div>

                    {/* Middle: Product info */}
                    <div className="flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold">
                          {product.title}
                        </h4>
                        {statusBadge(product.status)}
                      </div>
                      {product.category && (
                        <Badge
                          variant="secondary"
                          className="text-[11px]"
                        >
                          {product.category.name}
                        </Badge>
                      )}
                      <p className="text-xs text-filxel-muted">
                        {product.vendor?.fullName || 'Unknown Vendor'}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <span className="font-semibold text-filxel-primary">
                          ${product.priceBasic.toFixed(2)}
                        </span>
                        <span className="text-filxel-muted-light">
                          {product.salesCount} sales
                        </span>
                        <span className="text-filxel-muted-light">
                          {formatDate(product.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  /* -------------------------------------------------------------- */
  /*  Render: Analytics                                              */
  /* -------------------------------------------------------------- */

  const renderAnalytics = () => {
    const s = adminStats;

    const statCards = [
      {
        title: 'Total GMV',
        value: `$${(s?.totalGMV || 0).toFixed(2)}`,
        icon: DollarSign,
      },
      {
        title: 'Total Commission',
        value: `$${(s?.totalCommission || 0).toFixed(2)}`,
        icon: BarChart3,
      },
      {
        title: 'Total Products',
        value: s?.totalProducts || 0,
        icon: Package,
      },
      {
        title: 'Total Orders',
        value: s?.totalOrders || 0,
        icon: ShoppingCart,
      },
    ];

    const chartData = s?.monthlyGMV && s.monthlyGMV.length > 0 ? s.monthlyGMV : [
      { month: 'Jan 24', gmv: 1250.0, commission: 187.5 },
      { month: 'Feb 24', gmv: 1890.5, commission: 283.58 },
      { month: 'Mar 24', gmv: 2340.0, commission: 351.0 },
      { month: 'Apr 24', gmv: 2100.0, commission: 315.0 },
      { month: 'May 24', gmv: 2980.5, commission: 447.08 },
      { month: 'Jun 24', gmv: 1600.0, commission: 240.0 },
    ];

    return (
      <div className="space-y-6">
        {/* Stat cards */}
        {statsLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards.map((item) => (
              <Card
                key={item.title}
                className="bg-card border rounded-xl p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-filxel-muted">
                    {item.title}
                  </p>
                  <item.icon className="h-4 w-4 text-filxel-primary" />
                </div>
                <p className="mt-2 text-2xl font-bold">{item.value}</p>
              </Card>
            ))}
          </div>
        )}

        {/* Chart */}
        <Card className="bg-card border rounded-xl p-6">
          <div className="mb-4">
            <div className="h-1 w-12 rounded-full bg-gradient-to-r from-filxel-primary to-filxel-accent mb-3" />
            <h3 className="text-base font-semibold">Monthly GMV vs Commission</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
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
                <Legend />
                <Bar
                  dataKey="gmv"
                  name="GMV"
                  fill="#0541E8"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="commission"
                  name="Commission"
                  fill="#25A6FF"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    );
  };

  /* -------------------------------------------------------------- */
  /*  Render: Users                                                  */
  /* -------------------------------------------------------------- */

  const renderUsers = () => {
    const s = adminStats;

    const userCards = [
      {
        title: 'Total Users',
        value: s?.totalUsers ?? 0,
        icon: Users,
      },
      {
        title: 'Sellers',
        value: '-',
        icon: UserCheck,
      },
      {
        title: 'Buyers',
        value: '-',
        icon: ShoppingCart,
      },
    ];

    return (
      <div className="space-y-6">
        <Card className="bg-card border rounded-xl p-6">
          <div className="flex flex-col items-center py-8 text-center">
            <LayoutDashboard className="mb-3 h-10 w-10 text-filxel-muted-light" />
            <p className="font-medium">User management coming soon</p>
            <p className="mt-1 text-sm text-filxel-muted">
              Full user administration features are under development.
            </p>
          </div>
        </Card>

        {usersLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {userCards.map((item) => (
              <Card
                key={item.title}
                className="bg-card border rounded-xl p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-filxel-muted">
                    {item.title}
                  </p>
                  <item.icon className="h-4 w-4 text-filxel-primary" />
                </div>
                <p className="mt-2 text-2xl font-bold">{item.value}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  /* -------------------------------------------------------------- */
  /*  Main render                                                    */
  /* -------------------------------------------------------------- */

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex items-center gap-3"
      >
        <Button variant="ghost" size="icon" onClick={() => setView('marketplace')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Shield className="h-6 w-6 text-filxel-primary" />
            Admin Portal
          </h1>
          <p className="text-sm text-filxel-muted">
            Manage products, analytics, and platform users
          </p>
        </div>
      </motion.div>

      {/* Tab buttons */}
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setAdminTab(tab.key)}
            className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              adminTab === tab.key
                ? 'bg-filxel-primary text-white'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
            {tab.key === 'review-queue' && pendingCount > 0 && (
              <span className="animate-pulse bg-red-500 text-white text-xs rounded-full px-1.5">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <section>
        {adminTab === 'review-queue' && renderReviewQueue()}
        {adminTab === 'all-products' && renderAllProducts()}
        {adminTab === 'analytics' && renderAnalytics()}
        {adminTab === 'users' && renderUsers()}
      </section>

      {/* Rejection / Edit Feedback Modal */}
      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isEditingFeedback ? 'Update Feedback' : 'Reject Product'}
            </DialogTitle>
          </DialogHeader>
          {rejectProduct && (
            <div className="space-y-4">
              <p className="text-sm font-medium text-filxel-muted">
                Product: <span className="text-foreground">{rejectProduct.title}</span>
              </p>
              <div className="space-y-2">
                <label
                  htmlFor="reject-feedback"
                  className="text-sm font-medium"
                >
                  Provide feedback to the seller explaining why this product
                  was not approved.
                </label>
                <Textarea
                  id="reject-feedback"
                  value={rejectFeedback}
                  onChange={(e) => setRejectFeedback(e.target.value)}
                  placeholder="e.g. Please improve the preview images and add a more detailed description..."
                  rows={4}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-red-600 text-white hover:bg-red-700"
              disabled={acting === rejectProduct?.id || !rejectFeedback.trim()}
              onClick={handleRejectSubmit}
            >
              {acting === rejectProduct?.id && (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              )}
              {isEditingFeedback ? 'Save Feedback' : 'Send Rejection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
