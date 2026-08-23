'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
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
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, CheckCircle, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function VendorApplicationModal() {
  const { isVendorAppOpen, setVendorAppOpen, currentUser } = useAppStore();
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [description, setDescription] = useState('');
  const [sampleFiles, setSampleFiles] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setPortfolioUrl('');
    setDescription('');
    setSampleFiles('');
    setLoading(false);
    setSubmitted(false);
    setError('');
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      setVendorAppOpen(false);
      resetForm();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolioUrl || !description) {
      setError('Please fill in the required fields.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/vendor-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ portfolioUrl, description, sampleFiles }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Application failed');
      setSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isVendorAppOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="gradient-text">Become a Filxel Vendor</DialogTitle>
        </DialogHeader>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-4 py-8 text-center"
          >
            <CheckCircle className="h-14 w-14 text-emerald-500" />
            <h3 className="text-lg font-bold">Application Submitted!</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              We&apos;ll review your application within 48 hours. You&apos;ll receive an email
              notification once approved.
            </p>
            <Button variant="outline" onClick={() => handleClose(false)}>
              Close
            </Button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Info Box */}
            <div className="mb-4 flex gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div className="text-sm">
                <p className="font-medium">Requirements</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                  <li>Minimum 5 digital products</li>
                  <li>Verified portfolio</li>
                  <li>Quality samples</li>
                </ul>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="portfolio-url">Portfolio URL *</Label>
                <div className="relative mt-1">
                  <Input
                    id="portfolio-url"
                    type="url"
                    placeholder="https://your-portfolio.com"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    required
                  />
                  <ExternalLink className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Tell us about your digital assets and experience..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <div>
                <Label htmlFor="samples">Sample Files</Label>
                <Input
                  id="samples"
                  placeholder="Links to sample work (comma separated)"
                  value={sampleFiles}
                  onChange={(e) => setSampleFiles(e.target.value)}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Provide URLs to showcase your best work
                </p>
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-md bg-destructive/10 p-2 text-center text-sm text-destructive"
                >
                  {error}
                </motion.p>
              )}

              <Button type="submit" className="w-full gap-2" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Application
              </Button>
            </form>
          </motion.div>
        )}
      </DialogContent>
    </Dialog>
  );
}
