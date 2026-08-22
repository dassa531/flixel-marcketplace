'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import type { Category } from '@/lib/types';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  FileText,
  Package,
  User,
  Briefcase,
  RefreshCw,
  Repeat,
  AlertCircle,
  Upload,
  Play,
  Link,
  ExternalLink,
  Bold,
  Italic,
  List,
  ListOrdered,
  Trash2,
  Plus,
  Sparkles,
  Tag,
  ImageIcon,
  Eye,
  Send,
  ChevronDown,
  DollarSign,
  GripVertical,
  Minus,
  Star,
  Layers,
  ShieldCheck,
} from 'lucide-react';

// --- Constants ---

const NICHE_TAGS = [
  'Luxury', 'Wealth', 'Aesthetic', 'Gym', 'Travel', 'Food',
  'Fashion', 'Tech', 'Business', 'Education', 'Real Estate',
  'Motivation', 'Minimalist', 'Cinematic', 'Cozy',
];

const FILE_FORMATS = [
  'MP4', 'MOV', 'Canva Link', 'ZIP', 'PDF', 'PNG',
  'JPG', 'PSD', 'AI', 'LUT', 'AEP', 'Other',
];

interface TierFeatureRow {
  label: string;
  values: [string, string, string];
  isIncluded: [boolean, boolean, boolean];
  isPreset: boolean;
}

const DEFAULT_TIER_NAMES: [string, string, string] = ['Starter Pack', 'Pro Bundle', 'Ultimate Vault'];

const PRESET_FEATURES: TierFeatureRow[] = [
  { label: 'Asset Count / Quantity', values: ['', '', ''], isIncluded: [true, true, true], isPreset: true },
  { label: 'Resolution / Quality', values: ['', '', ''], isIncluded: [true, true, true], isPreset: true },
  { label: 'License Type', values: ['', '', ''], isIncluded: [true, true, true], isPreset: true },
  { label: 'Instant Download', values: ['Yes', 'Yes', 'Yes'], isIncluded: [true, true, true], isPreset: true },
];

const STEP_LABELS = ['Item Type & Category', 'Listing Metadata & SEO', 'Packages & Pricing', 'Media & Delivery'];

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -300 : 300, opacity: 0 }),
};

// --- Component ---

