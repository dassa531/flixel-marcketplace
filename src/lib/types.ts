export type Role = 'user' | 'seller' | 'admin';
export type ProductStatus = 'draft' | 'pending_approval' | 'published' | 'rejected';
export type PaymentMethod = 'paypal' | 'crypto';
export type PaymentStatus = 'pending' | 'completed' | 'failed';
export type TierSelection = 'basic' | 'standard' | 'premium';
export type AppView = 'marketplace' | 'product-detail' | 'buyer-dashboard' | 'store-setup' | 'seller-create-product' | 'seller-dashboard' | 'admin-panel';
export type SellerTab = 'products' | 'analytics' | 'orders' | 'notifications';
export type AdminTab = 'review-queue' | 'all-products' | 'analytics' | 'users';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  country: string;
  avatar: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
  store?: Store;
  _count?: { notifications: number };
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
  storeId: string;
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
  adminFeedback: string;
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

export interface CartItem {
  product: Product;
  tier: TierSelection;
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
  payoutInfo: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  profile?: Profile;
  products?: Product[];
  _count?: { products: number };
}

export interface FilxelNotification {
  id: string;
  profileId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  metadata: string;
  createdAt: string;
}

export interface VendorStats {
  totalRevenue: number;
  totalOrders: number;
  pendingPayout: number;
  commissionDeductions: number;
  monthlyRevenue: { month: string; revenue: number }[];
}

export interface AdminStats {
  totalGMV: number;
  totalCommission: number;
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  monthlyGMV: { month: string; gmv: number; commission: number }[];
}
