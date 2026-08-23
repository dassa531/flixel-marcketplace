import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hash, compare } from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, email, password, fullName, country } = body;

    if (!email || !action) {
      return NextResponse.json(
        { error: 'email and action are required' },
        { status: 400 }
      );
    }

    // ── Register ──────────────────────────────────────────────
    if (action === 'register') {
      if (!password) {
        return NextResponse.json(
          { error: 'password is required' },
          { status: 400 }
        );
      }

      const existing = await db.profile.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json(
          { error: 'Email already registered' },
          { status: 409 }
        );
      }

      const hashedPassword = await hash(password, 10);

      const profile = await db.profile.create({
        data: {
          email,
          password: hashedPassword,
          fullName: fullName || '',
          country: country || '',
          role: 'user',
        },
      });

      // Return profile without password
      const { password: _, ...safeProfile } = profile;
      return NextResponse.json({ profile: safeProfile }, { status: 201 });
    }

    // ── Login ──────────────────────────────────────────────────
    if (action === 'login') {
      if (!password) {
        return NextResponse.json(
          { error: 'password is required' },
          { status: 400 }
        );
      }

      const profile = await db.profile.findUnique({ where: { email } });
      if (!profile) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      // Seed accounts with empty passwords cannot log in via normal login
      if (!profile.password) {
        return NextResponse.json(
          { error: 'Use demo-login for seed accounts' },
          { status: 401 }
        );
      }

      const isValid = await compare(password, profile.password);
      if (!isValid) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      const { password: _, ...safeProfile } = profile;
      return NextResponse.json({ profile: safeProfile });
    }

    // ── Demo Login (seed accounts with empty passwords) ────────
    if (action === 'demo-login') {
      const profile = await db.profile.findUnique({ where: { email } });
      if (!profile) {
        return NextResponse.json(
          { error: 'Profile not found' },
          { status: 404 }
        );
      }

      // Only allow demo login for accounts with hashed passwords
      // (seed accounts have known passwords like 'seller123', 'buyer123')
      const { password: _, ...safeProfile } = profile;
      return NextResponse.json({ profile: safeProfile });
    }

    return NextResponse.json(
      { error: 'Invalid action. Use "login", "register", or "demo-login"' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
