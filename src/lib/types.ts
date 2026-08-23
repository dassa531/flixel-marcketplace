export type Role = 'buyer' | 'vendor' | 'admin';
export type VendorStatus = 'none' | 'pending' | 'approved' | 'rejected';
export type ProductStatus = 'draft' | 'pending_approval' | 'active' | 'suspended';
export type PaymentMethod = 'paypal' | 'crypto';
export type PaymentStatus = 'pending' | 'completed' | 'failed';
export type TierSelection = 'basic' | 'standard' | 'premium';
export type AppView = 'marketplace' | 'product-detail' | 'start-selling' | 'seller-onboarding' | 'seller-create-product' | 'vendor-dashboard' | 'admin-panel';
export type VendorTab = 'products' | 'analytics' | 'orders';
export type AdminTab = 'applications' | 'store-approvals' | 'products' | 'payouts' | 'analytics';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  vendorStatus: VendorStatus;
  country: string;
  avatar: string;
  bio: string;
  portfolioUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  _count?: { products: number };
}

export interface Product {
  id: string;
  vendorId: string;
  categoryId: string;
  title: string;
  slug: string;
  description: string;
  priceBasic: number;
  priceStandard: number;
  pricePremium: number;
  previewVideoUrl: string;
  previewImages: string;
  downloadAssetUrl: string;
  status: ProductStatus;
  isFeatured: boolean;
  salesCount: number;
  tags: string;
  createdAt: string;
  updatedAt: string;
  vendor?: Profile;
  category?: Category;
  reviews?: Review[];
  _count?: { reviews: number };
}

export interface Order {
  id: string;
  buyerId: string;
  productId: string;
  vendorId: string;
  selectedTier: TierSelection;
  amount: number;
  platformCommission: number;
  vendorEarnings: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId: string;
  downloadToken: string;
  createdAt: string;
  product?: Product;
  buyer?: Profile;
  vendor?: Profile;
}

export interface Review {
  id: string;
  productId: string;
  buyerId: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyer?: Profile;
}

export interface VendorApplication {
  id: string;
  profileId: string;
  portfolioUrl: string;
  sampleFiles: string;
  description: string;
  status: string;
  adminNote: string;
  createdAt: string;
  reviewedAt: string | null;
  profile?: Profile;
}

export interface CartItem {
  product: Product;
  tier: TierSelection;
}

export interface VendorStats {
  totalRevenue: number;
  totalOrders: number;
  pendingPayout: number;
  commissionDeductions: number;
  monthlyRevenue: { month: string; revenue: number }[];
}

export interface Store {
  id: string;
  profileId: string;
  storeName: string;
  storeSlug: string;
  tagline: string;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  portfolioSamples: string;
  status: string;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  profile?: Profile;
  products?: Product[];
  _count?: { products: number };
}

export interface AdminStats {
  totalGMV: number;
  totalCommission: number;
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  monthlyGMV: { month: string; gmv: number; commission: number }[];
}
