import { NextResponse } from "next/server";
import { razorpay } from "@/lib/razorpay";

export async function POST(req) {
  try {
    const { amount } = await req.json();

    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({ success: true, order }, { status: 200 });
  } catch (error) {
    console.error("Order Creation Error:", error);
    return NextResponse.json({ success: false, error: "Payment init failed" }, { status: 500 });
  }
}