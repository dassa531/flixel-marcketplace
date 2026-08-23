'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DollarSign,
  Globe2,
  Zap,
  Shield,
  CheckCircle,
  ArrowRight,
  Calculator,
  Upload,
  Banknote,
  Star,
  Loader2,
  Send,
  TrendingUp,
  Users,
  Package,
  Clock,
  AlertCircle,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const FEATURES = [
  {
    icon: Zap,
    title: '0% Listing Fees',
    desc: 'List unlimited products with zero upfront costs. We only earn when you earn.',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: Globe2,
    title: 'Global Buyer Base',
    desc: 'Access buyers across the US, EU, and 120+ countries. Real demand, real revenue.',
    gradient: 'from-filxel-accent to-filxel-accent/60',
  },
  {
    icon: Banknote,
    title: 'Instant & Flexible Payouts',
    desc: 'Get paid via Payoneer, Wise, Crypto (USDT/BTC), or direct bank transfer.',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    icon: Shield,
    title: 'Full PLR/MRR Support',
    desc: 'Sell PLR & MRR licensed products with zero account ban risk. Fully supported.',
    gradient: 'from-violet-500 to-purple-500',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Apply & Get Verified',
    desc: 'Submit your portfolio and sample work. Our team reviews within 24-48 hours.',
    icon: Send,
  },
  {
    num: '02',
    title: 'Upload Your Assets',
    desc: 'Drag-and-drop your digital products with 3-tier pricing. Go live instantly.',
    icon: Upload,
  },
  {
    num: '03',
    title: 'Receive Payouts',
    desc: 'Every sale triggers instant delivery to buyers and fast payouts to you.',
    icon: Banknote,
  },
];

const NICHE_OPTIONS = [
  'Video Vaults / Stock Footage',
  'Canva Templates',
  'Photo Presets / LUTs',
  'Creator Bundles',
  'Social Media Kits',
  'Ebooks & Course Materials',
  'Notion / Productivity Templates',
  'Audio / Music Assets',
  'Other',
];

