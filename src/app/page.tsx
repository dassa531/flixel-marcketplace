'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import Header from '@/components/filxel/header';
import Hero from '@/components/filxel/hero';
import MarketplaceView from '@/components/filxel/marketplace-view';
import ProductDetailView from '@/components/filxel/product-detail-view';
import StartSellingView from '@/components/filxel/start-selling-view';
import CheckoutModal from '@/components/filxel/checkout-modal';
import AuthModal from '@/components/filxel/auth-modal';
import VendorApplicationModal from '@/components/filxel/vendor-application-modal';
import VendorDashboard from '@/components/filxel/vendor-dashboard';
import AdminPanel from '@/components/filxel/admin-panel';
import Footer from '@/components/filxel/footer';
import DownloadModal from '@/components/filxel/download-modal';
import CreateProductWizard from '@/components/filxel/create-product-wizard';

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
          {view === 'start-selling' && (
            <motion.div
              key="start-selling"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <StartSellingView />
            </motion.div>
          )}
          {view === 'vendor-dashboard' && (
            <motion.div
              key="vendor"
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
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 py-8"
            >
              <AdminPanel />
            </motion.div>
          )}
          {(view === 'seller-create-product' || view === 'seller-onboarding') && (
            <motion.div
              key="create-product"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <CreateProductWizard />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />

      {/* Modals */}
      <CheckoutModal />
      <AuthModal />
      <VendorApplicationModal />
      <DownloadModal />
    </div>
  );
}
