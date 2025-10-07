import { NextRequest, NextResponse } from "next/server";
import PaymeClient from "@/lib/payme/payme-client";
import { db } from "@/db";
import { paymeOrders } from "@/db/schema";

const payme = new PaymeClient({
  merchantId: process.env.PAYME_MERCHANT_ID!,
  merchantKey: process.env.PAYME_MERCHANT_KEY!,
  isTestMode: process.env.PAYME_TEST_MODE === "true",
});

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { productId, userId, amount } = body;

    // Validate required fields
    if (!productId || !userId || !amount) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Create order in database
    const [order] = await db
      .insert(paymeOrders)
      .values({
        userId,
        productId,
        amount,
        status: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .returning();

    // Generate payment link with return URL to success page
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://iltsly.uz";
    const returnUrl = `${baseUrl}/premium/success?order_id=${order.id}`;

    const paymentUrl = payme.generatePaymentLink({
      orderId: order.id.toString(),
      amount: amount, // Amount is already in tiyin from frontend
      returnUrl,
    });

    return NextResponse.json({
      success: true,
      paymentUrl,
      orderId: order.id,
    });
  } catch (error) {
    console.error("Create payment error:", error);
    return NextResponse.json(
      { error: "Failed to create payment" },
      { status: 500 }
    );
  }
}