const COUNTRY_OPTIONS = [
  'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany',
  'France', 'Netherlands', 'Sweden', 'India', 'Philippines',
  'Nigeria', 'South Africa', 'Brazil', 'Mexico', 'Japan',
  'South Korea', 'Singapore', 'UAE', 'Other',
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function AnimatedSection({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function FeatureCard({ feature, index }: { feature: typeof FEATURES[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const IconComp = feature.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="group relative overflow-hidden rounded-2xl border border-border/60 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl"
    >
      {/* Background glow on hover */}
      <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${feature.gradient} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-15`} />

      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} text-white shadow-lg`}>
        <IconComp className="h-6 w-6" />
      </div>
      <h3 className="mb-2 text-lg font-bold text-foreground">{feature.title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{feature.desc}</p>
    </motion.div>
  );
}

function EarningsCalculator() {
  const [price, setPrice] = useState(35);
  const [sales, setSales] = useState(80);
  const commission = 0.1;
  const grossRevenue = price * sales;
  const platformFee = grossRevenue * commission;
  const netEarnings = grossRevenue - platformFee;

  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
      {/* Sliders */}
      <div className="space-y-8 rounded-2xl border border-border/60 bg-white p-6 shadow-sm">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <Label className="text-sm font-semibold">Average Product Price</Label>
            <span className="rounded-lg bg-primary/10 px-3 py-1 text-sm font-bold text-primary">${price}</span>
          </div>
          <Slider
            value={[price]}
            onValueChange={(v) => setPrice(v[0])}
            min={10}
            max={100}
            step={1}
            className="[&_[role=slider]]:h-5 [&_[role=slider]]:w-5"
          />
          <div className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>$10</span>
            <span>$100</span>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <Label className="text-sm font-semibold">Estimated Monthly Sales</Label>
            <span className="rounded-lg bg-accent/10 px-3 py-1 text-sm font-bold text-accent">{sales}</span>
          </div>
          <Slider
            value={[sales]}
            onValueChange={(v) => setSales(v[0])}
            min={10}
            max={500}
            step={5}
            className="[&_[role=slider]]:h-5 [&_[role=slider]]:w-5"
          />
          <div className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>10</span>
            <span>500</span>
          </div>
        </div>

        <div className="rounded-xl bg-muted/50 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            Platform commission: 10% per sale
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <motion.div
          key={netEarnings}
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
          className="rounded-2xl bg-gradient-to-br from-filxel-dark to-filxel-primary p-8 text-white shadow-xl"
        >
          <p className="text-sm font-medium uppercase tracking-wider text-white/75">
            Your Estimated Monthly Earnings
          </p>
          <p className="mt-2 text-5xl font-extrabold tracking-tight sm:text-6xl">
            ${netEarnings.toLocaleString()}
          </p>
          <p className="mt-2 text-sm text-white/60">
            ${grossRevenue.toLocaleString()} gross &minus; ${platformFee.toLocaleString()} platform fee
          </p>
        </motion.div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-border/60 bg-white p-4 text-center shadow-sm">
            <DollarSign className="mx-auto mb-2 h-5 w-5 text-emerald-500" />
            <p className="text-lg font-bold">${grossRevenue.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Gross Revenue</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-white p-4 text-center shadow-sm">
            <TrendingUp className="mx-auto mb-2 h-5 w-5 text-filxel-accent" />
            <p className="text-lg font-bold">{sales}</p>
            <p className="text-xs text-muted-foreground">Monthly Sales</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-white p-4 text-center shadow-sm">
            <Star className="mx-auto mb-2 h-5 w-5 text-amber-500" />
            <p className="text-lg font-bold">${price}</p>
            <p className="text-xs text-muted-foreground">Avg. Price</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SalesNotification({ name, product, amount, delay }: { name: string; product: string; amount: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="flex items-center gap-3 rounded-xl border border-border/40 bg-white/90 px-4 py-3 shadow-md backdrop-blur-sm"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <CheckCircle className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold">{name}</p>
        <p className="truncate text-[11px] text-muted-foreground">purchased {product}</p>
      </div>
      <span className="shrink-0 text-sm font-bold text-emerald-600">+{amount}</span>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function StartSellingView() {
  const { currentUser, setAuthOpen, setView } = useAppStore();
  const formRef = useRef<HTMLDivElement>(null);
  const calculatorRef = useRef<HTMLDivElement>(null);

  /* Form State */
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [niche, setNiche] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [sampleUrl, setSampleUrl] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  /* Scroll helpers */
  const scrollToForm = useCallback(() => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const scrollToCalculator = useCallback(() => {
    calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  /* Submit handler */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !niche || !portfolioUrl || !description) {
      setError('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const body: Record<string, string> = {
        portfolioUrl,
        description,
        sampleFiles: JSON.stringify([{ url: sampleUrl, niche }]),
      };
      if (currentUser) body.profileId = currentUser.id;

      const res = await fetch('/api/vendor-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Application failed');
      setSubmitted(true);
      toast.success('Application submitted! We\'ll review it within 48 hours.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="overflow-hidden">
      {/* ============================================================ */}
      {/*  HERO SECTION                                                 */}
      {/* ============================================================ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-filxel-dark via-filxel-primary/60 to-filxel-primary">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[120px]" />
          <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-accent/20 blur-[120px]" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDJ2LTJoMzR6bTAgMzB2Mkgydi0yaDM0em0wLTMwdjJIMnYtMmgzNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-40" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-24 lg:px-8">
          {/* Left: Copy */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <Badge className="mb-4 border-0 bg-accent/20 text-accent-foreground">
              <Sparkles className="mr-1.5 h-3 w-3" />
              Open for Creators Worldwide
            </Badge>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Turn Your Digital Assets Into{' '}
              <span className="bg-gradient-to-r from-filxel-accent to-filxel-primary bg-clip-text text-transparent">
                High Passive Income
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">
              Join 2,000+ verified creators earning $5K–$50K/month selling video vaults,
              Canva templates, presets, and bundles on Filxel. Zero listing fees.
              Instant payouts. Global reach.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="gap-2 bg-gradient-to-r from-filxel-primary to-filxel-accent text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30"
                onClick={scrollToForm}
              >
                Apply as a Verified Creator
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-white/20 bg-white/5 text-white backdrop-blur-sm hover:bg-white/10 hover:text-white"
                onClick={scrollToCalculator}
              >
                <Calculator className="h-4 w-4" />
                Calculate Earnings
              </Button>
            </div>

            {/* Trust stats */}
            <div className="mt-10 flex flex-wrap gap-6">
              {[
                { value: '2,000+', label: 'Verified Creators' },
                { value: '$2.4M+', label: 'Paid to Vendors' },
                { value: '120+', label: 'Countries' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-xl font-bold text-white sm:text-2xl">{stat.value}</p>
                  <p className="text-xs text-white/60">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: UI Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative rounded-2xl border border-white/10 bg-white/5 p-4 shadow-2xl backdrop-blur-xl">
              <Image
                src="/start-selling-hero.png"
                alt="Filxel Vendor Dashboard"
                width={600}
                height={343}
                className="rounded-xl"
              />
              {/* Floating sales notifications */}
              <div className="absolute -right-4 top-8 space-y-2">
                <SalesNotification name="Sarah K." product="Cinematic LUT Pack" amount="$39" delay={0.8} />
                <SalesNotification name="Marcus T." product="Video Vault Pro" amount="$59" delay={1.6} />
              </div>
              <div className="absolute -left-4 bottom-16">
                <SalesNotification name="Aiko M." product="Canva Mega Bundle" amount="$49" delay={2.4} />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  FEATURES GRID                                                */}
      {/* ============================================================ */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="mb-12 text-center">
            <Badge variant="secondary" className="mb-3">Why Filxel</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Everything You Need to{' '}
              <span className="gradient-text">Scale Your Sales</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
              We built the infrastructure so you can focus on creating. No hidden fees, no
              gatekeeping, no restrictions on PLR/MRR products.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <FeatureCard key={f.title} feature={f} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  INTERACTIVE EARNINGS CALCULATOR                              */}
      {/* ============================================================ */}
      <section ref={calculatorRef} className="bg-muted/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="mb-12 text-center">
            <Badge variant="secondary" className="mb-3">Earnings Calculator</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              How Much Could You{' '}
              <span className="gradient-text">Earn on Filxel?</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Drag the sliders to estimate your potential monthly income. Only a 10% platform fee — you keep 90%.
            </p>
          </AnimatedSection>

          <AnimatedSection delay={0.15}>
            <EarningsCalculator />
          </AnimatedSection>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  3-STEP PROCESS TIMELINE                                      */}
      {/* ============================================================ */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="mb-14 text-center">
            <Badge variant="secondary" className="mb-3">Simple Process</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Start Earning in{' '}
              <span className="gradient-text">3 Simple Steps</span>
            </h2>
          </AnimatedSection>

          <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Connector line (desktop) */}
            <div className="absolute left-0 right-0 top-16 hidden h-0.5 bg-gradient-to-r from-primary/20 via-primary/40 to-accent/20 md:block" />

            {STEPS.map((step, i) => {
              const IconComp = step.icon;
              return (
                <AnimatedSection key={step.num} delay={i * 0.15} className="relative">
                  <div className="relative rounded-2xl border border-border/60 bg-white p-6 text-center shadow-sm">
                    {/* Step circle */}
                    <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white shadow-lg">
                      <IconComp className="h-6 w-6" />
                      <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-bold text-primary shadow">
                        {step.num}
                      </span>
                    </div>

                    <h3 className="mb-2 text-lg font-bold">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{step.desc}</p>

                    {i < STEPS.length - 1 && (
                      <ChevronRight className="mx-auto mt-4 h-5 w-5 text-muted-foreground/40 md:hidden" />
                    )}
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  VERIFICATION & QA BANNER                                     */}
      {/* ============================================================ */}
      <section className="bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedSection>
            <div className="flex flex-col items-center gap-6 rounded-2xl border border-primary/10 bg-gradient-to-r from-primary/5 via-white to-accent/5 p-8 text-center shadow-sm sm:flex-row sm:text-left lg:p-10">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg">
                <Shield className="h-8 w-8" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold">Creator Verification & Quality Assurance</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Every vendor goes through a strict review process. We verify portfolios, test sample
                  quality, and ensure every product meets our premium standards. This protects buyers,
                  maintains marketplace trust, and elevates your brand as a verified creator.
                </p>
              </div>
              <Badge className="shrink-0 border-0 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
                <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                Trusted Marketplace
              </Badge>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  VENDOR APPLICATION FORM                                      */}
      {/* ============================================================ */}
      <section ref={formRef} className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="mb-12 text-center">
            <Badge variant="secondary" className="mb-3">Join Us</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Apply as a{' '}
              <span className="gradient-text">Verified Creator</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Fill out the form below and our team will review your application within 24-48 hours.
            </p>
          </AnimatedSection>

          <AnimatedSection delay={0.1}>
            <div className="mx-auto max-w-2xl">
              <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-white/70 p-1 shadow-xl backdrop-blur-xl">
                {/* Glass card inner glow */}
                <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-primary/5 blur-3xl" />
                <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-accent/5 blur-3xl" />

                <div className="relative rounded-xl bg-white/80 p-6 sm:p-8">
                  <AnimatePresence mode="wait">
                    {submitted ? (
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center gap-4 py-12 text-center"
                      >
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
                          <CheckCircle className="h-10 w-10 text-emerald-600" />
                        </div>
                        <h3 className="text-2xl font-bold">Application Submitted!</h3>
                        <p className="max-w-sm text-muted-foreground">
                          We&apos;ll review your application within 24-48 hours and email you once approved.
                          Get ready to start earning.
                        </p>
                        <Button variant="outline" className="mt-2 gap-2" onClick={scrollToTop}>
                          Back to Marketplace
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="form"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onSubmit={handleSubmit}
                        className="space-y-5"
                      >
                        {/* Name + Email row */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="ss-fullname">Full Name *</Label>
                            <Input
                              id="ss-fullname"
                              placeholder="John Doe"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="ss-email">Email Address *</Label>
                            <Input
                              id="ss-email"
                              type="email"
                              placeholder="john@example.com"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              required
                            />
                          </div>
                        </div>

                        {/* Country + Niche row */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="ss-country">Country *</Label>
                            <Select value={country} onValueChange={setCountry}>
                              <SelectTrigger id="ss-country">
                                <SelectValue placeholder="Select country" />
                              </SelectTrigger>
                              <SelectContent>
                                {COUNTRY_OPTIONS.map((c) => (
                                  <SelectItem key={c} value={c}>{c}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="ss-niche">Niche / Category *</Label>
                            <Select value={niche} onValueChange={setNiche}>
                              <SelectTrigger id="ss-niche">
                                <SelectValue placeholder="Select niche" />
                              </SelectTrigger>
                              <SelectContent>
                                {NICHE_OPTIONS.map((n) => (
                                  <SelectItem key={n} value={n}>{n}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Portfolio URL */}
                        <div className="space-y-2">
                          <Label htmlFor="ss-portfolio">Portfolio / Social Link *</Label>
                          <Input
                            id="ss-portfolio"
                            type="url"
                            placeholder="https://your-portfolio.com or social media link"
                            value={portfolioUrl}
                            onChange={(e) => setPortfolioUrl(e.target.value)}
                            required
                          />
                        </div>

                        {/* Sample File URL */}
                        <div className="space-y-2">
                          <Label htmlFor="ss-sample">Sample Work URL</Label>
                          <Input
                            id="ss-sample"
                            type="url"
                            placeholder="https://drive.google.com/your-sample-work"
                            value={sampleUrl}
                            onChange={(e) => setSampleUrl(e.target.value)}
                          />
                          <p className="text-xs text-muted-foreground">
                            Link to a Google Drive folder, Dropbox, or any URL showcasing your best work
                          </p>
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                          <Label htmlFor="ss-desc">Tell Us About Your Work *</Label>
                          <Textarea
                            id="ss-desc"
                            placeholder="Describe the digital assets you create, your experience, and what makes your products unique..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            required
                          />
                        </div>

                        {/* Error */}
                        {error && (
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="rounded-lg bg-destructive/10 p-3 text-center text-sm text-destructive"
                          >
                            {error}
                          </motion.p>
                        )}

                        {/* Submit */}
                        <Button
                          type="submit"
                          size="lg"
                          className="w-full gap-2 bg-gradient-to-r from-filxel-primary to-filxel-accent text-white shadow-lg shadow-primary/20 hover:shadow-xl"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Submitting...
                            </>
                          ) : (
                            <>
                              <Send className="h-4 w-4" />
                              Submit Application
                            </>
                          )}
                        </Button>

                        <p className="text-center text-xs text-muted-foreground">
                          By applying, you agree to our vendor guidelines and quality standards.
                        </p>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Bottom spacer */}
      <div className="h-4" />
    </div>
  );
}
