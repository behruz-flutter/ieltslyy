import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { premiumSubscriptions } from '@/db/schema';
import { eq, and, gt, desc } from 'drizzle-orm';
import { headers } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    // Get session from bearer token
    const headersList = await headers();
    const session = await auth.api.getSession({
      headers: headersList
    });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'MISSING_AUTH' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const currentDate = new Date();

    // Query for user's premium subscription, ordered by expiry date (most recent first)
    const userSubscriptions = await db
      .select()
      .from(premiumSubscriptions)
      .where(eq(premiumSubscriptions.userId, userId))
      .orderBy(desc(premiumSubscriptions.expiresAt))
      .limit(1);

    // Check if subscription exists and is active
    if (userSubscriptions.length === 0) {
      return NextResponse.json({
        isPremium: false,
        expiresAt: null,
        subscription: null
      }, { status: 200 });
    }

    const subscription = userSubscriptions[0];
    const expiresAt = new Date(subscription.expiresAt);
    const isActive = subscription.status === 'active' && expiresAt > currentDate;

    if (isActive) {
      return NextResponse.json({
        isPremium: true,
        expiresAt: subscription.expiresAt.getTime(),
        subscription: {
          id: subscription.id,
          status: subscription.status,
          startedAt: subscription.startedAt.getTime(),
          expiresAt: subscription.expiresAt.getTime(),
          paymeOrderId: subscription.paymeOrderId
        }
      }, { status: 200 });
    } else {
      return NextResponse.json({
        isPremium: false,
        expiresAt: subscription.expiresAt.getTime(),
        subscription: {
          id: subscription.id,
          status: subscription.status,
          startedAt: subscription.startedAt.getTime(),
          expiresAt: subscription.expiresAt.getTime(),
          paymeOrderId: subscription.paymeOrderId
        }
      }, { status: 200 });
    }
  } catch (error) {
    console.error('GET premium status error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}