import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { paymeTransactions, paymeOrders } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orderId = request.nextUrl.searchParams.get("order_id");

    if (!orderId) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 }
      );
    }

    // Get the order
    const [order] = await db
      .select()
      .from(paymeOrders)
      .where(eq(paymeOrders.id, parseInt(orderId)))
      .limit(1);

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    // Find transaction for this order
    const [transaction] = await db
      .select()
      .from(paymeTransactions)
      .where(eq(paymeTransactions.orderId, orderId))
      .limit(1);

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        userId: order.userId,
        productId: order.productId,
        amount: order.amount,
        status: order.status,
      },
      transaction: transaction
        ? {
            paymeTransactionId: transaction.paymeTransactionId,
            orderId: transaction.orderId,
            amount: transaction.amount,
            state: transaction.state,
            createTime: transaction.createTime,
            performTime: transaction.performTime,
          }
        : null,
    });
  } catch (error) {
    console.error("Check order error:", error);
    return NextResponse.json(
      { error: "Failed to check order status" },
      { status: 500 }
    );
  }
}