export default function CreateProductWizard() {
  const { currentUser, setView } = useAppStore();

  // Step state
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showReview, setShowReview] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Categories
  const [categories, setCategories] = useState<Category[]>([]);

  // Step 1
  const [listingType, setListingType] = useState<'single' | 'bundle' | ''>('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [licenseType, setLicenseType] = useState('');

  // Step 2
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [fileFormats, setFileFormats] = useState<string[]>([]);

  // Step 3
  const [packageMode, setPackageMode] = useState<'flat' | 'tiered'>('flat');
  const [flatPrice, setFlatPrice] = useState('');
  const [tierNames, setTierNames] = useState<[string, string, string]>([...DEFAULT_TIER_NAMES]);
  const [tierPrices, setTierPrices] = useState<[string, string, string]>(['', '', '']);
  const [tierFeatures, setTierFeatures] = useState<TierFeatureRow[]>(PRESET_FEATURES.map(f => ({ ...f, values: [...f.values] as [string, string, string], isIncluded: [...f.isIncluded] as [boolean, boolean, boolean] })));

  // Step 4
  const [galleryInput, setGalleryInput] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [deliveryType, setDeliveryType] = useState<'direct' | 'external'>('');
  const [deliverableUrl, setDeliverableUrl] = useState('');

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch categories on mount
  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch(() => {});
  }, []);

  // Clear error on field change
  const clearError = useCallback((field: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  // --- Validation ---
  const validateStep = useCallback(
    (step: number): boolean => {
      const newErrors: Record<string, string> = {};

      if (step === 0) {
        if (!listingType) newErrors.listingType = 'Please select a listing type';
        if (!selectedCategory) newErrors.category = 'Please select a category';
        if (!licenseType) newErrors.licenseType = 'Please select a license type';
      } else if (step === 1) {
        if (!formTitle || formTitle.length < 10) newErrors.title = 'Title must be at least 10 characters';
        if (!formDescription || formDescription.length < 30) newErrors.description = 'Description must be at least 30 characters';
      } else if (step === 2) {
        if (packageMode === 'flat') {
          const p = parseFloat(flatPrice);
          if (!flatPrice || isNaN(p) || p <= 0) newErrors.flatPrice = 'Price must be greater than 0';
        } else {
          const bp = parseFloat(tierPrices[0]);
          const sp = parseFloat(tierPrices[1]);
          const pp = parseFloat(tierPrices[2]);
          if (!tierPrices[0] || isNaN(bp) || bp <= 0) newErrors.tierBasic = 'Basic price must be greater than 0';
          if (!tierPrices[1] || isNaN(sp) || sp <= 0) newErrors.tierStandard = 'Standard price must be greater than 0';
          if (!tierPrices[2] || isNaN(pp) || pp <= 0) newErrors.tierPremium = 'Premium price must be greater than 0';
          if (!isNaN(bp) && !isNaN(sp) && bp > 0 && sp > 0 && sp <= bp) newErrors.tierStandard = 'Standard price must be greater than Basic price';
          if (!isNaN(sp) && !isNaN(pp) && sp > 0 && pp > 0 && pp <= sp) newErrors.tierPremium = 'Premium price must be greater than Standard price';
        }
      } else if (step === 3) {
        if (galleryImages.length === 0 && !deliverableUrl) newErrors.media = 'At least one gallery image URL or a deliverable URL is required';
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    },
    [listingType, selectedCategory, licenseType, formTitle, formDescription, packageMode, flatPrice, tierPrices, galleryImages, deliverableUrl]
  );

  // --- Navigation ---
  const goNext = useCallback(() => {
    if (!validateStep(currentStep)) return;
    if (currentStep === 3) {
      setShowReview(true);
      return;
    }
    setDirection(1);
    setCurrentStep((s) => s + 1);
  }, [currentStep, validateStep]);

  const goBack = useCallback(() => {
    if (showReview) {
      setShowReview(false);
      return;
    }
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep((s) => s - 1);
    }
  }, [currentStep, showReview]);

  const progressValue = useMemo(() => {
    if (showReview) return 100;
    return ((currentStep + 1) / 4) * 100;
  }, [currentStep, showReview]);

  // --- Tag handling ---
  const addTag = useCallback(
    (tag: string) => {
      const trimmed = tag.trim();
      if (trimmed && !selectedTags.includes(trimmed)) {
        setSelectedTags((prev) => [...prev, trimmed]);
        clearError('tags');
      }
    },
    [selectedTags, clearError]
  );

  const removeTag = useCallback((tag: string) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const handleTagKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addTag(customTagInput);
        setCustomTagInput('');
      }
    },
    [addTag, customTagInput]
  );

  // --- Format toggle ---
  const toggleFormat = useCallback((format: string) => {
    setFileFormats((prev) =>
      prev.includes(format) ? prev.filter((f) => f !== format) : [...prev, format]
    );
  }, []);

  // --- Rich text toolbar ---
  const insertFormatting = useCallback(
    (prefix: string, suffix: string = '') => {
      const textarea = document.getElementById('wizard-description') as HTMLTextAreaElement;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = formDescription.substring(start, end);
      const newText =
        formDescription.substring(0, start) + prefix + selectedText + suffix + formDescription.substring(end);
      setFormDescription(newText);
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
      }, 0);
    },
    [formDescription]
  );

  // --- Gallery handling ---
  const parseGalleryUrls = useCallback(() => {
    const urls = galleryInput
      .split('\n')
      .map((u) => u.trim())
      .filter((u) => u.length > 0 && (u.startsWith('http://') || u.startsWith('https://')));
    const combined = [...galleryImages, ...urls].slice(0, 5);
    setGalleryImages(combined);
    setGalleryInput('');
  }, [galleryInput, galleryImages]);

  const removeGalleryImage = useCallback((index: number) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // --- Tier feature handling ---
  const addFeatureRow = useCallback(() => {
    setTierFeatures((prev) => [
      ...prev,
      { label: '', values: ['', '', ''], isIncluded: [true, true, true], isPreset: false },
    ]);
  }, []);

  const removeFeatureRow = useCallback((index: number) => {
    setTierFeatures((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const updateFeatureLabel = useCallback((index: number, label: string) => {
    setTierFeatures((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], label };
      return copy;
    });
  }, []);

  const updateFeatureValue = useCallback((rowIndex: number, colIndex: number, value: string) => {
    setTierFeatures((prev) => {
      const copy = [...prev];
      const row = { ...copy[rowIndex] };
      const values = [...row.values] as [string, string, string];
      values[colIndex] = value;
      copy[rowIndex] = { ...row, values };
      return copy;
    });
  }, []);

  const toggleFeatureIncluded = useCallback((rowIndex: number, colIndex: number) => {
    setTierFeatures((prev) => {
      const copy = [...prev];
      const row = { ...copy[rowIndex] };
      const isIncluded = [...row.isIncluded] as [boolean, boolean, boolean];
      isIncluded[colIndex] = !isIncluded[colIndex];
      copy[rowIndex] = { ...row, isIncluded };
      return copy;
    });
  }, []);

  const updateTierName = useCallback((index: number, name: string) => {
    setTierNames((prev) => {
      const copy = [...prev] as [string, string, string];
      copy[index] = name;
      return copy;
    });
  }, []);

  const updateTierPrice = useCallback((index: number, price: string) => {
    setTierPrices((prev) => {
      const copy = [...prev] as [string, string, string];
      copy[index] = price;
      return copy;
    });
  }, []);

  // --- Submission ---
  const handleSubmit = useCallback(async () => {
    if (!currentUser) {
      toast.error('You must be logged in to submit a listing');
      return;
    }

    setIsSubmitting(true);

    const basicPrice = packageMode === 'flat' ? parseFloat(flatPrice) || 0 : parseFloat(tierPrices[0]) || 0;
    const standardPrice = packageMode === 'flat' ? basicPrice : parseFloat(tierPrices[1]) || 0;
    const premiumPrice = packageMode === 'flat' ? basicPrice : parseFloat(tierPrices[2]) || 0;
    const slug = formTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorId: currentUser.id,
          categoryId: selectedCategory,
          title: formTitle,
          slug,
          description: JSON.stringify({
            description: formDescription,
            listingType,
            licenseType,
            fileFormats,
            tierFeatures,
            packageMode,
            tierNames,
            deliveryType,
          }),
          priceBasic: basicPrice,
          priceStandard: standardPrice,
          pricePremium: premiumPrice,
          previewVideoUrl: videoUrl,
          previewImages: JSON.stringify(galleryImages),
          downloadAssetUrl: deliverableUrl,
          tags: JSON.stringify(selectedTags),
        }),
      });

      if (!res.ok) throw new Error('Failed to submit listing');

      toast.success('Listing submitted for review!');
      setView('vendor-dashboard');
    } catch {
      toast.error('Failed to submit listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [currentUser, packageMode, flatPrice, tierPrices, formTitle, selectedCategory, formDescription, listingType, licenseType, fileFormats, tierFeatures, tierNames, deliveryType, videoUrl, galleryImages, deliverableUrl, selectedTags, setView]);

  // --- Render helpers ---

  const ValidationError = ({ field }: { field: string }) => {
    if (!errors[field]) return null;
    return (
      <div className="flex items-center gap-1.5 text-destructive text-sm mt-1.5">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{errors[field]}</span>
      </div>
    );
  };

  // --- Progress Bar ---
  const renderProgressBar = () => (
    <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-foreground">
            Create New Listing
          </h2>
          <span className="text-sm text-muted-foreground">
            Step {showReview ? 4 : currentStep + 1} of 4
          </span>
        </div>
        <div className="relative mb-4">
          <Progress value={progressValue} className="h-2" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-0 w-full">
            {STEP_LABELS.map((label, i) => {
              const isCompleted = i < (showReview ? 4 : currentStep);
              const isActive = i === (showReview ? 3 : currentStep);
              return (
                <div key={label} className="flex items-center flex-1 last:flex-none">
                  <div className="flex items-center gap-2">
                    <div
                      className={
                        'flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition-colors ' +
                        (isCompleted
                          ? 'bg-filxel-primary text-white'
                          : isActive
                            ? 'bg-filxel-primary text-white'
                            : 'bg-muted text-muted-foreground')
                      }
                    >
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    </div>
                    <span
                      className={
                        'hidden sm:inline text-xs font-medium transition-colors ' +
                        (isActive || isCompleted ? 'text-foreground' : 'text-muted-foreground')
                      }
                    >
                      {label}
                    </span>
                  </div>
                  {i < STEP_LABELS.length - 1 && (
                    <div
                      className={
                        'flex-1 h-px mx-2 transition-colors ' +
                        (i < (showReview ? 4 : currentStep) ? 'bg-filxel-primary' : 'bg-border')
                      }
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between mt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={goBack}
            disabled={currentStep === 0 && !showReview}
            className="text-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            {currentStep === 3 && !showReview && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (validateStep(3)) setShowReview(true);
                }}
              >
                <Eye className="h-4 w-4 mr-1" />
                Preview
              </Button>
            )}
            {showReview ? (
              <Button size="sm" onClick={handleSubmit} disabled={isSubmitting} className="bg-filxel-primary hover:bg-filxel-primary/90">
                <Send className="h-4 w-4 mr-1" />
                {isSubmitting ? 'Submitting...' : 'Submit Listing'}
              </Button>
            ) : (
              <Button size="sm" onClick={goNext} className="bg-filxel-primary hover:bg-filxel-primary/90">
                {currentStep === 3 ? 'Review & Submit' : 'Next'}
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // --- Step 1 ---
  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-foreground mb-1">Item Type & Category</h3>
        <p className="text-sm text-muted-foreground">Choose what you are selling and where it fits.</p>
      </div>

      {/* Listing Type */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Listing Type</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card
            className={
              'cursor-pointer transition-all hover:shadow-md ' +
              (listingType === 'single'
                ? 'border-filxel-primary ring-2 ring-filxel-primary/20'
                : 'border-border hover:border-filxel-primary/40')
            }
            onClick={() => { setListingType('single'); clearError('listingType'); }}
          >
            <CardContent className="p-4 flex items-start gap-3">
              <div className={
                'flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ' +
                (listingType === 'single' ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
              }>
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-sm">Single Digital Asset</p>
                <p className="text-xs text-muted-foreground mt-0.5">One specific template, preset, or asset</p>
              </div>
            </CardContent>
          </Card>
          <Card
            className={
              'cursor-pointer transition-all hover:shadow-md ' +
              (listingType === 'bundle'
                ? 'border-filxel-primary ring-2 ring-filxel-primary/20'
                : 'border-border hover:border-filxel-primary/40')
            }
            onClick={() => { setListingType('bundle'); clearError('listingType'); }}
          >
            <CardContent className="p-4 flex items-start gap-3">
              <div className={
                'flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ' +
                (listingType === 'bundle' ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
              }>
                <Package className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-sm">Digital Bundle / Vault</p>
                <p className="text-xs text-muted-foreground mt-0.5">50+ clips, mega kit, or collection</p>
              </div>
            </CardContent>
          </Card>
        </div>
        <ValidationError field="listingType" />
      </div>

      {/* Category Select */}
      <div>
        <Label htmlFor="category" className="text-sm font-medium mb-2 block">Category</Label>
        <Select value={selectedCategory} onValueChange={(v) => { setSelectedCategory(v); clearError('category'); }}>
          <SelectTrigger id="category" className="w-full">
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ValidationError field="category" />
      </div>

      {/* Niche Tags */}
      <div>
        <Label className="text-sm font-medium mb-2 block">
          <Tag className="h-3.5 w-3.5 inline mr-1.5" />
          Niche Tags
        </Label>
        <div className="flex flex-wrap gap-2 mb-3">
          {NICHE_TAGS.map((tag) => {
            const isSelected = selectedTags.includes(tag);
            return (
              <Badge
                key={tag}
                variant={isSelected ? 'default' : 'outline'}
                className={
                  'cursor-pointer transition-colors text-sm px-3 py-1 ' +
                  (isSelected ? 'bg-filxel-accent/10 text-filxel-primary hover:bg-filxel-accent/20 border-filxel-primary/30' : 'hover:bg-muted')
                }
                onClick={() => (isSelected ? removeTag(tag) : addTag(tag))}
              >
                {tag}
                {isSelected && <X className="h-3 w-3 ml-1" />}
              </Badge>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Add custom tag..."
            value={customTagInput}
            onChange={(e) => setCustomTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            className="max-w-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => { addTag(customTagInput); setCustomTagInput(''); }}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        {selectedTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {selectedTags.map((tag) => (
              <Badge key={tag} className="bg-filxel-accent/10 text-filxel-primary border-filxel-primary/30 text-xs">
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1 hover:text-destructive"
                  aria-label={`Remove ${tag}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* License Type */}
      <div>
        <Label className="text-sm font-medium mb-3 block">License Type</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              { key: 'personal', icon: User, label: 'Personal Use Only' },
              { key: 'commercial', icon: Briefcase, label: 'Commercial Use (Standard)' },
              { key: 'plr', icon: RefreshCw, label: 'PLR - Private Label Rights' },
              { key: 'mrr', icon: Repeat, label: 'MRR - Master Resell Rights' },
            ] as const
          ).map(({ key, icon: Icon, label }) => (
            <Card
              key={key}
              className={
                'cursor-pointer transition-all hover:shadow-sm ' +
                (licenseType === key
                  ? 'border-filxel-primary bg-filxel-primary/5'
                  : 'border-border hover:border-filxel-primary/40')
              }
              onClick={() => { setLicenseType(key); clearError('licenseType'); }}
            >
              <CardContent className="p-3 flex items-center gap-3">
                <div className={
                  'flex items-center justify-center w-9 h-9 rounded-lg shrink-0 ' +
                  (licenseType === key ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
                }>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium">{label}</span>
              </CardContent>
            </Card>
          ))}
        </div>
        <ValidationError field="licenseType" />
      </div>
    </div>
  );

  // --- Step 2 ---
  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-foreground mb-1">Listing Metadata & SEO</h3>
        <p className="text-sm text-muted-foreground">Optimize your listing for search and conversions.</p>
      </div>

      {/* Title */}
      <div>
        <Label htmlFor="title" className="text-sm font-medium mb-2 block">Product Title</Label>
        <Input
          id="title"
          placeholder="e.g., Luxury Aesthetic Faceless Video Vault - 4K Quality"
          value={formTitle}
          onChange={(e) => { setFormTitle(e.target.value); clearError('title'); }}
        />
        <div className="flex items-center justify-between mt-1.5">
          <ValidationError field="title" />
          <span className={"text-xs ml-auto " + (formTitle.length >= 10 ? "text-muted-foreground" : "text-muted-foreground/60")}>
            {formTitle.length} chars (min 10)
          </span>
        </div>
      </div>

      {/* Description with toolbar */}
      <div>
        <Label htmlFor="wizard-description" className="text-sm font-medium mb-2 block">Description</Label>
        <div className="border rounded-lg overflow-hidden">
          <div className="flex items-center gap-1 px-3 py-2 bg-muted/50 border-b">
            <button
              type="button"
              onClick={() => insertFormatting('**', '**')}
              className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              title="Bold"
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('*', '*')}
              className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              title="Italic"
            >
              <Italic className="h-4 w-4" />
            </button>
            <div className="w-px h-5 bg-border mx-1" />
            <button
              type="button"
              onClick={() => insertFormatting('- ', '')}
              className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              title="Bullet List"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('1. ', '')}
              className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              title="Numbered List"
            >
              <ListOrdered className="h-4 w-4" />
            </button>
          </div>
          <Textarea
            id="wizard-description"
            placeholder="Describe your product in detail. Include what the buyer gets, how they can use it, and why it's valuable..."
            value={formDescription}
            onChange={(e) => { setFormDescription(e.target.value); clearError('description'); }}
            className="min-h-[180px] border-0 focus-visible:ring-0 resize-y"
          />
        </div>
        <div className="flex items-center justify-between mt-1.5">
          <ValidationError field="description" />
          <span className={"text-xs ml-auto " + (formDescription.length >= 30 ? "text-muted-foreground" : "text-muted-foreground/60")}>
            {formDescription.length} chars (min 30)
          </span>
        </div>
      </div>

      {/* File Formats */}
      <div>
        <Label className="text-sm font-medium mb-3 block">File Formats</Label>
        <div className="flex flex-wrap gap-2">
          {FILE_FORMATS.map((format) => {
            const isChecked = fileFormats.includes(format);
            return (
              <label
                key={format}
                className={
                  'flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer transition-all text-sm ' +
                  (isChecked
                    ? 'border-filxel-primary bg-filxel-primary/5 text-filxel-primary'
                    : 'border-border hover:border-filxel-primary/40 text-muted-foreground')
                }
              >
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => toggleFormat(format)}
                />
                {format}
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );

  // --- Step 3 ---
  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-foreground mb-1">Packages & Pricing</h3>
        <p className="text-sm text-muted-foreground">Set up your pricing structure for buyers.</p>
      </div>

      {/* Package Mode Toggle */}
      <div className="flex items-center gap-3">
        <Label htmlFor="package-mode" className={"text-sm font-medium " + (packageMode === 'flat' ? 'text-foreground' : 'text-muted-foreground')}>
          Single Flat Price
        </Label>
        <Switch
          id="package-mode"
          checked={packageMode === 'tiered'}
          onCheckedChange={(checked) => setPackageMode(checked ? 'tiered' : 'flat')}
        />
        <Label className={"text-sm font-medium " + (packageMode === 'tiered' ? 'text-foreground' : 'text-muted-foreground')}>
          3-Tier Packages
        </Label>
      </div>

      {packageMode === 'flat' ? (
        <div className="max-w-xs">
          <Label htmlFor="flat-price" className="text-sm font-medium mb-2 block">Price</Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="flat-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={flatPrice}
              onChange={(e) => { setFlatPrice(e.target.value); clearError('flatPrice'); }}
              className="pl-9"
            />
          </div>
          <ValidationError field="flatPrice" />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Tier Headers */}
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 items-end">
            <div className="text-xs font-medium text-muted-foreground">Feature</div>
            {tierNames.map((name, i) => (
              <div key={i} className="relative">
                <Input
                  value={name}
                  onChange={(e) => updateTierName(i, e.target.value)}
                  className={
                    'text-sm font-semibold text-center pr-2 ' +
                    (i === 1 ? 'border-filxel-primary/30 bg-filxel-primary/5' : '')
                  }
                />
                {i === 1 && (
                  <Badge className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] px-1.5 py-0 bg-filxel-primary text-white">
                    Recommended
                  </Badge>
                )}
              </div>
            ))}
            <div />
          </div>

          {/* Tier Prices */}
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 items-center">
            <div className="text-xs font-medium text-muted-foreground">Price</div>
            {tierPrices.map((price, i) => (
              <div key={i} className="relative">
                <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => {
                    updateTierPrice(i, e.target.value);
                    clearError(i === 0 ? 'tierBasic' : i === 1 ? 'tierStandard' : 'tierPremium');
                  }}
                  className={
                    'pl-7 text-sm text-center ' +
                    (i === 1 ? 'border-filxel-primary/30 bg-filxel-primary/5' : '')
                  }
                />
                {i === 0 && <ValidationError field="tierBasic" />}
                {i === 1 && <ValidationError field="tierStandard" />}
                {i === 2 && <ValidationError field="tierPremium" />}
              </div>
            ))}
            <div />
          </div>

          {/* Feature Rows */}
          <div className="border rounded-lg overflow-hidden">
            {tierFeatures.map((row, rowIndex) => (
              <div
                key={rowIndex}
                className={
                  'grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 items-center p-2 ' +
                  (rowIndex % 2 === 0 ? 'bg-muted/30' : '') +
                  (rowIndex === 0 ? ' border-b' : '')
                }
              >
                <Input
                  value={row.label}
                  onChange={(e) => updateFeatureLabel(rowIndex, e.target.value)}
                  placeholder="Feature name"
                  className="text-sm h-8"
                  disabled={row.isPreset}
                />
                {row.values.map((val, colIndex) => (
                  <div key={colIndex} className="flex items-center gap-1">
                    {row.isPreset ? (
                      <Input
                        value={val}
                        onChange={(e) => updateFeatureValue(rowIndex, colIndex, e.target.value)}
                        placeholder="-"
                        className={
                          'text-sm h-8 text-center ' +
                          (colIndex === 1 ? 'border-filxel-primary/30 bg-filxel-primary/5' : '')
                        }
                      />
                    ) : (
                      <div className="flex items-center w-full gap-1">
                        <button
                          type="button"
                          onClick={() => toggleFeatureIncluded(rowIndex, colIndex)}
                          className={
                            'flex items-center justify-center w-6 h-6 rounded-full border shrink-0 transition-colors ' +
                            (row.isIncluded[colIndex]
                              ? 'bg-filxel-accent/10 border-filxel-primary/30 text-filxel-primary'
                              : 'border-border text-muted-foreground/40')
                          }
                          title={row.isIncluded[colIndex] ? 'Included' : 'Excluded'}
                        >
                          {row.isIncluded[colIndex] ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Minus className="h-3 w-3" />
                          )}
                        </button>
                        <Input
                          value={val}
                          onChange={(e) => updateFeatureValue(rowIndex, colIndex, e.target.value)}
                          placeholder="-"
                          className={
                            'text-sm h-8 text-center flex-1 ' +
                            (colIndex === 1 ? 'border-filxel-primary/30 bg-filxel-primary/5' : '')
                          }
                        />
                      </div>
                    )}
                  </div>
                ))}
                {!row.isPreset && (
                  <button
                    type="button"
                    onClick={() => removeFeatureRow(rowIndex)}
                    className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    aria-label="Remove feature"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addFeatureRow}
            className="w-full border-dashed"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Feature
          </Button>
        </div>
      )}
    </div>
  );

  // --- Step 4 ---
  const renderStep4 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-foreground mb-1">Media, Demos & File Delivery</h3>
        <p className="text-sm text-muted-foreground">Add visuals and delivery info for your listing.</p>
      </div>

      {/* Thumbnail & Gallery */}
      <div>
        <Label className="text-sm font-medium mb-3 block">
          <ImageIcon className="h-3.5 w-3.5 inline mr-1.5" />
          Thumbnail & Gallery
        </Label>
        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-filxel-primary/40 transition-colors">
          <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground mb-1">Drag & drop images here</p>
          <p className="text-xs text-muted-foreground/60 mb-3">or add image URLs below (one per line, up to 5)</p>
          <Textarea
            placeholder={"https://example.com/image1.jpg\nhttps://example.com/image2.jpg"}
            value={galleryInput}
            onChange={(e) => setGalleryInput(e.target.value)}
            className="min-h-[60px] text-sm"
            rows={2}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={parseGalleryUrls}
            className="mt-2"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Images
          </Button>
        </div>

        {/* Preview Grid */}
        {galleryImages.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-4">
            {galleryImages.map((url, i) => (
              <div key={i} className="relative group aspect-square rounded-lg border overflow-hidden bg-muted">
                {url.match(/\.(png|jpg|jpeg|gif|webp|svg)/i) ? (
                  <img
                    src={url}
                    alt={`Preview ${i + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                <div className={
                  'absolute inset-0 flex items-center justify-center bg-muted ' +
                  (url.match(/\.(png|jpg|jpeg|gif|webp|svg)/i) ? 'hidden' : '')
                }>
                  <ImageIcon className="h-6 w-6 text-muted-foreground" />
                </div>
                <button
                  type="button"
                  onClick={() => removeGalleryImage(i)}
                  className="absolute top-1.5 right-1.5 bg-background/90 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10"
                  aria-label={`Remove image ${i + 1}`}
                >
                  <X className="h-3 w-3 text-muted-foreground" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Video Preview Demo */}
      <div>
        <Label htmlFor="video-url" className="text-sm font-medium mb-2 block">
          <Play className="h-3.5 w-3.5 inline mr-1.5" />
          Video Preview Demo
        </Label>
        <div className="relative">
          <Play className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="video-url"
            placeholder="https://youtube.com/watch?v=... or direct MP4 link"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Deliverable File */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Master Deliverable File</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card
            className={
              'cursor-pointer transition-all hover:shadow-sm ' +
              (deliveryType === 'direct'
                ? 'border-filxel-primary ring-2 ring-filxel-primary/20'
                : 'border-border hover:border-filxel-primary/40')
            }
            onClick={() => { setDeliveryType('direct'); clearError('media'); }}
          >
            <CardContent className="p-4 flex items-start gap-3">
              <div className={
                'flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ' +
                (deliveryType === 'direct' ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
              }>
                <Link className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Direct File URL</p>
                <p className="text-xs text-muted-foreground mt-0.5">ZIP or download link</p>
              </div>
            </CardContent>
          </Card>
          <Card
            className={
              'cursor-pointer transition-all hover:shadow-sm ' +
              (deliveryType === 'external'
                ? 'border-filxel-primary ring-2 ring-filxel-primary/20'
                : 'border-border hover:border-filxel-primary/40')
            }
            onClick={() => { setDeliveryType('external'); clearError('media'); }}
          >
            <CardContent className="p-4 flex items-start gap-3">
              <div className={
                'flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ' +
                (deliveryType === 'external' ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
              }>
                <ExternalLink className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">External Drive Link</p>
                <p className="text-xs text-muted-foreground mt-0.5">Google Drive / Notion link</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {deliveryType && (
          <div className="mt-3">
            <Input
              placeholder={deliveryType === 'direct' ? 'https://example.com/product-vault.zip' : 'https://drive.google.com/drive/folders/...'}
              value={deliverableUrl}
              onChange={(e) => { setDeliverableUrl(e.target.value); clearError('media'); }}
            />
          </div>
        )}
        <ValidationError field="media" />
      </div>
    </div>
  );

  // --- Review Panel ---
  const renderReview = () => {
    const categoryName = categories.find((c) => c.id === selectedCategory)?.name || selectedCategory;
    const licenseLabel =
      { personal: 'Personal Use Only', commercial: 'Commercial Use (Standard)', plr: 'PLR', mrr: 'MRR' } as Record<string, string>;

    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-1">Review Your Listing</h3>
          <p className="text-sm text-muted-foreground">Double-check everything before submitting.</p>
        </div>

        <Card>
          <CardContent className="p-6 space-y-5">
            {/* Category & Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Category</p>
                <p className="text-sm font-medium text-foreground">{categoryName}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Listing Type</p>
                <p className="text-sm font-medium text-foreground">
                  {listingType === 'single' ? 'Single Digital Asset' : 'Digital Bundle / Vault'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">License</p>
                <p className="text-sm font-medium text-foreground">{licenseLabel[licenseType] || licenseType}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Tags</p>
                <div className="flex flex-wrap gap-1">
                  {selectedTags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {selectedTags.length === 0 && <span className="text-xs text-muted-foreground">None</span>}
                </div>
              </div>
            </div>

            <div className="border-t" />

            {/* Title & Description */}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Title</p>
              <p className="text-sm font-semibold text-foreground">{formTitle}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Description</p>
              <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-wrap">{formDescription}</p>
            </div>

            <div className="border-t" />

            {/* Pricing */}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Pricing</p>
              {packageMode === 'flat' ? (
                <p className="text-lg font-bold text-filxel-primary">
                  ${parseFloat(flatPrice || '0').toFixed(2)}
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {tierNames.map((name, i) => (
                    <div key={i} className={
                      'text-center p-3 rounded-lg border ' +
                      (i === 1 ? 'border-filxel-primary/30 bg-filxel-primary/5' : 'border-border')
                    }>
                      <p className="text-xs text-muted-foreground mb-1">{name}</p>
                      <p className="text-sm font-bold text-foreground">${parseFloat(tierPrices[i] || '0').toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t" />

            {/* File Formats & Media */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">File Formats</p>
                <div className="flex flex-wrap gap-1">
                  {fileFormats.map((f) => (
                    <Badge key={f} variant="outline" className="text-xs">
                      {f}
                    </Badge>
                  ))}
                  {fileFormats.length === 0 && <span className="text-xs text-muted-foreground">None selected</span>}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Gallery Images</p>
                <p className="text-sm text-foreground">{galleryImages.length} image{galleryImages.length !== 1 ? 's' : ''}</p>
              </div>
            </div>

            {deliverableUrl && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Deliverable URL</p>
                <p className="text-sm text-muted-foreground truncate max-w-md">{deliverableUrl}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1">
                <Eye className="h-4 w-4 mr-2" />
                Preview Marketplace View
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Marketplace Preview</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {/* Preview Card */}
                <Card className="overflow-hidden">
                  <div className={
                    'aspect-video bg-gradient-to-br from-filxel-dark to-filxel-primary flex items-center justify-center ' +
                    (galleryImages.length > 0 ? 'relative' : '')
                  }>
                    {galleryImages.length > 0 ? (
                      <img
                        src={galleryImages[0]}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Layers className="h-12 w-12 text-white/30" />
                    )}
                  </div>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">{categoryName}</Badge>
                      <Badge variant="outline" className="text-xs">
                        {listingType === 'single' ? 'Single' : 'Bundle'}
                      </Badge>
                    </div>
                    <h4 className="font-semibold text-sm">{formTitle || 'Untitled Product'}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">{formDescription || 'No description'}</p>
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-filxel-primary fill-filxel-primary" />
                        <span className="text-xs font-medium">New</span>
                      </div>
                      <span className="text-sm font-bold text-filxel-primary">
                        ${packageMode === 'flat' ? parseFloat(flatPrice || '0').toFixed(2) : `From ${parseFloat(tierPrices[0] || '0').toFixed(2)}`}
                      </span>
                    </div>
                    {packageMode === 'tiered' && (
                      <div className="flex gap-1.5 pt-1">
                        {tierNames.map((name, i) => (
                          <Badge key={i} variant="outline" className="text-[10px]">
                            {name} - ${parseFloat(tierPrices[i] || '0').toFixed(2)}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {selectedTags.slice(0, 3).map((tag) => (
                        <Badge key={tag} className="bg-filxel-accent/10 text-filxel-primary text-[10px] border-0">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </DialogContent>
          </Dialog>

          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 bg-filxel-primary hover:bg-filxel-primary/90"
          >
            <ShieldCheck className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Submitting...' : 'Submit Listing for Filxel Review'}
          </Button>
        </div>
      </div>
    );
  };

  // --- Step renderer ---
  const renderCurrentStep = () => {
    if (showReview) return renderReview();
    switch (currentStep) {
      case 0: return renderStep1();
      case 1: return renderStep2();
      case 2: return renderStep3();
      case 3: return renderStep4();
      default: return null;
    }
  };

  return (
    <div className="min-h-[80vh]">
      {renderProgressBar()}

      <div className="max-w-4xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={showReview ? 'review' : currentStep}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {renderCurrentStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}