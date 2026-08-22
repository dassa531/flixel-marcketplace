import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const applications = await db.vendorApplication.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        profile: {
          select: { id: true, fullName: true, email: true, avatar: true, country: true },
        },
      },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error('Vendor applications GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch vendor applications' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { profileId, portfolioUrl, sampleFiles, description } = body;

    if (!profileId) {
      return NextResponse.json(
        { error: 'profileId is required' },
        { status: 400 }
      );
    }

    const application = await db.vendorApplication.create({
      data: {
        profileId,
        portfolioUrl: portfolioUrl || '',
        sampleFiles: sampleFiles || '[]',
        description: description || '',
        status: 'pending',
      },
      include: {
        profile: {
          select: { id: true, fullName: true, email: true, avatar: true, country: true },
        },
      },
    });

    // Update profile vendorStatus to pending
    await db.profile.update({
      where: { id: profileId },
      data: { vendorStatus: 'pending' },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error('Vendor applications POST error:', error);
    return NextResponse.json(
      { error: 'Failed to create vendor application' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, adminNote } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: 'id and status are required' },
        { status: 400 }
      );
    }

    const application = await db.vendorApplication.update({
      where: { id },
      data: {
        status,
        adminNote: adminNote || '',
        reviewedAt: new Date(),
      },
      include: {
        profile: {
          select: { id: true, fullName: true, email: true, avatar: true, country: true },
        },
      },
    });

    // If approved, update profile
    if (status === 'approved') {
      await db.profile.update({
        where: { id: application.profileId },
        data: {
          vendorStatus: 'approved',
          role: 'vendor',
        },
      });
    } else if (status === 'rejected') {
      await db.profile.update({
        where: { id: application.profileId },
        data: {
          vendorStatus: 'rejected',
        },
      });
    }

    return NextResponse.json(application);
  } catch (error) {
    console.error('Vendor applications PATCH error:', error);
    return NextResponse.json(
      { error: 'Failed to update vendor application' },
      { status: 500 }
    );
  }
}
