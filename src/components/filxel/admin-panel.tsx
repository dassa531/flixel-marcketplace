'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  DollarSign,
  BarChart3,
  Package,
  Users,
  Loader2,
  Shield,
  ExternalLink,
  Wallet,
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
import type { VendorApplication, Product, AdminStats } from '@/lib/types';
import Image from 'next/image';
import { toast } from 'sonner';

export default function AdminPanel() {
  const {
    adminTab,
    setAdminTab,
    setView,
    adminStats,
    setAdminStats,
  } = useAppStore();

  const [applications, setApplications] = useState<VendorApplication[]>([]);
  const [pendingProducts, setPendingProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    try {
      const res = await fetch('/api/vendor-application');
      const data = await res.json();
      setApplications(Array.isArray(data) ? data : []);
    } catch {
      setApplications([]);
    }
  }, []);

  const fetchPendingProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/admin?pending=true');
      const data = await res.json();
      setPendingProducts(Array.isArray(data) ? data : []);
    } catch {
      setPendingProducts([]);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin');
      const data = await res.json();
      setAdminStats(data);
    } catch {
      // stats stay null
    }
  }, [setAdminStats]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchApplications(), fetchPendingProducts(), fetchStats()]);
      setLoading(false);
    };
    load();
  }, [fetchApplications, fetchPendingProducts, fetchStats]);

  const handleAppAction = async (id: string, action: 'approved' | 'rejected') => {
    setActing(id);
    try {
      const res = await fetch('/api/vendor-application', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: action }),
      });
      if (!res.ok) throw new Error('Failed');
      setApplications((prev) => prev.filter((a) => a.id !== id));
      toast.success(`Application ${action}!`);
    } catch {
      toast.error('Action failed');
    } finally {
      setActing(null);
    }
  };

  const handleProductAction = async (id: string, status: 'active' | 'suspended') => {
    setActing(id);
    try {
      const res = await fetch('/api/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id, status }),
      });
      if (!res.ok) throw new Error('Failed');
      setPendingProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success(`Product ${status}!`);
    } catch {
      toast.error('Action failed');
    } finally {
      setActing(null);
    }
  };

  const stats = adminStats;

  const statCards = [
    { title: 'Total GMV', value: `$${(stats?.totalGMV || 0).toFixed(2)}`, icon: DollarSign, color: 'text-emerald-600' },
    { title: 'Platform Commission', value: `$${(stats?.totalCommission || 0).toFixed(2)}`, icon: BarChart3, color: 'text-primary' },
    { title: 'Total Products', value: stats?.totalProducts || 0, icon: Package, color: 'text-accent' },
    { title: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-amber-600' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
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
            <Shield className="h-6 w-6 text-primary" />
            Admin Control Center
          </h1>
          <p className="text-sm text-muted-foreground">Manage applications, products, and platform analytics</p>
        </div>
      </motion.div>

      <Tabs value={adminTab} onValueChange={(v) => setAdminTab(v as typeof adminTab)}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="applications">
            Vendor Applications
            {applications.length > 0 && (
              <Badge variant="secondary" className="ml-1.5 h-5 min-w-[20px] bg-accent text-[10px] text-white">
                {applications.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="products">
            Product Review
            {pendingProducts.length > 0 && (
              <Badge variant="secondary" className="ml-1.5 h-5 min-w-[20px] bg-accent text-[10px] text-white">
                {pendingProducts.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
          <TabsTrigger value="analytics">Platform Analytics</TabsTrigger>
        </TabsList>

        {/* Vendor Applications Tab */}
        <TabsContent value="applications" className="mt-6">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-lg" />
              ))}
            </div>
          ) : applications.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-12 text-center">
                <CheckCircle className="mb-3 h-10 w-10 text-muted-foreground/40" />
                <p className="font-medium">No pending applications</p>
                <p className="text-sm text-muted-foreground">All caught up!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <Card key={app.id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{app.profile?.fullName || 'Unknown'}</p>
                          <Badge variant="outline" className="text-[10px]">{app.profile?.email}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{app.description}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          {app.portfolioUrl && (
                            <a
                              href={app.portfolioUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-primary hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              Portfolio
                            </a>
                          )}
                          <span>{new Date(app.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="gap-1"
                          disabled={acting === app.id}
                          onClick={() => handleAppAction(app.id, 'approved')}
                        >
                          {acting === app.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3" />}
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="gap-1"
                          disabled={acting === app.id}
                          onClick={() => handleAppAction(app.id, 'rejected')}
                        >
                          {acting === app.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3 w-3" />}
                          Reject
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Product Review Tab */}
        <TabsContent value="products" className="mt-6">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full rounded-lg" />
              ))}
            </div>
          ) : pendingProducts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-12 text-center">
                <Package className="mb-3 h-10 w-10 text-muted-foreground/40" />
                <p className="font-medium">No products pending review</p>
                <p className="text-sm text-muted-foreground">All products are reviewed!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingProducts.map((product) => {
                const images = (() => { try { return JSON.parse(product.previewImages) as string[]; } catch { return []; } })();
                return (
                  <Card key={product.id}>
                    <CardContent className="p-4">
                      <div className="flex flex-col gap-4 sm:flex-row">
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
                          {images.length > 0 ? (
                            <Image src={images[0]} alt={product.title} fill className="object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Package className="h-8 w-8 text-muted-foreground/30" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold">{product.title}</h4>
                              <p className="text-sm text-muted-foreground">
                                By {product.vendor?.fullName || 'Vendor'} • {product.category?.name || 'Uncategorized'}
                              </p>
                            </div>
                            <span className="font-bold text-primary">
                              From ${product.priceBasic.toFixed(2)}
                            </span>
                          </div>
                          <div className="mt-3 flex gap-2">
                            <Button
                              size="sm"
                              className="gap-1"
                              disabled={acting === product.id}
                              onClick={() => handleProductAction(product.id, 'active')}
                            >
                              {acting === product.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3" />}
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="gap-1"
                              disabled={acting === product.id}
                              onClick={() => handleProductAction(product.id, 'suspended')}
                            >
                              {acting === product.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3 w-3" />}
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Payouts Tab */}
        <TabsContent value="payouts" className="mt-6">
          <Card>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto custom-scrollbar">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Vendor</TableHead>
                      <TableHead className="text-xs">Total Revenue</TableHead>
                      <TableHead className="text-xs">Commission</TableHead>
                      <TableHead className="text-xs">Net Earnings</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="text-sm">Premium Vault Studio</TableCell>
                      <TableCell className="text-sm">$285.93</TableCell>
                      <TableCell className="text-sm text-destructive">-$42.89</TableCell>
                      <TableCell className="text-sm font-medium text-emerald-600">$243.04</TableCell>
                      <TableCell><Badge variant="secondary" className="text-[10px]">Available</Badge></TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 text-xs"
                          onClick={() => toast.info('Payout processing is not available in demo')}
                        >
                          <Wallet className="h-3 w-3" />
                          Process
                        </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Platform Analytics Tab */}
        <TabsContent value="analytics" className="mt-6">
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards.map((s) => (
              <Card key={s.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">{s.title}</CardTitle>
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{s.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">GMV vs Platform Commission</CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.monthlyGMV && stats.monthlyGMV.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.monthlyGMV}>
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
                      <Bar dataKey="gmv" name="GMV" fill="#0541E8" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="commission" name="Commission" fill="#25A6FF" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
                  No analytics data yet
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
