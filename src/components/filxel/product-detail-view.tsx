'use client';

import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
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
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  ArrowLeft,
  Star,
  Download,
  ShoppingCart,
  Play,
  CheckCircle,
  Crown,
  Zap,
  Shield,
  Clock,
  Users,
  MessageSquare,
  Check,
  Minus,
} from 'lucide-react';
import type { TierSelection, Review } from '@/lib/types';
import Image from 'next/image';
import { toast } from 'sonner';

const tierConfig: Record<
  TierSelection,
  { label: string; description: string; features: string[]; highlight: boolean; icon: React.ElementType }
> = {
  basic: {
    label: 'Basic',
    description: 'Perfect for personal projects',
    features: ['Standard Quality', 'Personal Use License', 'Email Support', 'Basic File Format'],
    highlight: false,
    icon: Zap,
  },
  standard: {
    label: 'Standard',
    description: 'Best for freelancers & small business',
    features: ['HD Quality', 'Commercial License', 'Priority Support', 'Multiple File Formats', 'Future Updates'],
    highlight: true,
    icon: Star,
  },
  premium: {
    label: 'Premium',
    description: 'Full creative freedom',
    features: ['4K/UHD Quality', 'Extended License', 'Source Files Included', 'Dedicated Support', 'Lifetime Updates', 'Commercial Redistribution'],
    highlight: false,
    icon: Crown,
  },
};

