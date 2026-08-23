import { create } from 'zustand';
import type {
  AppView, Profile, Category, Product, CartItem,
  SellerTab, AdminTab, Order, Review, VendorStats, AdminStats, FilxelNotification
} from '@/lib/types';

interface AppState {
  view: AppView;
  setView: (v: AppView) => void;
  currentUser: Profile | null;
  isAuthOpen: boolean;
  authMode: 'login' | 'register';
  setAuthOpen: (open: boolean) => void;
  setAuthMode: (mode: 'login' | 'register') => void;
  login: (profile: Profile) => void;
  logout: () => void;
  categories: Category[];
  setCategories: (c: Category[]) => void;
  products: Product[];
  setProducts: (p: Product[]) => void;
  orders: Order[];
  setOrders: (o: Order[]) => void;
  reviews: Review[];
  setReviews: (r: Review[]) => void;
  notifications: FilxelNotification[];
  setNotifications: (n: FilxelNotification[]) => void;
  unreadCount: number;
  setUnreadCount: (c: number) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (c: string | null) => void;
  sortBy: 'newest' | 'price-asc' | 'price-desc' | 'popular';
  setSortBy: (s: 'newest' | 'price-asc' | 'price-desc' | 'popular') => void;
  selectedProduct: Product | null;
  setSelectedProduct: (p: Product | null) => void;
  cart: CartItem[];
  addToCart: (product: Product, tier: 'basic' | 'standard' | 'premium') => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  sellerTab: SellerTab;
  setSellerTab: (t: SellerTab) => void;
  vendorStats: VendorStats | null;
  setVendorStats: (s: VendorStats | null) => void;
  adminTab: AdminTab;
  setAdminTab: (t: AdminTab) => void;
  adminStats: AdminStats | null;
  setAdminStats: (s: AdminStats | null) => void;
  isDownloadModalOpen: boolean;
  downloadToken: string;
  setDownloadModal: (open: boolean, token?: string) => void;
  isNotificationOpen: boolean;
  setNotificationOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  view: 'marketplace',
  setView: (v) => set({ view: v }),
  currentUser: null,
  isAuthOpen: false,
  authMode: 'login',
  setAuthOpen: (open) => set({ isAuthOpen: open }),
  setAuthMode: (mode) => set({ authMode: mode }),
  login: (profile) => set({ currentUser: profile, isAuthOpen: false }),
  logout: () => set({ currentUser: null, view: 'marketplace' }),
  categories: [],
  setCategories: (c) => set({ categories: c }),
  products: [],
  setProducts: (p) => set({ products: p }),
  orders: [],
  setOrders: (o) => set({ orders: o }),
  reviews: [],
  setReviews: (r) => set({ reviews: r }),
  notifications: [],
  setNotifications: (n) => set({ notifications: n }),
  unreadCount: 0,
  setUnreadCount: (c) => set({ unreadCount: c }),
  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),
  selectedCategory: null,
  setSelectedCategory: (c) => set({ selectedCategory: c }),
  sortBy: 'popular',
  setSortBy: (s) => set({ sortBy: s }),
  selectedProduct: null,
  setSelectedProduct: (p) => set({ selectedProduct: p }),
  cart: [],
  addToCart: (product, tier) => set((state) => {
    const exists = state.cart.find(i => i.product.id === product.id);
    if (exists) return state;
    return { cart: [...state.cart, { product, tier }] };
  }),
  removeFromCart: (productId) => set((state) => ({
    cart: state.cart.filter(i => i.product.id !== productId)
  })),
  clearCart: () => set({ cart: [] }),
  isCheckoutOpen: false,
  setCheckoutOpen: (open) => set({ isCheckoutOpen: open }),
  sellerTab: 'products',
  setSellerTab: (t) => set({ sellerTab: t }),
  vendorStats: null,
  setVendorStats: (s) => set({ vendorStats: s }),
  adminTab: 'review-queue',
  setAdminTab: (t) => set({ adminTab: t }),
  adminStats: null,
  setAdminStats: (s) => set({ adminStats: s }),
  isDownloadModalOpen: false,
  downloadToken: '',
  setDownloadModal: (open, token = '') => set({ isDownloadModalOpen: open, downloadToken: token }),
  isNotificationOpen: false,
  setNotificationOpen: (open) => set({ isNotificationOpen: open }),
}));
