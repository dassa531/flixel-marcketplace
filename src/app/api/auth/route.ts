import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, action, fullName } = body;

    if (!email || !action) {
      return NextResponse.json(
        { error: 'email and action are required' },
        { status: 400 }
      );
    }

    if (action === 'login') {
      const profile = await db.profile.findUnique({
        where: { email },
      });

      if (!profile) {
        return NextResponse.json(
          { error: 'Profile not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ profile });
    }

    if (action === 'register') {
      const existing = await db.profile.findUnique({
        where: { email },
      });

      if (existing) {
        return NextResponse.json(
          { error: 'Email already registered' },
          { status: 409 }
        );
      }

      const profile = await db.profile.create({
        data: {
          email,
          fullName: fullName || '',
          role: 'buyer',
          vendorStatus: 'none',
        },
      });

      return NextResponse.json({ profile }, { status: 201 });
    }

    return NextResponse.json(
      { error: 'Invalid action. Use "login" or "register"' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
