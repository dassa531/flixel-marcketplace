'use client';

import { motion } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Button } from '@/components/ui/button';
import { ArrowRight, Package, Users, Download, Zap, ShieldCheck } from 'lucide-react';
import Image from 'next/image';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const stats = [
  { icon: Package, value: '10,000+', label: 'Products' },
  { icon: ShieldCheck, value: '500+', label: 'Verified Vendors' },
  { icon: Users, value: '50,000+', label: 'Happy Buyers' },
  { icon: Zap, value: '100%', label: 'Instant Delivery' },
];

export default function Hero() {
  const { setView, currentUser, setAuthOpen } = useAppStore();
  const imgSrc = '/hero-banner.png';

  const handleStartSelling = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!currentUser) {
      setAuthOpen(true);
      return;
    }
    if (currentUser.role === 'seller' || currentUser.role === 'admin') {
      setView('seller-dashboard');
    } else if (currentUser.store) {
      setView('seller-dashboard');
    } else {
      setView('store-setup');
    }
  };

  return (
    <section className="relative overflow-hidden">
      <div className="hero-gradient absolute inset-0" />
      {imgSrc && (
        <Image
          src={imgSrc}
          alt="Filxel Hero"
          fill
          className="object-cover opacity-10"
          priority
        />
      )}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28 lg:py-36"
      >
        <motion.div variants={item} className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/80">
          <Zap className="h-4 w-4 text-accent" />
          <span>Trusted by 50,000+ creators worldwide</span>
        </motion.div>

        <motion.h1
          variants={item}
          className="max-w-4xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl"
        >
          The Premier Marketplace for{' '}
          <span className="bg-gradient-to-r from-filxel-accent to-filxel-accent-light bg-clip-text text-transparent">
            Exclusive Digital Assets
          </span>
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-6 max-w-2xl text-base text-filxel-accent/60 sm:text-lg"
        >
          Video Vaults • Creator Bundles • Digital Templates • Instant Download
        </motion.p>

        <motion.div variants={item} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            className="gap-2 bg-white px-8 text-lg font-semibold text-primary hover:bg-white/90"
            onClick={() => {
              const el = document.getElementById('marketplace-search');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Explore Products
            <ArrowRight className="h-5 w-5" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="gap-2 border-white/30 bg-transparent px-8 text-lg font-semibold text-white hover:bg-white/10"
            onClick={handleStartSelling}
          >
            Start Selling
            <ArrowRight className="h-5 w-5" />
          </Button>
        </motion.div>

        <motion.div
          variants={item}
          className="mt-16 grid w-full max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="glass flex flex-col items-center gap-2 rounded-xl px-4 py-5">
              <stat.icon className="h-6 w-6 text-accent" />
              <span className="text-xl font-bold text-white sm:text-2xl">{stat.value}</span>
              <span className="text-xs text-white/60">{stat.label}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
};
