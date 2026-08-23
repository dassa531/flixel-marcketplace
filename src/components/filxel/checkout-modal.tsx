'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CreditCard,
  QrCode,
  CheckCircle,
  XCircle,
  Download,
  Copy,
  Loader2,
  Wallet,
  ArrowLeft,
} from 'lucide-react';
import type { PaymentMethod, TierSelection } from '@/lib/types';
import { toast } from 'sonner';

type CheckoutState = 'form' | 'processing' | 'success' | 'error';

const FAKE_WALLET = 'TXrZ1dAaZ7h8ZkM3LjRcU2VxBvnJfNp9W4';

export default function CheckoutModal() {
  const { isCheckoutOpen, setCheckoutOpen, cart, removeFromCart, setDownloadModal, currentUser } =
    useAppStore();
  const [state, setState] = useState<CheckoutState>('form');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('paypal');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [network, setNetwork] = useState('TRC20');
  const [orderId, setOrderId] = useState('');
  const [downloadToken, setDownloadToken] = useState('');
  const [selectedTier, setSelectedTier] = useState<TierSelection>('standard');

  const cartItem = cart[cart.length - 1];

  const price = useMemo(() => {
    if (!cartItem) return 0;
    switch (cartItem.tier) {
      case 'basic': return cartItem.product.priceBasic;
      case 'standard': return cartItem.product.priceStandard;
      case 'premium': return cartItem.product.pricePremium;
    }
  }, [cartItem]);

  const usdtAmount = useMemo(() => (price * 1).toFixed(2), [price]);

  const handleClose = () => {
    setCheckoutOpen(false);
    setState('form');
    setCardNumber('');
    setExpiry('');
    setCvv('');
  };

  const handleSubmit = async () => {
    setState('processing');
    // Simulate payment delay
    await new Promise((r) => setTimeout(r, 2000));

    try {
      if (!cartItem || !currentUser) throw new Error('Missing data');
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: cartItem.product.id,
          buyerId: currentUser.id,
          vendorId: cartItem.product.vendorId,
          selectedTier: cartItem.tier,
          paymentMethod: payMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order failed');

      setOrderId(data.id);
      removeFromCart(cartItem.product.id);
      setState('success');
      setDownloadToken(data.downloadToken || '');
    } catch (err) {
      setState('error');
      toast.error('Payment failed. Please try again.');
    }
  };

  const handleDownload = () => {
    setDownloadModal(true, downloadToken);
    handleClose();
  };

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(FAKE_WALLET);
    toast.success('Wallet address copied!');
  };

  return (
    <Dialog open={isCheckoutOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-lg">
        <AnimatePresence mode="wait">
          {/* FORM STATE */}
          {state === 'form' && cartItem && (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Checkout
                </DialogTitle>
              </DialogHeader>

              {/* Order Summary */}
              <div className="mt-4 rounded-lg border bg-muted/30 p-4">
                <p className="text-sm font-medium">Order Summary</p>
                <p className="mt-1 text-sm text-muted-foreground">{cartItem.product.title}</p>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="capitalize">{cartItem.tier}</Badge>
                  </div>
                  <span className="text-lg font-bold text-primary">${price.toFixed(2)}</span>
                </div>
              </div>

              <Separator className="my-4" />

              {/* Payment Method Tabs */}
              <Tabs value={payMethod} onValueChange={(v) => setPayMethod(v as PaymentMethod)}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="paypal" className="gap-2">
                    <CreditCard className="h-4 w-4" />
                    PayPal
                  </TabsTrigger>
                  <TabsTrigger value="crypto" className="gap-2">
                    <Wallet className="h-4 w-4" />
                    Crypto
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="paypal" className="mt-4 space-y-4">
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="card-number" className="text-xs">Card Number</Label>
                      <Input
                        id="card-number"
                        placeholder="4242 4242 4242 4242"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="expiry" className="text-xs">Expiry</Label>
                        <Input
                          id="expiry"
                          placeholder="MM/YY"
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="cvv" className="text-xs">CVV</Label>
                        <Input
                          id="cvv"
                          placeholder="123"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <Button className="w-full gap-2" onClick={handleSubmit}>
                    <CreditCard className="h-4 w-4" />
                    Pay with PayPal
                  </Button>
                  <div className="relative">
                    <Separator />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-xs text-muted-foreground">
                      or
                    </span>
                  </div>
                  <Button variant="outline" className="w-full" onClick={handleSubmit}>
                    PayPal Express Checkout
                  </Button>
                </TabsContent>

                <TabsContent value="crypto" className="mt-4 space-y-4">
                  <div>
                    <Label className="text-xs">Network</Label>
                    <Select value={network} onValueChange={setNetwork}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="TRC20">TRC20 (Tron)</SelectItem>
                        <SelectItem value="BEP20">BEP20 (BNB)</SelectItem>
                        <SelectItem value="Solana">Solana</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* QR Placeholder */}
                  <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6">
                    <div className="flex h-32 w-32 items-center justify-center rounded-xl bg-muted">
                      <QrCode className="h-20 w-20 text-muted-foreground/40" />
                    </div>
                    <p className="text-sm font-medium">Scan to Pay</p>
                  </div>

                  {/* Wallet Address */}
                  <div>
                    <Label className="text-xs">Wallet Address</Label>
                    <div className="mt-1 flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2">
                      <code className="flex-1 truncate text-xs">{FAKE_WALLET}</code>
                      <button onClick={handleCopyAddress} className="text-muted-foreground hover:text-foreground">
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                    <span className="text-sm text-muted-foreground">USDT Amount</span>
                    <span className="text-lg font-bold text-primary">{usdtAmount} USDT</span>
                  </div>

                  <Button className="w-full" onClick={handleSubmit}>
                    I&apos;ve Sent Payment
                  </Button>
                </TabsContent>
              </Tabs>
            </motion.div>
          )}

          {/* PROCESSING STATE */}
          {state === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 py-10"
            >
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-lg font-medium">Confirming payment...</p>
              <p className="text-sm text-muted-foreground">Please wait while we verify your transaction</p>
            </motion.div>
          )}

          {/* SUCCESS STATE */}
          {state === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 py-6 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              >
                <CheckCircle className="h-16 w-16 text-emerald-500" />
              </motion.div>
              <h3 className="text-xl font-bold">Payment Successful!</h3>
              <p className="text-sm text-muted-foreground">
                Order ID: <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{orderId}</code>
              </p>
              <Button
                className="mt-2 gap-2"
                onClick={handleDownload}
              >
                <Download className="h-4 w-4" />
                Download Now
              </Button>
            </motion.div>
          )}

          {/* ERROR STATE */}
          {state === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 py-10 text-center"
            >
              <XCircle className="h-16 w-16 text-destructive" />
              <h3 className="text-lg font-bold">Payment Failed</h3>
              <p className="text-sm text-muted-foreground">Something went wrong. Please try again.</p>
              <Button variant="outline" className="gap-2" onClick={() => setState('form')}>
                <ArrowLeft className="h-4 w-4" />
                Try Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
