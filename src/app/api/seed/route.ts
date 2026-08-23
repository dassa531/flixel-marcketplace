import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hash } from 'bcryptjs';

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateToken(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export async function POST(request: NextRequest) {
  try {
    // Check if data already exists
    const existingProfiles = await db.profile.count();
    if (existingProfiles > 0) {
      return NextResponse.json(
        { message: 'Database already seeded. Use a fresh database to seed again.' },
        { status: 200 }
      );
    }

    // ── Profiles with hashed passwords ──────────────────────
    const adminPassword = await hash('admin123', 10);
    const sellerPassword = await hash('seller123', 10);
    const buyerPassword = await hash('buyer123', 10);

    const admin = await db.profile.create({
      data: {
        email: 'admin@filxel.com',
        password: adminPassword,
        fullName: 'Filxel Admin',
        role: 'admin',
        country: 'US',
      },
    });

    const seller = await db.profile.create({
      data: {
        email: 'vendor@premiumvault.com',
        password: sellerPassword,
        fullName: 'Premium Vault Studio',
        role: 'seller',
        country: 'US',
        bio: 'Premium digital asset creator specializing in video vaults and creative bundles.',
      },
    });

    const buyer = await db.profile.create({
      data: {
        email: 'buyer@example.com',
        password: buyerPassword,
        fullName: 'John Buyer',
        role: 'user',
        country: 'UK',
      },
    });

    // ── Categories ───────────────────────────────────────────
    const categories = await Promise.all([
      db.category.create({ data: { name: 'Luxury Video Vaults', slug: 'video-vaults', icon: 'Video', order: 1 } }),
      db.category.create({ data: { name: 'Canva Templates', slug: 'canva-templates', icon: 'Palette', order: 2 } }),
      db.category.create({ data: { name: 'Photo Presets', slug: 'photo-presets', icon: 'Camera', order: 3 } }),
      db.category.create({ data: { name: 'Creator Bundles', slug: 'creator-bundles', icon: 'Package', order: 4 } }),
      db.category.create({ data: { name: 'Social Media Kits', slug: 'social-media-kits', icon: 'Share2', order: 5 } }),
      db.category.create({ data: { name: 'Ebook & Course Materials', slug: 'ebook-course', icon: 'BookOpen', order: 6 } }),
    ]);

    // ── Store for seller ─────────────────────────────────────
    const store = await db.store.create({
      data: {
        profileId: seller.id,
        storeName: 'Premium Vault Studio',
        storeSlug: 'premium-vault-studio',
        tagline: 'Premium digital assets for creators',
        bio: 'We create high-quality video vaults, Canva templates, and creator bundles that help content creators stand out.',
        avatarUrl: '',
        bannerUrl: '',
        payoutInfo: JSON.stringify({ method: 'paypal', details: 'pay@premiumvault.com' }),
      },
    });

    // ── Products (6 published, 3 pending, 2 draft, 1 rejected) ─
    const productData = [
      // ─── PUBLISHED (6) ───
      {
        title: 'Luxury Lifestyle Video Vault',
        slug: 'luxury-lifestyle-video-vault',
        categoryId: categories[0].id,
        description: 'A curated collection of 50+ premium lifestyle video clips perfect for luxury brand content, social media, and marketing campaigns. Shot in 4K with cinematic color grading.',
        priceBasic: 29.99,
        priceStandard: 59.99,
        pricePremium: 99.99,
        previewImages: JSON.stringify(['/product-video-vault.png']),
        tags: JSON.stringify(['luxury', 'lifestyle', '4k', 'cinematic', 'branding']),
        isFeatured: true,
        salesCount: randomBetween(100, 500),
        status: 'published',
      },
      {
        title: 'Urban Cinematic Footage Collection',
        slug: 'urban-cinematic-footage-collection',
        categoryId: categories[0].id,
        description: 'Over 40 stunning urban cityscape and street footage clips. Perfect for documentaries, commercials, and creative projects. Includes day and night shots.',
        priceBasic: 24.99,
        priceStandard: 49.99,
        pricePremium: 89.99,
        previewImages: JSON.stringify(['/product-video-vault.png']),
        tags: JSON.stringify(['urban', 'city', 'cinematic', 'documentary', 'street']),
        isFeatured: false,
        salesCount: randomBetween(50, 200),
        status: 'published',
      },
      {
        title: 'Premium Canva Business Template Pack',
        slug: 'premium-canva-business-template-pack',
        categoryId: categories[1].id,
        description: '200+ professionally designed Canva templates for business presentations, proposals, invoices, and social media graphics. Fully customizable and brand-ready.',
        priceBasic: 19.99,
        priceStandard: 39.99,
        pricePremium: 69.99,
        previewImages: JSON.stringify(['/product-canva.png']),
        tags: JSON.stringify(['canva', 'business', 'templates', 'presentation', 'branding']),
        isFeatured: true,
        salesCount: randomBetween(200, 450),
        status: 'published',
      },
      {
        title: 'Cinematic Lightroom Preset Collection',
        slug: 'cinematic-lightroom-preset-collection',
        categoryId: categories[2].id,
        description: '35 professional Lightroom presets for cinematic photo editing. Includes moody tones, film emulation, and vintage looks. Compatible with Lightroom Classic and CC.',
        priceBasic: 12.99,
        priceStandard: 24.99,
        pricePremium: 44.99,
        previewImages: JSON.stringify(['/product-presets.png']),
        tags: JSON.stringify(['lightroom', 'presets', 'cinematic', 'photo-editing', 'film']),
        isFeatured: true,
        salesCount: randomBetween(80, 300),
        status: 'published',
      },
      {
        title: 'Ultimate Creator Starter Bundle',
        slug: 'ultimate-creator-starter-bundle',
        categoryId: categories[3].id,
        description: 'Everything a content creator needs to launch: 500+ templates, 100 presets, 50 video clips, and a comprehensive brand guide. Save 70% compared to buying individually.',
        priceBasic: 49.99,
        priceStandard: 89.99,
        pricePremium: 149.99,
        previewImages: JSON.stringify(['/product-bundle.png']),
        tags: JSON.stringify(['bundle', 'creator', 'starter', 'templates', 'presets', 'video']),
        isFeatured: true,
        salesCount: randomBetween(150, 400),
        status: 'published',
      },
      {
        title: 'TikTok Viral Content Kit',
        slug: 'tiktok-viral-content-kit',
        categoryId: categories[4].id,
        description: '200+ TikTok-ready templates, transitions, and overlays. Includes trending audio sync guides, caption templates, and hashtag strategy sheets.',
        priceBasic: 19.99,
        priceStandard: 39.99,
        pricePremium: 69.99,
        previewImages: JSON.stringify(['/product-bundle.png']),
        tags: JSON.stringify(['tiktok', 'viral', 'content', 'social-media', 'templates']),
        isFeatured: false,
        salesCount: randomBetween(100, 350),
        status: 'published',
      },
      // ─── PENDING APPROVAL (3) ───
      {
        title: 'Instagram Stories Canva Mega Pack',
        slug: 'instagram-stories-canva-mega-pack',
        categoryId: categories[1].id,
        description: '150+ eye-catching Instagram story templates for Canva. Includes templates for sales, quotes, behind-the-scenes, and product showcases.',
        priceBasic: 14.99,
        priceStandard: 29.99,
        pricePremium: 49.99,
        previewImages: JSON.stringify(['/product-canva.png']),
        tags: JSON.stringify(['instagram', 'stories', 'canva', 'social-media', 'templates']),
        isFeatured: false,
        salesCount: 0,
        status: 'pending_approval',
      },
      {
        title: 'Golden Hour Photography Presets',
        slug: 'golden-hour-photography-presets',
        categoryId: categories[2].id,
        description: '25 warm and dreamy Lightroom presets inspired by golden hour lighting. Perfect for portrait, wedding, and landscape photography.',
        priceBasic: 9.99,
        priceStandard: 19.99,
        pricePremium: 34.99,
        previewImages: JSON.stringify(['/product-presets.png']),
        tags: JSON.stringify(['golden-hour', 'warm', 'portrait', 'wedding', 'presets']),
        isFeatured: false,
        salesCount: 0,
        status: 'pending_approval',
      },
      {
        title: 'YouTube Channel Branding Kit',
        slug: 'youtube-channel-branding-kit',
        categoryId: categories[4].id,
        description: 'Complete YouTube branding package: channel art, thumbnail templates (100+), intro/outro templates, lower thirds, and end screen designs.',
        priceBasic: 24.99,
        priceStandard: 44.99,
        pricePremium: 79.99,
        previewImages: JSON.stringify(['/product-canva.png']),
        tags: JSON.stringify(['youtube', 'branding', 'thumbnails', 'channel-art', 'video']),
        isFeatured: false,
        salesCount: 0,
        status: 'pending_approval',
      },
      // ─── DRAFT (2) ───
      {
        title: 'Social Media Manager Toolkit',
        slug: 'social-media-manager-toolkit',
        categoryId: categories[3].id,
        description: 'Complete social media management bundle with 300+ templates for Instagram, TikTok, Twitter, and LinkedIn. Includes content calendar and analytics tracker templates.',
        priceBasic: 34.99,
        priceStandard: 64.99,
        pricePremium: 109.99,
        previewImages: JSON.stringify(['/product-bundle.png']),
        tags: JSON.stringify(['social-media', 'management', 'instagram', 'tiktok', 'templates']),
        isFeatured: false,
        salesCount: 0,
        status: 'draft',
      },
      {
        title: 'Ebook Publishing Master Kit',
        slug: 'ebook-publishing-master-kit',
        categoryId: categories[5].id,
        description: 'Complete ebook creation and publishing toolkit: cover templates (50+), interior layout templates, formatting guides, and marketing checklists for self-publishers.',
        priceBasic: 29.99,
        priceStandard: 54.99,
        pricePremium: 94.99,
        previewImages: JSON.stringify(['/product-canva.png']),
        tags: JSON.stringify(['ebook', 'publishing', 'templates', 'self-publish', 'writing']),
        isFeatured: false,
        salesCount: 0,
        status: 'draft',
      },
      // ─── REJECTED (1) ───
      {
        title: 'Digital Marketing Course Materials',
        slug: 'digital-marketing-course-materials',
        categoryId: categories[5].id,
        description: 'Comprehensive course materials for teaching digital marketing: 12 module workbooks, slide decks, exercise sheets, and certification templates.',
        priceBasic: 39.99,
        priceStandard: 74.99,
        pricePremium: 129.99,
        previewImages: JSON.stringify(['/product-canva.png']),
        tags: JSON.stringify(['course', 'marketing', 'education', 'materials', 'teaching']),
        isFeatured: false,
        salesCount: 0,
        status: 'rejected',
        adminFeedback: 'Please update the preview images. The current images do not accurately represent the course materials. Also, add more detailed module descriptions.',
      },
    ];

    const products = await Promise.all(
      productData.map((p) =>
        db.product.create({
          data: {
            vendorId: seller.id,
            storeId: store.id,
            categoryId: p.categoryId,
            title: p.title,
            slug: p.slug,
            description: p.description,
            priceBasic: p.priceBasic,
            priceStandard: p.priceStandard,
            pricePremium: p.pricePremium,
            previewImages: p.previewImages,
            tags: p.tags,
            status: p.status,
            isFeatured: p.isFeatured,
            salesCount: p.salesCount,
            adminFeedback: (p as Record<string, unknown>).adminFeedback as string || '',
          },
        })
      )
    );

    // ── Orders (based on published products only) ────────────
    const orderData = [
      { productIdx: 0, tier: 'premium' as const, method: 'paypal' as const },
      { productIdx: 2, tier: 'standard' as const, method: 'crypto' as const },
      { productIdx: 3, tier: 'basic' as const, method: 'paypal' as const },
      { productIdx: 4, tier: 'premium' as const, method: 'crypto' as const },
      { productIdx: 5, tier: 'standard' as const, method: 'paypal' as const },
      { productIdx: 0, tier: 'standard' as const, method: 'crypto' as const },
    ];

    const orders = await Promise.all(
      orderData.map((o) => {
        const product = products[o.productIdx];
        const priceKey = `price${o.tier.charAt(0).toUpperCase() + o.tier.slice(1)}` as 'priceBasic' | 'priceStandard' | 'pricePremium';
        const amount = product[priceKey];
        return db.order.create({
          data: {
            buyerId: buyer.id,
            productId: product.id,
            vendorId: seller.id,
            selectedTier: o.tier,
            amount,
            platformCommission: amount * 0.15,
            vendorEarnings: amount * 0.85,
            paymentMethod: o.method,
            paymentStatus: 'completed',
            transactionId: `txn_${generateToken().substring(0, 12)}`,
            downloadToken: generateToken(),
          },
        });
      })
    );

    // ── Reviews ──────────────────────────────────────────────
    const reviewData = [
      { productIdx: 0, rating: 5, comment: 'Absolutely incredible video vault! The quality is outstanding and the variety of clips saved me hours of shooting. Worth every penny at the premium tier.' },
      { productIdx: 0, rating: 4, comment: 'Great collection of luxury lifestyle clips. The 4K quality really shines. Would love to see more indoor shots in future updates.' },
      { productIdx: 2, rating: 5, comment: 'These Canva templates are a game-changer for my business. Professional, modern, and so easy to customize. My clients love the new look!' },
      { productIdx: 3, rating: 4, comment: 'The cinematic presets are beautiful. They give my photos that moody film look I have been trying to achieve. Some presets are quite similar though.' },
      { productIdx: 4, rating: 5, comment: 'Best creator bundle I have ever purchased. The value is insane - templates, presets, videos, and guides all in one. Saved me hundreds of dollars.' },
      { productIdx: 5, rating: 3, comment: 'Decent TikTok templates but some feel a bit generic. The transition overlays are really nice though. Good value at the standard tier.' },
      { productIdx: 1, rating: 5, comment: 'The urban footage is breathtaking. The night cityscape shots are my absolute favorite. Cinematic quality that rivals stock footage sites at triple the price.' },
      { productIdx: 4, rating: 4, comment: 'Comprehensive bundle with great variety. The brand guide alone is worth the price. Some templates could use a refresh though.' },
    ];

    await Promise.all(
      reviewData.map((r) =>
        db.review.create({
          data: {
            productId: products[r.productIdx].id,
            buyerId: buyer.id,
            rating: r.rating,
            comment: r.comment,
          },
        })
      )
    );

    // ── Sample Notifications ─────────────────────────────────
    await Promise.all([
      // Seller notifications
      db.notification.create({
        data: {
          profileId: seller.id,
          type: 'store_created',
          title: 'Welcome to Filxel!',
          message: 'Your store "Premium Vault Studio" is now live. Start listing your products to reach thousands of buyers worldwide.',
          metadata: JSON.stringify({ storeId: store.id }),
          read: true,
        },
      }),
      db.notification.create({
        data: {
          profileId: seller.id,
          type: 'product_approved',
          title: 'Product Approved',
          message: 'Your product "Luxury Lifestyle Video Vault" has been approved and is now live on the marketplace.',
          metadata: JSON.stringify({ productId: products[0].id }),
          read: true,
        },
      }),
      db.notification.create({
        data: {
          profileId: seller.id,
          type: 'order_placed',
          title: 'New Order Received',
          message: `You received a new order for "${products[0].title}" (Premium tier) — $${products[0].pricePremium.toFixed(2)}`,
          metadata: JSON.stringify({ orderId: orders[0].id, productId: products[0].id }),
          read: false,
        },
      }),
      db.notification.create({
        data: {
          profileId: seller.id,
          type: 'product_rejected',
          title: 'Product Needs Revision',
          message: 'Your product "Digital Marketing Course Materials" was not approved. Please review the feedback and resubmit.',
          metadata: JSON.stringify({ productId: products[11].id, feedback: 'Please update the preview images.' }),
          read: false,
        },
      }),
      // Buyer notifications
      db.notification.create({
        data: {
          profileId: buyer.id,
          type: 'order_placed',
          title: 'Order Confirmed',
          message: `Your purchase of "${products[0].title}" (Premium) is confirmed. Download link is ready.`,
          metadata: JSON.stringify({ orderId: orders[0].id, productId: products[0].id }),
          read: true,
        },
      }),
    ]);

    return NextResponse.json({
      message: 'Database seeded successfully',
      counts: {
        profiles: 3,
        categories: 6,
        store: 1,
        products: 12,
        orders: 6,
        reviews: 8,
        notifications: 5,
      },
      demoAccounts: {
        admin: { email: 'admin@filxel.com', password: 'admin123' },
        seller: { email: 'vendor@premiumvault.com', password: 'seller123' },
        buyer: { email: 'buyer@example.com', password: 'buyer123' },
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to seed database' },
      { status: 500 }
    );
  }
}
