'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
import { Separator } from '@/components/ui/separator';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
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
  Tag,
  ImageIcon,
  Eye,
  Send,
  ChevronDown,
  ChevronRight,
  DollarSign,
  Minus,
  Star,
  Layers,
  ShieldCheck,
  Save,
  ImagePlus,
  FolderOpen,
  Video,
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

const SUBCATEGORIES: Record<string, string[]> = {
  'Video Templates': ['Instagram Reels', 'TikTok Videos', 'YouTube Intros', 'Promo Ads', 'Cinematic B-Roll'],
  'Canva Templates': ['Social Media Posts', 'Story Highlights', 'Ebook Covers', 'Presentation Decks', 'Business Cards'],
  'Photography Presets': ['Lightroom Mobile', 'Lightroom Desktop', 'Capture One', 'Film Emulation', 'Moody Tones'],
  'Social Media Bundles': ['Content Calendars', 'Highlight Covers', 'Reel Templates', 'Bio Link Pages', 'Brand Kits'],
  'Digital Courses': ['Video Masterclass', 'Ebook & PDF', 'Template Workshop', 'Audio Course', 'Membership Vault'],
  'Audio & Music': ['Lo-Fi Beats', 'Cinematic Scores', 'Sound Effects', 'Podcast Intros', 'Voiceover Scripts'],
};

const STEP_ICONS = [Layers, FileText, DollarSign, ImageIcon];
const STEP_LABELS = ['Item Type & Category', 'Listing Metadata & SEO', 'Packages & Pricing', 'Media & Delivery'];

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

const DRAFT_KEY = 'filxel-wizard-draft';

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -300 : 300, opacity: 0 }),
};

