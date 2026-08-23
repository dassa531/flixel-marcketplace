'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import type { Profile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  ArrowRight,
  Store,
  CreditCard,
  Landmark,
  Wallet,
  Loader2,
  AlertCircle,
  User,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

type PayoutMethod = 'paypal' | 'stripe' | 'bank';

const PAYOUT_OPTIONS: {
  value: PayoutMethod;
  label: string;
  icon: typeof Wallet;
  placeholder: string;
}[] = [
  { value: 'paypal', label: 'PayPal', icon: Wallet, placeholder: 'your-email@paypal.com' },
  { value: 'stripe', label: 'Stripe', icon: CreditCard, placeholder: 'acct_1A2B3C4D5E6F7G8H' },
  { value: 'bank', label: 'Bank Transfer', icon: Landmark, placeholder: 'IBAN: GB29 NWBK 6016 1331 9268 19' },
];

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function StoreSetupView() {
  const { currentUser, login, setView } = useAppStore();

  const [storeName, setStoreName] = useState('');
  const [tagline, setTagline] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod | ''>('');
  const [payoutDetails, setPayoutDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const slug = useMemo(() => generateSlug(storeName), [storeName]);

  const activePayoutOption = useMemo(
    () => PAYOUT_OPTIONS.find((o) => o.value === payoutMethod),
    [payoutMethod]
  );

  const validate = useCallback((): boolean => {
    const next: Record<string, string> = {};
    if (storeName.trim().length < 3) {
      next.storeName = 'Store name must be at least 3 characters';
    }
    if (bio.trim().length < 20) {
      next.bio = 'Bio must be at least 20 characters';
    }
    if (payoutMethod && !payoutDetails.trim()) {
      next.payoutDetails = 'Payout details are required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [storeName, bio, payoutMethod, payoutDetails]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!currentUser) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: currentUser.id,
          storeName: storeName.trim(),
          tagline: tagline.trim(),
          bio: bio.trim(),
          avatarUrl: avatarUrl.trim(),
          bannerUrl: bannerUrl.trim(),
          payoutInfo: payoutMethod
            ? { method: payoutMethod, details: payoutDetails.trim() }
            : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create store');

      toast.success('Your store has been created!');

      // Re-login to pick up the updated role (seller) and store data
      const authRes = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'demo-login', email: currentUser.email }),
      });
      const authData = await authRes.json();
      if (authRes.ok && authData.profile) {
        login(authData.profile as Profile);
      }

      setView('seller-dashboard');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (field: string) =>
    errors[field] ? (
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-1 flex items-center gap-1 text-xs text-destructive"
      >
        <AlertCircle className="h-3 w-3" />
        {errors[field]}
      </motion.p>
    ) : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Back button */}
      <button
        type="button"
        onClick={() => setView('buyer-dashboard')}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-filxel-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>

      {/* Heading */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Set Up Your Store
        </h1>
        <div className="mt-3 h-1 w-16 rounded-full bg-gradient-to-r from-filxel-primary to-filxel-accent" />
        <p className="mt-3 text-sm text-muted-foreground">
          Fill in the details below to create your digital storefront on Filxel.
        </p>
      </div>

      {/* Two-column layout */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-8 lg:grid-cols-5"
      >
        {/* ─── Form (3 cols) ─── */}
        <div className="space-y-6 lg:col-span-3">
          {/* Store Name */}
          <div className="rounded-xl border bg-card p-6">
            <div className="mb-4 h-1 w-12 rounded-full bg-gradient-to-r from-filxel-primary to-filxel-accent" />
            <Label htmlFor="store-name" className="mb-2 block">
              Store Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="store-name"
              placeholder="My Awesome Store"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              aria-invalid={!!errors.storeName}
            />
            {slug && (
              <p className="mt-2 text-xs text-muted-foreground">
                filxel.com/store/<span className="font-medium text-filxel-primary">{slug}</span>
              </p>
            )}
            {fieldError('storeName')}
          </div>

          {/* Tagline */}
          <div className="rounded-xl border bg-card p-6">
            <Label htmlFor="store-tagline" className="mb-2 block">
              Tagline
            </Label>
            <Input
              id="store-tagline"
              placeholder="A short catchy description"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </div>

          {/* Store Bio */}
          <div className="rounded-xl border bg-card p-6">
            <Label htmlFor="store-bio" className="mb-2 block">
              Store Bio <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="store-bio"
              placeholder="Tell buyers about your store, what you create, and what makes you unique"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="min-h-24"
              aria-invalid={!!errors.bio}
            />
            {fieldError('bio')}
          </div>

          {/* Logo URL */}
          <div className="rounded-xl border bg-card p-6">
            <Label htmlFor="store-logo" className="mb-2 block">
              Store Logo URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="store-logo"
              placeholder="https://..."
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
            />
          </div>

          {/* Banner URL */}
          <div className="rounded-xl border bg-card p-6">
            <Label htmlFor="store-banner" className="mb-2 block">
              Store Banner URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="store-banner"
              placeholder="https://..."
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
            />
          </div>

          {/* Payout Method */}
          <div className="rounded-xl border bg-card p-6">
            <div className="mb-4 h-1 w-12 rounded-full bg-gradient-to-r from-filxel-primary to-filxel-accent" />
            <Label className="mb-3 block">Payout Method</Label>
            <div className="grid gap-3 sm:grid-cols-3">
              {PAYOUT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isActive = payoutMethod === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPayoutMethod(isActive ? '' : opt.value)}
                    className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 text-center transition-all ${
                      isActive
                        ? 'border-filxel-primary ring-2 ring-filxel-primary/20 bg-filxel-primary/5'
                        : 'border-border hover:border-filxel-primary/30'
                    }`}
                  >
                    <Icon
                      className={`h-6 w-6 ${
                        isActive ? 'text-filxel-primary' : 'text-muted-foreground'
                      }`}
                    />
                    <span
                      className={`text-sm font-medium ${
                        isActive ? 'text-filxel-primary' : 'text-foreground'
                      }`}
                    >
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Payout Details (shown when method selected) */}
            {payoutMethod && activePayoutOption && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4"
              >
                <Label htmlFor="payout-details" className="mb-2 block">
                  Payout Details <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="payout-details"
                  placeholder={activePayoutOption.placeholder}
                  value={payoutDetails}
                  onChange={(e) => setPayoutDetails(e.target.value)}
                  aria-invalid={!!errors.payoutDetails}
                />
                {fieldError('payoutDetails')}
              </motion.div>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            size="lg"
            className="w-full bg-filxel-primary text-white hover:bg-filxel-primary/90"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Store className="h-4 w-4" />
            )}
            Create Store &amp; Start Selling
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>

        {/* ─── Preview Card (2 cols) ─── */}
        <div className="lg:col-span-2">
          <div className="sticky top-24">
            <p className="mb-3 text-sm font-medium text-muted-foreground">
              Store Preview
            </p>
            <div className="overflow-hidden rounded-xl border bg-card">
              {/* Banner placeholder */}
              <div className="relative h-32 w-full bg-gradient-to-br from-filxel-primary via-filxel-primary/70 to-filxel-accent">
                {bannerUrl ? (
                  <img
                    src={bannerUrl}
                    alt="Banner"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Sparkles className="h-8 w-8 text-white/30" />
                  </div>
                )}
              </div>

              {/* Avatar + info */}
              <div className="relative px-5 pb-5">
                <div className="-mt-8 mb-3 flex h-16 w-16 items-center justify-center rounded-full border-4 border-card bg-gradient-to-br from-filxel-primary to-filxel-accent">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Logo"
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-7 w-7 text-white" />
                  )}
                </div>

                <h3 className="text-lg font-bold text-foreground">
                  {storeName.trim() || 'Your Store Name'}
                </h3>

                {tagline.trim() && (
                  <p className="mt-1 text-sm font-medium text-filxel-primary">
                    {tagline.trim()}
                  </p>
                )}

                {bio.trim() ? (
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {bio.trim()}
                  </p>
                ) : (
                  <p className="mt-3 text-sm italic text-muted-foreground/50">
                    Your store bio will appear here...
                  </p>
                )}

                <div className="mt-4 flex items-center gap-2">
                  <span className="rounded-full bg-filxel-accent/10 px-2.5 py-0.5 text-xs font-medium text-filxel-primary">
                    New Store
                  </span>
                  {payoutMethod && (
                    <span className="rounded-full bg-filxel-primary/10 px-2.5 py-0.5 text-xs font-medium text-filxel-primary">
                      {PAYOUT_OPTIONS.find((o) => o.value === payoutMethod)?.label}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
