import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await db.store.findUnique({ where: { storeSlug: slug } });
    if (!existing) return slug;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get('profileId');
    const slug = searchParams.get('slug');

    if (profileId) {
      const store = await db.store.findUnique({
        where: { profileId },
        include: {
          profile: {
            select: { id: true, fullName: true, avatar: true, role: true, country: true },
          },
          _count: { select: { products: true } },
        },
      });

      if (!store) {
        return NextResponse.json({ error: 'Store not found' }, { status: 404 });
      }

      return NextResponse.json(store);
    }

    if (slug) {
      const store = await db.store.findUnique({
        where: { storeSlug: slug },
        include: {
          profile: {
            select: { id: true, fullName: true, avatar: true, role: true, country: true },
          },
          _count: { select: { products: true } },
        },
      });

      if (!store) {
        return NextResponse.json({ error: 'Store not found' }, { status: 404 });
      }

      return NextResponse.json(store);
    }

    return NextResponse.json(
      { error: 'Provide profileId or slug query parameter' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch store' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { profileId, storeName, storeSlug, tagline, bio, avatarUrl, bannerUrl, payoutInfo } = body;

    if (!profileId || !storeName) {
      return NextResponse.json(
        { error: 'profileId and storeName are required' },
        { status: 400 }
      );
    }

    // Check if profile already has a store
    const existingStore = await db.store.findUnique({ where: { profileId } });
    if (existingStore) {
      return NextResponse.json(
        { error: 'Profile already has a store' },
        { status: 409 }
      );
    }

    // Generate slug
    const baseSlug = storeSlug || generateSlug(storeName);
    const finalSlug = await ensureUniqueSlug(baseSlug);

    const store = await db.store.create({
      data: {
        profileId,
        storeName,
        storeSlug: finalSlug,
        tagline: tagline || '',
        bio: bio || '',
        avatarUrl: avatarUrl || '',
        bannerUrl: bannerUrl || '',
        payoutInfo: payoutInfo ? JSON.stringify(payoutInfo) : '',
      },
      include: {
        profile: {
          select: { id: true, fullName: true, avatar: true, role: true },
        },
        _count: { select: { products: true } },
      },
    });

    // Update profile role to seller
    await db.profile.update({
      where: { id: profileId },
      data: { role: 'seller' },
    });

    // Create notification
    await db.notification.create({
      data: {
        profileId,
        type: 'store_created',
        title: 'Store Created!',
        message: `Your store "${storeName}" has been created successfully. You can now start listing products.`,
        metadata: JSON.stringify({ storeId: store.id, storeSlug: finalSlug }),
      },
    });

    return NextResponse.json(store, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create store' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { storeId, storeName, tagline, bio, avatarUrl, bannerUrl, payoutInfo } = body;

    if (!storeId) {
      return NextResponse.json(
        { error: 'storeId is required' },
        { status: 400 }
      );
    }

    const updateData: Record<string, string> = {};

    if (storeName !== undefined) updateData.storeName = storeName;
    if (tagline !== undefined) updateData.tagline = tagline;
    if (bio !== undefined) updateData.bio = bio;
    if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;
    if (bannerUrl !== undefined) updateData.bannerUrl = bannerUrl;
    if (payoutInfo !== undefined) {
      updateData.payoutInfo = typeof payoutInfo === 'string' ? payoutInfo : JSON.stringify(payoutInfo);
    }

    const store = await db.store.update({
      where: { id: storeId },
      data: updateData,
      include: {
        profile: {
          select: { id: true, fullName: true, avatar: true, role: true },
        },
        _count: { select: { products: true } },
      },
    });

    return NextResponse.json(store);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update store' }, { status: 500 });
  }
}
