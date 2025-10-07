import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { subscriptions } from '@/db/schema';
import { eq, and, lt } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Optional API key validation
    const apiKey = request.headers.get('x-api-key');
    const cronSecret = process.env.CRON_SECRET;
    
    if (cronSecret && apiKey !== cronSecret) {
      return NextResponse.json(
        { 
          error: 'Unauthorized: Invalid API key',
          code: 'INVALID_API_KEY'
        },
        { status: 401 }
      );
    }

    // Get current timestamp
    const now = new Date();

    // Find all active subscriptions that have expired
    const expiredSubscriptions = await db
      .select({
        id: subscriptions.id,
        userId: subscriptions.userId,
        expiresAt: subscriptions.expiresAt,
      })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.status, 'active'),
          lt(subscriptions.expiresAt, now)
        )
      );

    // If no expired subscriptions found
    if (expiredSubscriptions.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No expired subscriptions found',
        updatedCount: 0,
        updatedSubscriptions: []
      }, { status: 200 });
    }

    // Update all expired subscriptions to 'expired' status
    const subscriptionIds = expiredSubscriptions.map(sub => sub.id);
    
    // Update each subscription (SQLite doesn't support bulk update with WHERE IN efficiently)
    const updatePromises = subscriptionIds.map(id =>
      db.update(subscriptions)
        .set({
          status: 'expired',
          updatedAt: now
        })
        .where(eq(subscriptions.id, id))
        .returning()
    );

    await Promise.all(updatePromises);

    // Format the response with updated subscription details
    const updatedSubscriptions = expiredSubscriptions.map(sub => ({
      subscriptionId: sub.id,
      userId: sub.userId,
      expiresAt: sub.expiresAt
    }));

    return NextResponse.json({
      success: true,
      message: `Successfully updated ${expiredSubscriptions.length} expired subscription(s)`,
      updatedCount: expiredSubscriptions.length,
      updatedSubscriptions
    }, { status: 200 });

  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + error,
        code: 'INTERNAL_SERVER_ERROR'
      },
      { status: 500 }
    );
  }
}