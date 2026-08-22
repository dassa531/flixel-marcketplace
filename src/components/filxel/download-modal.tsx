'use client';

import { useAppStore } from '@/store/use-app-store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, CheckCircle, Copy, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

export default function DownloadModal() {
  const { isDownloadModalOpen, downloadToken, setDownloadModal } = useAppStore();
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(3600);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://filxel.com/download/${downloadToken}`);
    setCopied(true);
    toast.success('Download link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <Dialog open={isDownloadModalOpen} onOpenChange={(open) => setDownloadModal(open)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Your Download is Ready!
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg p-4 text-center">
            <Download className="h-12 w-12 text-green-500 mx-auto mb-2" />
            <p className="font-semibold text-green-800 dark:text-green-200">
              Digital Asset Ready for Download
            </p>
            <p className="text-sm text-green-600 dark:text-green-400 mt-1">
              Click below to start your instant download
            </p>
          </div>

          <Button
            className="w-full bg-green-600 hover:bg-green-700 text-white"
            size="lg"
            onClick={() => {
              toast.success('Download started! Check your downloads folder.');
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Download Now (ZIP)
          </Button>

          <div className="border rounded-lg p-3 bg-muted/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">
                Download Link
              </span>
              <div className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                <Clock className="h-3 w-3" />
                Expires in 1 hour
              </div>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-xs bg-background border rounded px-2 py-1 truncate font-mono">
                filxel.com/dl/{downloadToken || 'abc123xyz'}
              </code>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={handleCopyLink}
              >
                {copied ? <CheckCircle className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </Button>
            </div>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            This link is valid for 1 hour and can be used once.
            A confirmation email has been sent to your registered address.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
