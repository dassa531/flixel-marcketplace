'use client';

import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  X,
  Star,
  Download,
  ShoppingCart,
  Play,
  Shield,
  CheckCircle,
  Crown,
  Zap,
} from 'lucide-react';
import type { TierSelection, Product } from '@/lib/types';
import Image from 'next/image';
import { toast } from 'sonner';

const tierConfig: Record<
  TierSelection,
  { label: string; features: string[]; highlight: boolean; icon: React.ElementType }
> = {
  basic: {
    label: 'Basic',
    features: ['Standard Quality', 'Personal Use License', 'Email Support'],
    highlight: false,
    icon: Zap,
  },
  standard: {
    label: 'Standard',
    features: ['HD Quality', 'Commercial License', 'Priority Support'],
    highlight: true,
    icon: Star,
  },
  premium: {
    label: 'Premium',
    features: ['4K/UHD Quality', 'Extended License', 'Source Files Included'],
    highlight: false,
    icon: Crown,
  },
};

export default function ProductDetailModal() {
  const { selectedProduct, setSelectedProduct, addToCart, setCheckoutOpen, setAuthOpen, currentUser } =
    useAppStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviews, setReviews] = useState<import('@/lib/types').Review[] | null>(null);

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

  const handleBuy = (tier: TierSelection) => {
    if (!currentUser) {
      setAuthOpen(true);
      return;
    }
    addToCart(product!, tier);
    setCheckoutOpen(true);
    setSelectedProduct(null);
  };

  if (!product) return null;

  const getPrice = (tier: TierSelection) => {
    switch (tier) {
      case 'basic':
        return product.priceBasic;
      case 'standard':
        return product.priceStandard;
      case 'premium':
        return product.pricePremium;
    }
  };

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && setSelectedProduct(null)}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto p-0 sm:p-0">
        <div className="relative flex flex-col lg:flex-row">
          {/* Close Button */}
          <button
            onClick={() => setSelectedProduct(null)}
            className="absolute right-3 top-3 z-10 rounded-full bg-background/80 p-1.5 backdrop-blur-sm transition-colors hover:bg-background"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Left Column - Media */}
          <div className="w-full lg:w-[60%]">
            {/* Main Image */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted lg:rounded-l-lg">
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

              {/* Video Preview */}
              {product.previewVideoUrl && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-lg"
                    onClick={() => toast.info('Video preview not available in demo')}
                  >
                    <Play className="ml-1 h-7 w-7 text-primary" />
                  </motion.div>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 p-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`relative h-16 w-16 overflow-hidden rounded-md border-2 transition-colors ${
                      selectedImage === i ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <Image src={img} alt={`Preview ${i + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Info */}
          <div className="flex flex-col gap-4 p-5 lg:w-[40%] lg:p-6">
            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              {product.category && (
                <Badge variant="secondary">{product.category.name}</Badge>
              )}
              {product.isFeatured && (
                <Badge className="border-0 bg-amber-500 text-white">
                  <Star className="mr-1 h-3 w-3" />
                  Featured
                </Badge>
              )}
            </div>

            {/* Title */}
            <h2 className="text-xl font-bold leading-tight lg:text-2xl">{product.title}</h2>

            {/* Vendor Info */}
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                  {product.vendor?.fullName
                    ?.split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2) || 'VN'}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{product.vendor?.fullName || 'Vendor'}</p>
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-emerald-500" />
                  <span className="text-xs text-emerald-600">Verified Vendor</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            {/* Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <Separator />

            {/* Stats */}
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-medium">{avgRating.toFixed(1)}</span>
                <span className="text-muted-foreground">({reviewsList.length} reviews)</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Download className="h-4 w-4" />
                <span>{product.salesCount} sales</span>
              </div>
            </div>

            <Separator />

            {/* Pricing Table */}
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs">Tier</TableHead>
                    <TableHead className="text-right text-xs">Price</TableHead>
                    <TableHead className="text-right text-xs w-24">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(['basic', 'standard', 'premium'] as TierSelection[]).map((tier) => {
                    const config = tierConfig[tier];
                    const price = getPrice(tier);
                    return (
                      <TableRow
                        key={tier}
                        className={config.highlight ? 'bg-primary/5' : ''}
                      >
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <config.icon className={`h-4 w-4 ${config.highlight ? 'text-primary' : 'text-muted-foreground'}`} />
                            <div>
                              <p className="text-sm font-medium">{config.label}</p>
                              <p className="hidden text-[10px] text-muted-foreground sm:block">
                                {config.features[0]}
                              </p>
                            </div>
                            {config.highlight && (
                              <Badge variant="secondary" className="bg-primary/10 text-[10px] text-primary">
                                Popular
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          ${price.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant={config.highlight ? 'default' : 'outline'}
                            className="h-7 text-xs"
                            onClick={() => handleBuy(tier)}
                          >
                            <ShoppingCart className="mr-1 h-3 w-3" />
                            Buy
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Tier Features Detail */}
            <div className="grid gap-2">
              {(['basic', 'standard', 'premium'] as TierSelection[]).map((tier) => {
                const config = tierConfig[tier];
                return (
                  <div
                    key={tier}
                    className={`rounded-md p-2.5 text-xs ${config.highlight ? 'border border-primary/20 bg-primary/5' : 'bg-muted/50'}`}
                  >
                    <p className="mb-1 font-medium">{config.label} includes:</p>
                    <ul className="space-y-0.5 text-muted-foreground">
                      {config.features.map((f) => (
                        <li key={f} className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3 text-emerald-500" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <Separator />

            {/* Reviews */}
            {reviewsLoading ? (
              <div className="flex items-center justify-center py-4">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            ) : reviewsList.length > 0 ? (
              <div>
                <h4 className="mb-3 text-sm font-semibold">Recent Reviews</h4>
                <div className="space-y-3">
                  {reviewsList.slice(0, 3).map((review) => (
                    <div key={review.id} className="rounded-lg border p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="bg-muted text-[10px]">
                              {review.buyer?.fullName
                                ?.split(' ')
                                .map((n) => n[0])
                                .join('')
                                .toUpperCase()
                                .slice(0, 2) || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium">{review.buyer?.fullName || 'User'}</span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        {review.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