const stepCardVariants = {
  enter: { scale: 1 },
  active: { scale: 1.01 },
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
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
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
  const [tierFeatures, setTierFeatures] = useState<TierFeatureRow[]>(
    PRESET_FEATURES.map((f) => ({
      ...f,
      values: [...f.values] as [string, string, string],
      isIncluded: [...f.isIncluded] as [boolean, boolean, boolean],
    }))
  );

  // Step 4
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryInput, setGalleryInput] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [deliveryType, setDeliveryType] = useState<'direct' | 'external' | ''>('');
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Review collapsible state
  const [reviewOpenSteps, setReviewOpenSteps] = useState<Record<number, boolean>>({ 0: true, 1: true, 2: true, 3: true });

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

  // Check for draft on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft && typeof draft === 'object' && draft._draftSavedAt) {
        toast('Draft found', {
          description: 'You have an unsaved draft from a previous session.',
          action: {
            label: 'Restore Draft',
            onClick: () => {
              if (draft.listingType) setListingType(draft.listingType);
              if (draft.selectedCategory) setSelectedCategory(draft.selectedCategory);
              if (draft.selectedSubcategory) setSelectedSubcategory(draft.selectedSubcategory);
              if (Array.isArray(draft.selectedTags)) setSelectedTags(draft.selectedTags);
              if (draft.licenseType) setLicenseType(draft.licenseType);
              if (draft.formTitle) setFormTitle(draft.formTitle);
              if (draft.formDescription) setFormDescription(draft.formDescription);
              if (Array.isArray(draft.fileFormats)) setFileFormats(draft.fileFormats);
              if (draft.packageMode) setPackageMode(draft.packageMode);
              if (draft.flatPrice) setFlatPrice(draft.flatPrice);
              if (Array.isArray(draft.tierNames)) setTierNames(draft.tierNames);
              if (Array.isArray(draft.tierPrices)) setTierPrices(draft.tierPrices);
              if (Array.isArray(draft.tierFeatures)) setTierFeatures(draft.tierFeatures);
              if (Array.isArray(draft.galleryImages)) setGalleryImages(draft.galleryImages);
              if (draft.videoUrl) setVideoUrl(draft.videoUrl);
              if (draft.deliveryType) setDeliveryType(draft.deliveryType);
              if (draft.deliverableUrl) setDeliverableUrl(draft.deliverableUrl);
              toast.success('Draft restored successfully!');
            },
          },
          duration: 8000,
        });
      }
    } catch {
      // ignore
    }
  }, []);

  // Build draft object
  const buildDraft = useCallback(() => {
    return {
      _draftSavedAt: new Date().toISOString(),
      listingType,
      selectedCategory,
      selectedSubcategory,
      selectedTags,
      licenseType,
      formTitle,
      formDescription,
      fileFormats,
      packageMode,
      flatPrice,
      tierNames,
      tierPrices,
      tierFeatures,
      galleryImages,
      videoUrl,
      deliveryType,
      deliverableUrl,
    };
  }, [listingType, selectedCategory, selectedSubcategory, selectedTags, licenseType, formTitle, formDescription, fileFormats, packageMode, flatPrice, tierNames, tierPrices, tierFeatures, galleryImages, videoUrl, deliveryType, deliverableUrl]);

  const saveDraft = useCallback(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(buildDraft()));
      toast.success('Draft saved!');
    } catch {
      toast.error('Failed to save draft.');
    }
  }, [buildDraft]);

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
        if (galleryImages.length === 0 && !deliverableUrl) newErrors.media = 'At least one gallery image or a deliverable URL is required';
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

  // --- Drag & Drop Gallery ---
  const handleFileDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
      if (files.length === 0) return;

      files.forEach((file) => {
        if (galleryImages.length >= 5) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const dataUrl = ev.target?.result as string;
          if (dataUrl) {
            setGalleryImages((prev) => {
              if (prev.length >= 5) return prev;
              return [...prev, dataUrl];
            });
          }
        };
        reader.readAsDataURL(file);
      });
      clearError('media');
    },
    [galleryImages.length, clearError]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
      files.forEach((file) => {
        if (galleryImages.length >= 5) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const dataUrl = ev.target?.result as string;
          if (dataUrl) {
            setGalleryImages((prev) => {
              if (prev.length >= 5) return prev;
              return [...prev, dataUrl];
            });
          }
        };
        reader.readAsDataURL(file);
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      clearError('media');
    },
    [galleryImages.length, clearError]
  );

  // --- Gallery URL parsing ---
  const parseGalleryUrls = useCallback(() => {
    const urls = galleryInput
      .split('\n')
      .map((u) => u.trim())
      .filter((u) => u.length > 0 && (u.startsWith('http://') || u.startsWith('https://')));
    const combined = [...galleryImages, ...urls].slice(0, 5);
    setGalleryImages(combined);
    setGalleryInput('');
    clearError('media');
  }, [galleryInput, galleryImages, clearError]);

  const removeGalleryImage = useCallback((index: number) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // --- Video preview helpers ---
  const youtubeVideoId = useMemo(() => {
    if (!videoUrl) return null;
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    ];
    for (const p of patterns) {
      const m = videoUrl.match(p);
      if (m) return m[1];
    }
    return null;
  }, [videoUrl]);

  const isDirectVideo = useMemo(() => {
    if (!videoUrl || youtubeVideoId) return false;
    return /\.mp4(\?.*)?$/i.test(videoUrl);
  }, [videoUrl, youtubeVideoId]);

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
          
