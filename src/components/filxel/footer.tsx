'use client';

import { Zap, Heart } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useAppStore } from '@/store/use-app-store';

const footerLinks = {
  marketplace: [
    { label: 'Video Vaults', action: 'video-vaults' },
    { label: 'Canva Templates', action: 'canva-templates' },
    { label: 'Photo Presets', action: 'photo-presets' },
    { label: 'Creator Bundles', action: 'creator-bundles' },
  ],
  vendors: [
    { label: 'Become a Vendor', action: 'sell' },
    { label: 'Seller Dashboard', action: 'seller-dashboard' },
    { label: 'Pricing & Commission', action: '' },
    { label: 'Vendor Guidelines', action: '' },
  ],
  support: [
    { label: 'Help Center', action: '' },
    { label: 'Contact Us', action: '' },
    { label: 'Terms of Service', action: '' },
    { label: 'Privacy Policy', action: '' },
  ],
};

export default function Footer() {
  const { setView, setSelectedCategory, categories, setVendorAppOpen, setAuthOpen, currentUser } = useAppStore();

  const handleLink = (action: string) => {
    if (action === 'sell') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (currentUser && (currentUser.role === 'seller' || currentUser.role === 'admin')) {
        setView('seller-dashboard');
      } else if (currentUser && currentUser.store) {
        setView('seller-dashboard');
      } else if (currentUser) {
        setView('store-setup');
      } else {
        setAuthOpen(true);
      }
      return;
    }
    if (action === 'seller-dashboard') {
      setView('seller-dashboard');
      return;
    }
    if (action) {
      const cat = categories.find((c) => c.slug === action);
      if (cat) {
        setView('marketplace');
        setSelectedCategory(cat.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="mt-auto bg-filxel-dark text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 md:grid-cols-4">
          {/* Brand Column */}
          <div className="col-span-2 sm:col-span-1">
            <div className="mb-4 flex items-center gap-2">
              <Zap className="h-6 w-6 text-accent" />
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-xl font-bold text-transparent">
                Filxel
              </span>
            </div>
            <p className="text-sm leading-relaxed text-white/60">
              The premier marketplace for exclusive digital assets. Instant delivery,
              verified vendors, premium quality.
            </p>
          </div>

          {/* Marketplace */}
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/75">
              Marketplace
            </h4>
            <ul className="space-y-2">
              {footerLinks.marketplace.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => handleLink(link.action)}
                    className="text-sm text-white/60 transition-colors hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Vendors */}
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/75">
              For Vendors
            </h4>
            <ul className="space-y-2">
              {footerLinks.vendors.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => handleLink(link.action)}
                    className="text-sm text-white/60 transition-colors hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/75">
              Support
            </h4>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <span className="cursor-default text-sm text-white/60">
                    {link.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-white/10" />

        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <p className="text-xs text-white/40">© 2024 Filxel. All rights reserved.</p>
          <p className="flex items-center justify-end gap-1 text-xs text-white/40">
            Built with <Heart className="inline h-3 w-3 fill-filxel-accent text-filxel-accent" /> for digital creators
          </p>
        </div>
      </div>
    </footer>
  );
}
