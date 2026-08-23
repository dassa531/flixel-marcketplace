'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import Header from '@/components/filxel/header';
import Hero from '@/components/filxel/hero';
import MarketplaceView from '@/components/filxel/marketplace-view';
import ProductDetailView from '@/components/filxel/product-detail-view';
import BuyerDashboard from '@/components/filxel/buyer-dashboard';
import StoreSetupView from '@/components/filxel/store-setup-view';
import CreateProductWizard from '@/components/filxel/create-product-wizard';
import VendorDashboard from '@/components/filxel/vendor-dashboard';
import AdminPanel from '@/components/filxel/admin-panel';
import CheckoutModal from '@/components/filxel/checkout-modal';
import AuthModal from '@/components/filxel/auth-modal';
import DownloadModal from '@/components/filxel/download-modal';
import Footer from '@/components/filxel/footer';

export default function HomePage() {
  const { view } = useAppStore();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === 'marketplace' && (
            <motion.div
              key="marketplace"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Hero />
              <MarketplaceView />
            </motion.div>
          )}
          {view === 'product-detail' && (
            <motion.div
              key="product-detail"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ProductDetailView />
            </motion.div>
          )}
          {view === 'buyer-dashboard' && (
            <motion.div
              key="buyer-dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <BuyerDashboard />
            </motion.div>
          )}
          {view === 'store-setup' && (
            <motion.div
              key="store-setup"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <StoreSetupView />
            </motion.div>
          )}
          {view === 'seller-create-product' && (
            <motion.div
              key="seller-create-product"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <CreateProductWizard />
            </motion.div>
          )}
          {view === 'seller-dashboard' && (
            <motion.div
              key="seller-dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 py-8"
            >
              <VendorDashboard />
            </motion.div>
          )}
          {view === 'admin-panel' && (
            <motion.div
              key="admin-panel"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 py-8"
            >
              <AdminPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />

      {/* Modals */}
      <CheckoutModal />
      <AuthModal />
      <DownloadModal />
    </div>
  );
}
