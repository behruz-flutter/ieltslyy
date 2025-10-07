import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { premiumSubscriptions } from '@/db/schema';
import { eq, and, desc, gt } from 'drizzle-orm';
import { headers } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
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
    
    // Parse request body
    const body = await request.json();
    const { orderId } = body;

    const currentDate = new Date();
    
    // Check for existing active subscription
    const existingSubscriptions = await db
      .select()
      .from(premiumSubscriptions)
      .where(eq(premiumSubscriptions.userId, userId))
      .orderBy(desc(premiumSubscriptions.expiresAt))
      .limit(1);

    let subscriptionResult;
    let message;

    if (existingSubscriptions.length > 0) {
      const existingSub = existingSubscriptions[0];
      const existingExpiry = new Date(existingSub.expiresAt);
      
      // Check if subscription is still active (not expired)
      if (existingSub.status === 'active' && existingExpiry > currentDate) {
        // Extend existing active subscription by 1 month from current expiry
        const newExpiryDate = new Date(existingExpiry.getTime() + 30 * 24 * 60 * 60 * 1000);
        
        const updated = await db
          .update(premiumSubscriptions)
          .set({
            expiresAt: newExpiryDate,
            paymeOrderId: orderId || existingSub.paymeOrderId,
            updatedAt: currentDate
          })
          .where(eq(premiumSubscriptions.id, existingSub.id))
          .returning();

        subscriptionResult = updated[0];
        message = 'Premium subscription extended by 1 month';
      } else {
        // Reactivate expired subscription or create new one
        const newStartDate = currentDate;
        const newExpiryDate = new Date(newStartDate.getTime() + 30 * 24 * 60 * 60 * 1000);
        
        const updated = await db
          .update(premiumSubscriptions)
          .set({
            status: 'active',
            startedAt: newStartDate,
            expiresAt: newExpiryDate,
            paymeOrderId: orderId || existingSub.paymeOrderId,
            updatedAt: currentDate
          })
          .where(eq(premiumSubscriptions.id, existingSub.id))
          .returning();

        subscriptionResult = updated[0];
        message = 'Premium subscription activated for 1 month';
      }
    } else {
      // Create new subscription
      const startDate = currentDate;
      const expiryDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      const newSubscription = await db
        .insert(premiumSubscriptions)
        .values({
          userId: userId,
          status: 'active',
          paymeOrderId: orderId || null,
          startedAt: startDate,
          expiresAt: expiryDate,
          createdAt: currentDate,
          updatedAt: currentDate
        })
        .returning();

      subscriptionResult = newSubscription[0];
      message = 'Premium subscription activated for 1 month';
    }

    return NextResponse.json(
      {
        success: true,
        message,
        subscription: {
          id: subscriptionResult.id,
          status: subscriptionResult.status,
          startedAt: subscriptionResult.startedAt.getTime(),
          expiresAt: subscriptionResult.expiresAt.getTime(),
          paymeOrderId: subscriptionResult.paymeOrderId
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST premium activation error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}