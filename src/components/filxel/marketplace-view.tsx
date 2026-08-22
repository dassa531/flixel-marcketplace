'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Search,
  Star,
  Download,
  Video,
  Palette,
  Camera,
  Package,
  Share2,
  BookOpen,
  TrendingUp,
  Filter,
  X,
} from 'lucide-react';
import type { Product, Category } from '@/lib/types';
import Image from 'next/image';

const iconMap: Record<string, React.ElementType> = {
  Video,
  Palette,
  Camera,
  Package,
  Share2,
  BookOpen,
};

function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  const images = useMemo(() => {
    try {
      return JSON.parse(product.previewImages) as string[];
    } catch {
      return [];
    }
  }, [product.previewImages]);

  const avgRating = useMemo(() => {
    if (!product.reviews || product.reviews.length === 0) return 0;
    const sum = product.reviews.reduce((a, r) => a + r.rating, 0);
    return sum / product.reviews.length;
  }, [product.reviews]);

  const lowestPrice = useMemo(() => {
    const prices = [product.priceBasic, product.priceStandard, product.pricePremium].filter(
      (p) => p > 0
    );
    return prices.length > 0 ? Math.min(...prices) : 0;
  }, [product.priceBasic, product.priceStandard, product.pricePremium]);

  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="cursor-pointer"
      onClick={onClick}
    >
      <Card className="group overflow-hidden border-border/60 transition-shadow duration-200 hover:shadow-lg">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {images.length > 0 ? (
            <Image
              src={images[0]}
              alt={product.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
              <Package className="h-12 w-12 text-muted-foreground/40" />
            </div>
          )}
          {product.isFeatured && (
            <Badge className="absolute left-2 top-2 border-0 bg-amber-500 text-white">
              <Star className="mr-1 h-3 w-3" />
              Featured
            </Badge>
          )}
          <Badge
            variant="secondary"
            className="absolute right-2 top-2 border-0 bg-emerald-500/90 text-white"
          >
            <Download className="mr-1 h-3 w-3" />
            Instant
          </Badge>
        </div>
        <CardContent className="p-4">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
            {product.title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {product.vendor?.fullName || 'Unknown Vendor'}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-base font-bold text-primary">
              From ${lowestPrice.toFixed(2)}
            </span>
            <div className="flex items-center gap-1">
              {avgRating > 0 && (
                <>
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-xs text-muted-foreground">
                    {avgRating.toFixed(1)}
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <Download className="h-3 w-3" />
            <span>{product.salesCount} sales</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full" />
      <CardContent className="space-y-3 p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-3 w-12" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function MarketplaceView() {
  const {
    categories,
    setCategories,
    products,
    setProducts,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    setSelectedProduct,
    setView,
  } = useAppStore();

  const handleProductClick = useCallback((product: Product) => {
    setSelectedProduct(product);
    setView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [setSelectedProduct, setView]);

  const [loading, setLoading] = useState(true);
  const [localCategories, setLocalCategories] = useState<Category[]>([]);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setLocalCategories(data);
      setCategories(data);
    } catch {
      // categories stay empty
    }
  }, [setCategories]);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch {
      // products stay empty
    } finally {
      setLoading(false);
    }
  }, [setProducts]);

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [fetchCategories, fetchProducts]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.tags && p.tags.toLowerCase().includes(q))
      );
    }

    if (selectedCategory) {
      result = result.filter((p) => p.categoryId === selectedCategory);
    }

    switch (sortBy) {
      case 'newest':
        result.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case 'price-asc':
        result.sort((a, b) => a.priceBasic - b.priceBasic);
        break;
      case 'price-desc':
        result.sort((a, b) => b.priceBasic - a.priceBasic);
        break;
      case 'popular':
        result.sort((a, b) => b.salesCount - a.salesCount);
        break;
    }

    return result;
  }, [products, searchQuery, selectedCategory, sortBy]);

  const allCategories = categories.length > 0 ? categories : localCategories;

  return (
    <section id="marketplace" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6"
      >
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="marketplace-search"
            type="text"
            placeholder="Search video vaults, templates, presets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12 pl-12 pr-10 text-base"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Category Pills */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mb-6"
      >
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <Button
            variant={selectedCategory === null ? 'default' : 'outline'}
            size="sm"
            className="shrink-0 gap-1.5"
            onClick={() => setSelectedCategory(null)}
          >
            <Filter className="h-3.5 w-3.5" />
            All
          </Button>
          {allCategories.map((cat) => {
            const IconComp = iconMap[cat.icon] || Package;
            return (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? 'default' : 'outline'}
                size="sm"
                className="shrink-0 gap-1.5"
                onClick={() =>
                  setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
                }
              >
                <IconComp className="h-3.5 w-3.5" />
                {cat.name}
              </Button>
            );
          })}
        </div>
      </motion.div>

      {/* Sort & Count */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="mb-6 flex items-center justify-between"
      >
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{filteredProducts.length}</span>{' '}
          {filteredProducts.length === 1 ? 'product' : 'products'} found
        </p>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
          <SelectTrigger className="w-[170px]">
            <TrendingUp className="mr-2 h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popular">Most Popular</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="price-asc">Price: Low-High</SelectItem>
            <SelectItem value="price-desc">Price: High-Low</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="mb-4 rounded-full bg-muted p-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No products found</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Try adjusting your search or filter to find what you&apos;re looking for.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory(null);
            }}
          >
            Clear Filters
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() => handleProductClick(product)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
