import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get('profileId');

    if (!profileId) {
      return NextResponse.json(
        { error: 'profileId is required' },
        { status: 400 }
      );
    }

    const [notifications, unreadCount] = await Promise.all([
      db.notification.findMany({
        where: { profileId },
        orderBy: { createdAt: 'desc' },
      }),
      db.notification.count({
        where: { profileId, read: false },
      }),
    ]);

    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const markAll = searchParams.get('markAll');
    const profileId = searchParams.get('profileId');

    // Mark all as read
    if (markAll === 'true' && profileId) {
      await db.notification.updateMany({
        where: { profileId, read: false },
        data: { read: true },
      });

      return NextResponse.json({ message: 'All notifications marked as read' });
    }

    // Mark single notification as read
    const body = await request.json();
    const { notificationId } = body;

    if (!notificationId) {
      return NextResponse.json(
        { error: 'notificationId is required' },
        { status: 400 }
      );
    }

    const notification = await db.notification.update({
      where: { id: notificationId },
      data: { read: true },
    });

    return NextResponse.json(notification);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update notification' },
      { status: 500 }
    );
  }
}