export default function ProductDetailView() {
  const { selectedProduct, setSelectedProduct, setView, addToCart, setCheckoutOpen, setAuthOpen, currentUser } =
    useAppStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviews, setReviews] = useState<Review[] | null>(null);

  const product = selectedProduct;

  useEffect(() => {
    if (!product) return;
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Reset reviews when product changes
    setReviews(null);
    fetch(`/api/reviews?product=${product.id}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => { if (!controller.signal.aborted) setReviews(Array.isArray(data) ? data : []); })
      .catch(() => { if (!controller.signal.aborted) setReviews([]); });
    return () => controller.abort();
  }, [product]);

  const reviewsList = reviews ?? [];
  const reviewsLoading = reviews === null;

  const images = useMemo(() => {
    if (!product) return [];
    try {
      return JSON.parse(product.previewImages) as string[];
    } catch {
      return [];
    }
  }, [product]);

  const tags = useMemo(() => {
    if (!product) return [];
    try {
      return JSON.parse(product.tags) as string[];
    } catch {
      return [];
    }
  }, [product]);

  const avgRating = useMemo(() => {
    if (reviewsList.length === 0) return 0;
    const sum = reviewsList.reduce((a, r) => a + r.rating, 0);
    return sum / reviewsList.length;
  }, [reviewsList]);

  const ratingDistribution = useMemo(() => {
    const dist = [0, 0, 0, 0, 0];
    reviewsList.forEach((r) => { dist[r.rating - 1]++; });
    return dist;
  }, [reviewsList]);

  const handleBack = () => {
    setSelectedProduct(null);
    setView('marketplace');
  };

  const handleBuy = (tier: TierSelection) => {
    if (!currentUser) {
      setAuthOpen(true);
      return;
    }
    addToCart(product!, tier);
    setCheckoutOpen(true);
  };

  const getPrice = (tier: TierSelection) => {
    switch (tier) {
      case 'basic': return product!.priceBasic;
      case 'standard': return product!.priceStandard;
      case 'premium': return product!.pricePremium;
    }
  };

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Button variant="ghost" onClick={handleBack} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Button>
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Product not found.</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
    >
      {/* Breadcrumb */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className="mb-6"
      >
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                className="cursor-pointer gap-1 text-sm"
                onClick={handleBack}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Marketplace
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                className="cursor-pointer text-sm"
                onClick={handleBack}
              >
                {product.category?.name || 'Category'}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="max-w-[200px] truncate text-sm font-medium sm:max-w-[400px]">
                {product.title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </motion.div>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Left Column - Media Gallery */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-3"
        >
          {/* Main Image */}
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-muted">
            {images.length > 0 ? (
              <Image
                src={images[selectedImage] || images[0]}
                alt={product.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                <Download className="h-16 w-16 text-muted-foreground/30" />
              </div>
            )}

            {/* Video Preview Overlay */}
            {product.previewVideoUrl && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity hover:bg-black/20">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-lg backdrop-blur-sm"
                  onClick={() => toast.info('Video preview not available in demo')}
                >
                  <Play className="ml-1 h-9 w-9 text-primary" />
                </motion.div>
              </div>
            )}

            {/* Image Navigation Dots */}
            {images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      selectedImage === i
                        ? 'w-6 bg-white'
                        : 'w-2 bg-white/50 hover:bg-white/75'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Thumbnails Row */}
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200 ${
                    selectedImage === i
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <Image src={img} alt={`Preview ${i + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Right Column - Product Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="lg:col-span-2"
        >
          {/* Badges */}
          <div className="mb-3 flex flex-wrap gap-2">
            {product.category && (
              <Badge variant="secondary" className="text-xs">
                {product.category.name}
              </Badge>
            )}
            {product.isFeatured && (
              <Badge className="border-0 bg-amber-500 text-white">
                <Star className="mr-1 h-3 w-3" />
                Featured
              </Badge>
            )}
            <Badge variant="outline" className="gap-1 text-xs text-emerald-600">
              <Download className="h-3 w-3" />
              Instant Download
            </Badge>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {product.title}
          </h1>

          {/* Rating & Sales Stats */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>
              <span className="font-medium">{avgRating.toFixed(1)}</span>
              <span className="text-muted-foreground">({reviewsList.length} reviews)</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Download className="h-4 w-4" />
              <span>{product.salesCount} sales</span>
            </div>
          </div>

          {/* Vendor Info Card */}
          <div className="mt-5 flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
            <Avatar className="h-11 w-11">
              <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                {product.vendor?.fullName
                  ?.split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2) || 'VN'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm font-semibold">{product.vendor?.fullName || 'Vendor'}</p>
              <div className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-emerald-500" />
                <span className="text-xs text-emerald-600">Verified Vendor</span>
              </div>
            </div>
          </div>

          <Separator className="my-5" />

          {/* Description */}
          <div>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Description
            </h3>
            <p className="text-sm leading-relaxed text-foreground/80">
              {product.description}
            </p>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mt-4">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Tags
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs font-normal">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <Separator className="my-5" />

          {/* Trust Indicators */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Shield, label: 'Secure Payment' },
              { icon: Clock, label: 'Instant Delivery' },
              { icon: Users, label: 'Verified Vendor' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-1.5 rounded-lg bg-muted/30 p-3 text-center">
                <item.icon className="h-5 w-5 text-primary" />
                <span className="text-[11px] font-medium text-muted-foreground">{item.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Pricing Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="mt-12"
      >
        <h2 className="mb-6 text-center text-xl font-bold sm:text-2xl">
          Choose Your Plan
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {(['basic', 'standard', 'premium'] as TierSelection[]).map((tier) => {
            const config = tierConfig[tier];
            const price = getPrice(tier);
            return (
              <motion.div
                key={tier}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className={`relative rounded-xl border p-5 ${
                  config.highlight
                    ? 'border-primary bg-primary/5 shadow-lg shadow-primary/5'
                    : 'border-border/60'
                }`}
              >
                {config.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-white">Most Popular</Badge>
                  </div>
                )}
                <div className="mb-4 flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    config.highlight ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'
                  }`}>
                    <config.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{config.label}</h3>
                    <p className="text-xs text-muted-foreground">{config.description}</p>
                  </div>
                </div>
                <div className="mb-4">
                  <span className="text-3xl font-bold">${price.toFixed(2)}</span>
                </div>
                <Button
                  className="w-full gap-2"
                  variant={config.highlight ? 'default' : 'outline'}
                  size="lg"
                  onClick={() => handleBuy(tier)}
                >
                  <ShoppingCart className="h-4 w-4" />
                  Buy {config.label}
                </Button>
                <ul className="mt-4 space-y-2">
                  {config.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Pricing Comparison Table (Desktop) */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="mt-12 hidden md:block"
      >
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="w-[40%] font-semibold">What&apos;s Included</TableHead>
                {(['basic', 'standard', 'premium'] as TierSelection[]).map((tier) => {
                  const IconComp = tierConfig[tier].icon;
                  return (
                  <TableHead key={tier} className="text-center font-semibold">
                    <div className="flex flex-col items-center gap-1">
                      <IconComp className="h-4 w-4" />
                      {tierConfig[tier].label}
                    </div>
                  </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { label: 'Quality', values: ['Standard', 'HD', '4K/UHD'] },
                { label: 'License Type', values: ['Personal', 'Commercial', 'Extended'] },
                { label: 'Source Files', values: ['excluded', 'excluded', 'included'] },
                { label: 'File Formats', values: ['1 format', 'Multiple', 'All + Source'] },
                { label: 'Support', values: ['Email', 'Priority', 'Dedicated'] },
                { label: 'Updates', values: ['excluded', 'Future', 'Lifetime'] },
                { label: 'Redistribution', values: ['excluded', 'excluded', 'included'] },
              ].map((row, i) => (
                <TableRow key={row.label} className={i % 2 === 0 ? '' : 'bg-muted/20'}>
                  <TableCell className="font-medium">{row.label}</TableCell>
                  {row.values.map((val, j) => (
                    <TableCell key={j} className="text-center">
                      {val === 'excluded' ? (
                        <Minus className="mx-auto h-4 w-4 text-muted-foreground/30" />
                      ) : val === 'included' ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-filxel-accent/10">
                          <Check className="h-3.5 w-3.5 text-filxel-primary" />
                        </span>
                      ) : (
                        <span>{val}</span>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
              <TableRow className="bg-muted/30 font-semibold">
                <TableCell>Price</TableCell>
                {(['basic', 'standard', 'premium'] as TierSelection[]).map((tier) => (
                  <TableCell key={tier} className="text-center">
                    ${getPrice(tier).toFixed(2)}
                  </TableCell>
                ))}
              </TableRow>
              <TableRow className="hover:bg-transparent">
                <TableCell />
                {(['basic', 'standard', 'premium'] as TierSelection[]).map((tier) => (
                  <TableCell key={tier} className="text-center">
                    <Button
                      size="sm"
                      variant={tierConfig[tier].highlight ? 'default' : 'outline'}
                      className="gap-1.5"
                      onClick={() => handleBuy(tier)}
                    >
                      <ShoppingCart className="h-3 w-3" />
                      Buy
                    </Button>
                  </TableCell>
                ))}
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </motion.section>

      {/* Reviews Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
        className="mt-12"
      >
        <div className="flex items-center gap-3 mb-6">
          <MessageSquare className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Customer Reviews</h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Rating Summary */}
          <div className="flex flex-col items-center justify-center rounded-xl border bg-muted/20 p-6 lg:col-span-1">
            <div className="text-5xl font-bold">{avgRating.toFixed(1)}</div>
            <div className="mt-2 flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                  }`}
                />
              ))}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Based on {reviewsList.length} reviews
            </p>
            <Separator className="my-4 w-full" />
            <div className="w-full space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = ratingDistribution[star - 1];
                const pct = reviewsList.length > 0 ? (count / reviewsList.length) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-sm">
                    <span className="w-3 text-right text-xs text-muted-foreground">{star}</span>
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-6 text-right text-xs text-muted-foreground">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Review List */}
          <div className="lg:col-span-2">
            {reviewsLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="mt-3 h-4 w-20" />
                    <Skeleton className="mt-2 h-3 w-full" />
                    <Skeleton className="mt-1 h-3 w-4/5" />
                  </div>
                ))}
              </div>
            ) : reviewsList.length > 0 ? (
              <div className="space-y-4">
                <AnimatePresence>
                  {reviewsList.map((review) => (
                    <motion.div
                      key={review.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-lg border p-4 transition-colors hover:bg-muted/20"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-muted text-xs">
                              {review.buyer?.fullName
                                ?.split(' ')
                                .map((n) => n[0])
                                .join('')
                                .toUpperCase()
                                .slice(0, 2) || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{review.buyer?.fullName || 'User'}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(review.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric', month: 'short', day: 'numeric',
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {review.comment}
                      </p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
                <MessageSquare className="mb-3 h-10 w-10 text-muted-foreground/40" />
                <p className="font-medium">No reviews yet</p>
                <p className="mt-1 text-sm text-muted-foreground">Be the first to review this product</p>
              </div>
            )}
          </div>
        </div>
      </motion.section>

      {/* Bottom spacer */}
      <div className="h-8" />
    </motion.div>
  );
}