subcategoryId: selectedSubcategory || undefined,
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

      localStorage.removeItem(DRAFT_KEY);
      toast.success('Listing submitted for review!');
      setView('vendor-dashboard');
    } catch {
      toast.error('Failed to submit listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [currentUser, packageMode, flatPrice, tierPrices, formTitle, selectedCategory, selectedSubcategory, formDescription, listingType, licenseType, fileFormats, tierFeatures, tierNames, deliveryType, videoUrl, galleryImages, deliverableUrl, selectedTags, setView]);

  // --- Available subcategories ---
  const availableSubcategories = useMemo(() => {
    const catName = categories.find((c) => c.id === selectedCategory)?.name;
    if (!catName) return [];
    return SUBCATEGORIES[catName] || [];
  }, [categories, selectedCategory]);

  // --- Toggle review step ---
  const toggleReviewStep = useCallback((stepIndex: number) => {
    setReviewOpenSteps((prev) => ({ ...prev, [stepIndex]: !prev[stepIndex] }));
  }, []);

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

  // Step accent line
  const StepAccentLine = () => (
    <div className="h-1 w-16 bg-gradient-to-r from-filxel-primary to-filxel-accent rounded-full mb-4" />
  );

  // Empty state
  const EmptyState = ({ icon: Icon, message }: { icon: React.ElementType; message: string }) => (
    <div className="flex items-center gap-2.5 text-muted-foreground py-3 px-4 rounded-lg bg-muted/50">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground/60" />
      <span className="text-sm">{message}</span>
    </div>
  );

  // --- Progress Bar ---
  const renderProgressBar = () => (
    <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-foreground">Create New Listing</h2>
          <span className="text-sm text-muted-foreground">
            Step {showReview ? 4 : currentStep + 1} of 4
          </span>
        </div>

        {/* Step circles with icons */}
        <div className="flex items-center justify-between mb-4">
          {STEP_LABELS.map((label, i) => {
            const StepIcon = STEP_ICONS[i];
            const isCompleted = i < (showReview ? 4 : currentStep);
            const isActive = i === (showReview ? 3 : currentStep);
            return (
              <div key={label} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    {isActive && (
                      <span className="absolute inset-0 rounded-full bg-filxel-primary/20 animate-ping" />
                    )}
                    <div
                      className={
                        'relative flex items-center justify-center w-9 h-9 rounded-full text-sm font-semibold transition-all duration-300 ' +
                        (isCompleted
                          ? 'bg-filxel-primary text-white'
                          : isActive
                            ? 'bg-filxel-primary text-white shadow-lg shadow-filxel-primary/25'
                            : 'bg-muted text-muted-foreground')
                      }
                    >
                      {isCompleted ? <Check className="h-4 w-4" /> : <StepIcon className="h-4 w-4" />}
                    </div>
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
                  <div className="flex-1 mx-2">
                    <div className="h-0.5 rounded-full bg-border overflow-hidden">
                      <div
                        className={
                          'h-full rounded-full bg-gradient-to-r from-filxel-primary to-filxel-accent transition-all duration-500 ' +
                          (i < (showReview ? 4 : currentStep) ? 'w-full' : 'w-0')
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between">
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
    <motion.div
      key="step-1"
      initial={{ scale: 1.01, opacity: 0.95 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="bg-card rounded-xl border p-6 space-y-6">
        <StepAccentLine />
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
                <div
                  className={
                    'flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ' +
                    (listingType === 'single' ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
                  }
                >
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
                <div
                  className={
                    'flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ' +
                    (listingType === 'bundle' ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
                  }
                >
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
          <Select value={selectedCategory} onValueChange={(v) => { setSelectedCategory(v); setSelectedSubcategory(''); clearError('category'); }}>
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

        {/* Subcategory Select */}
        {availableSubcategories.length > 0 && (
          <div>
            <Label htmlFor="subcategory" className="text-sm font-medium mb-2 block">Subcategory</Label>
            <Select value={selectedSubcategory} onValueChange={setSelectedSubcategory}>
              <SelectTrigger id="subcategory" className="w-full">
                <SelectValue placeholder="Select a subcategory (optional)" />
              </SelectTrigger>
              <SelectContent>
                {availableSubcategories.map((sub) => (
                  <SelectItem key={sub} value={sub}>
                    {sub}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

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
                    (isSelected
                      ? 'bg-filxel-accent/10 text-filxel-primary hover:bg-filxel-accent/20 border-filxel-primary/30'
                      : 'hover:bg-muted')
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
          {selectedTags.length === 0 && (
            <EmptyState icon={Tag} message="Select niche tags above or add custom ones to help buyers find your product." />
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
                  <div
                    className={
                      'flex items-center justify-center w-9 h-9 rounded-lg shrink-0 ' +
                      (licenseType === key ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
                    }
                  >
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
    </motion.div>
  );

  // --- Step 2 ---
  const renderStep2 = () => (
    <motion.div
      key="step-2"
      initial={{ scale: 1.01, opacity: 0.95 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="bg-card rounded-xl border p-6 space-y-6">
        <StepAccentLine />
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
            <span className={"text-xs ml-auto " + (formTitle.length >= 10 ? 'text-muted-foreground' : 'text-muted-foreground/60')}>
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
            <span className={"text-xs ml-auto " + (formDescription.length >= 30 ? 'text-muted-foreground' : 'text-muted-foreground/60')}>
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
                  <Checkbox checked={isChecked} onCheckedChange={() => toggleFormat(format)} />
                  {format}
                </label>
              );
            })}
          </div>
          {fileFormats.length === 0 && (
            <EmptyState icon={FolderOpen} message="Select the file formats included in your product package." />
          )}
        </div>
      </div>
    </motion.div>
  );

  // --- Step 3 ---
  const renderStep3 = () => (
    <motion.div
      key="step-3"
      initial={{ scale: 1.01, opacity: 0.95 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="bg-card rounded-xl border p-6 space-y-6">
        <StepAccentLine />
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
            {/* Tier Headers with colored backgrounds */}
            <div className="overflow-x-auto -mx-6 px-6">
              <div className="min-w-[600px]">
                <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-2 items-end">
                  <div className="text-xs font-medium text-muted-foreground">Feature</div>
                  {tierNames.map((name, i) => (
                    <div key={i} className="relative">
                      <div className={
                        'rounded-t-lg px-2 py-2 ' +
                        (i === 0
                          ? 'bg-filxel-light-bg'
                          : i === 1
                            ? 'bg-filxel-primary/10'
                            : 'bg-filxel-accent/5')
                      }>
                        <Input
                          value={name}
                          onChange={(e) => updateTierName(i, e.target.value)}
                          className={
                            'text-sm font-semibold text-center border-0 bg-transparent h-7 p-0 focus-visible:ring-0 ' +
                            (i === 1 ? 'text-filxel-primary' : '')
                          }
                        />
                      </div>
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
                <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-2 items-center py-3 px-2">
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

                {/* Gradient line separator */}
                <div className="h-px bg-gradient-to-r from-transparent via-filxel-primary/30 to-transparent" />

                {/* Feature Rows */}
                <div className="border rounded-lg overflow-hidden mt-0">
                  {tierFeatures.map((row, rowIndex) => (
                    <div
                      key={rowIndex}
                      className={
                        'grid grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-2 items-center p-2 ' +
                        (rowIndex % 2 === 0 ? 'bg-muted/30' : 'bg-card')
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
                                  'flex items-center justify-center w-6 h-6 rounded-full border shrink-0 transition-all duration-200 ' +
                                  (row.isIncluded[colIndex]
                                    ? 'bg-filxel-primary text-white border-filxel-primary scale-100'
                                    : 'border-border text-muted-foreground/40 scale-90 hover:scale-100')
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
                  {tierFeatures.length === 0 && (
                    <div className="p-6">
                      <EmptyState icon={Layers} message="Add features to compare across your pricing tiers." />
                    </div>
                  )}
                </div>
              </div>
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
    </motion.div>
  );

  // --- Step 4 ---
  const renderStep4 = () => (
    <motion.div
      key="step-4"
      initial={{ scale: 1.01, opacity: 0.95 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="bg-card rounded-xl border p-6 space-y-6">
        <StepAccentLine />
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-1">Media, Demos & File Delivery</h3>
          <p className="text-sm text-muted-foreground">Add visuals and delivery info for your listing.</p>
        </div>

        {/* Drag & Drop Gallery */}
        <div>
          <Label className="text-sm font-medium mb-3 block">
            <ImageIcon className="h-3.5 w-3.5 inline mr-1.5" />
            Thumbnail & Gallery
          </Label>

          {/* Drop zone */}
          <div
            className={
              'border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer ' +
              (isDragOver
                ? 'border-filxel-primary bg-filxel-primary/5 scale-[1.01]'
                : galleryImages.length >= 5
                  ? 'border-muted bg-muted/20 cursor-not-allowed opacity-50'
                  : 'border-border hover:border-filxel-primary/40 hover:bg-muted/30')
            }
            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); if (galleryImages.length < 5) setIsDragOver(true); }}
            onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); if (galleryImages.length < 5) setIsDragOver(true); }}
            onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(false); }}
            onDrop={handleFileDrop}
            onClick={() => { if (galleryImages.length < 5) fileInputRef.current?.click(); }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
            <div className={
              'flex flex-col items-center gap-2 transition-colors ' +
              (isDragOver ? 'text-filxel-primary' : 'text-muted-foreground')
            }>
              <div className={
                'flex items-center justify-center w-14 h-14 rounded-xl transition-colors ' +
                (isDragOver ? 'bg-filxel-primary/10' : 'bg-muted')
              }>
                {isDragOver ? <ImagePlus className="h-7 w-7" /> : <Upload className="h-7 w-7" />}
              </div>
              <div>
                <p className="text-sm font-medium">Drop images here or click to browse</p>
                <p className="text-xs mt-0.5 opacity-60">
                  {galleryImages.length >= 5
                    ? 'Maximum 5 images reached'
                    : `${galleryImages.length}/5 images uploaded`
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Image Preview Grid */}
          {galleryImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-4">
              {galleryImages.map((src, i) => (
                <div key={i} className="relative group aspect-square rounded-lg border overflow-hidden bg-muted">
                  <img
                    src={src}
                    alt={`Preview ${i + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div className={
                    'absolute inset-0 flex items-center justify-center bg-muted ' +
                    (!src.startsWith('data:') && !src.match(/\.(png|jpg|jpeg|gif|webp|svg)/i) ? '' : 'hidden')
                  }>
                    <ImageIcon className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="absolute bottom-1.5 left-1.5 bg-background/90 rounded px-1.5 py-0.5">
                    <span className="text-[10px] font-medium text-muted-foreground">{i === 0 ? 'Cover' : `#${i + 1}`}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(i)}
                    className="absolute top-1.5 right-1.5 bg-background/90 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10"
                    aria-label={`Remove image ${i + 1}`}
                  >
                    <X className="h-3 w-3 text-muted-foreground" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Or add by URL */}
          <div className="mt-4">
            <p className="text-xs text-muted-foreground mb-2 font-medium">Or add images by URL (one per line, up to 5 total)</p>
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
              Add URLs
            </Button>
          </div>
          {galleryImages.length === 0 && (
            <EmptyState icon={ImageIcon} message="Upload images or add URLs to create your product gallery (min 1 required)." />
          )}
        </div>

        {/* Video Preview with Watermark */}
        <div>
          <Label htmlFor="video-url" className="text-sm font-medium mb-2 block">
            <Video className="h-3.5 w-3.5 inline mr-1.5" />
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

          {/* Video Preview Embed */}
          {(youtubeVideoId || isDirectVideo) && (
            <div className="mt-3 relative rounded-xl overflow-hidden border bg-muted/30 aspect-video max-w-lg">
              {youtubeVideoId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeVideoId}`}
                  title="Video Preview"
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={videoUrl}
                  controls
                  className="absolute inset-0 w-full h-full object-contain"
                />
              )}
              {/* Watermark overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-white/25 text-3xl font-bold tracking-widest uppercase select-none -rotate-[12deg]">
                  Filxel Preview
                </span>
              </div>
            </div>
          )}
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
                <div
                  className={
                    'flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ' +
                    (deliveryType === 'direct' ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
                  }
                >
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
                <div
                  className={
                    'flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ' +
                    (deliveryType === 'external' ? 'bg-filxel-primary/10 text-filxel-primary' : 'bg-muted text-muted-foreground')
                  }
                >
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
    </motion.div>
  );

  // --- Review Panel ---
  const renderReview = () => {
    const categoryName = categories.find((c) => c.id === selectedCategory)?.name || selectedCategory;
    const licenseMap: Record<string, string> = {
      personal: 'Personal Use Only',
      commercial: 'Commercial Use (Standard)',
      plr: 'PLR',
      mrr: 'MRR',
    };

    const reviewSections = [
      {
        stepIndex: 0,
        icon: Layers,
        title: 'Item Type & Category',
        content: (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Listing Type</p>
              <p className="text-sm font-medium text-foreground">
                {listingType === 'single' ? 'Single Digital Asset' : 'Digital Bundle / Vault'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Category</p>
              <p className="text-sm font-medium text-foreground">{categoryName}</p>
            </div>
            {selectedSubcategory && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Subcategory</p>
                <p className="text-sm font-medium text-foreground">{selectedSubcategory}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">License</p>
              <p className="text-sm font-medium text-foreground">{licenseMap[licenseType] || licenseType}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Tags</p>
              <div className="flex flex-wrap gap-1">
                {selectedTags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                ))}
                {selectedTags.length === 0 && <span className="text-xs text-muted-foreground">None</span>}
              </div>
            </div>
          </div>
        ),
      },
      {
        stepIndex: 1,
        icon: FileText,
        title: 'Listing Metadata & SEO',
        content: (
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Title</p>
              <p className="text-sm font-semibold text-foreground">{formTitle || 'Untitled'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Description</p>
              <p className="text-sm text-muted-foreground line-clamp-4 whitespace-pre-wrap">{formDescription || 'No description'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">File Formats</p>
              <div className="flex flex-wrap gap-1">
                {fileFormats.map((f) => (
                  <Badge key={f} variant="outline" className="text-xs">{f}</Badge>
                ))}
                {fileFormats.length === 0 && <span className="text-xs text-muted-foreground">None selected</span>}
              </div>
            </div>
          </div>
        ),
      },
      {
        stepIndex: 2,
        icon: DollarSign,
        title: 'Packages & Pricing',
        content: (
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              {packageMode === 'flat' ? 'Flat Price' : 'Tiered Pricing'}
            </p>
            {packageMode === 'flat' ? (
              <p className="text-2xl font-bold text-filxel-primary">
                ${parseFloat(flatPrice || '0').toFixed(2)}
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {tierNames.map((name, i) => (
                  <div
                    key={i}
                    className={
                      'text-center p-3 rounded-lg border ' +
                      (i === 1 ? 'border-filxel-primary/30 bg-filxel-primary/5' : 'border-border')
                    }
                  >
                    <p className="text-xs text-muted-foreground mb-1">{name}</p>
                    <p className="text-sm font-bold text-foreground">${parseFloat(tierPrices[i] || '0').toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ),
      },
      {
        stepIndex: 3,
        icon: ImageIcon,
        title: 'Media & Delivery',
        content: (
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Gallery Images</p>
              {galleryImages.length > 0 ? (
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    {galleryImages.slice(0, 3).map((src, i) => (
                      <div key={i} className="w-12 h-12 rounded-md border overflow-hidden bg-muted">
                        <img src={src} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">{galleryImages.length} image{galleryImages.length !== 1 ? 's' : ''}</span>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">No images</span>
              )}
            </div>
            {videoUrl && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Video Preview</p>
                <p className="text-sm text-muted-foreground truncate max-w-md">{videoUrl}</p>
              </div>
            )}
            {deliverableUrl && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Deliverable URL</p>
                <p className="text-sm text-muted-foreground truncate max-w-md">{deliverableUrl}</p>
              </div>
            )}
            {deliveryType && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Delivery Type</p>
                <p className="text-sm text-foreground">{deliveryType === 'direct' ? 'Direct File URL' : 'External Drive Link'}</p>
              </div>
            )}
          </div>
        ),
      },
    ];

    return (
      <motion.div
        key="review"
        initial={{ scale: 1.01, opacity: 0.95 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className="space-y-4">
          <StepAccentLine />
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-1">Review Your Listing</h3>
            <p className="text-sm text-muted-foreground">Double-check everything before submitting.</p>
          </div>

          {/* Collapsible review cards */}
          <div className="space-y-3">
            {reviewSections.map((section) => {
              const SectionIcon = section.icon;
              const isOpen = reviewOpenSteps[section.stepIndex] !== false;
              return (
                <Collapsible
                  key={section.stepIndex}
                  open={isOpen}
                  onOpenChange={() => toggleReviewStep(section.stepIndex)}
                >
                  <Card className="overflow-hidden">
                    <CollapsibleTrigger className="w-full text-left">
                      <div className="flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-filxel-primary/10 text-filxel-primary shrink-0">
                          <SectionIcon className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-semibold text-foreground flex-1">{section.title}</span>
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform" />
                        )}
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <Separator />
                      <div className="p-4 pt-3">{section.content}</div>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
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
                  <Card className="overflow-hidden">
                    <div
                      className={
                        'aspect-video bg-gradient-to-br from-filxel-dark to-filxel-primary flex items-center justify-center ' +
                        (galleryImages.length > 0 ? 'relative' : '')
                      }
                    >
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
              variant="ghost"
              onClick={saveDraft}
              className="flex-1 sm:flex-none"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>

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
      </motion.div>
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
