import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      address,
      couponCode,
      discount,
    } = body;

    const signatureBody = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(signatureBody.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ success: false, error: "Invalid Payment Signature!" }, { status: 400 });
    }

    const cookieStore = await cookies(); // ✅ await lagaya
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: "User not logged in!" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    const cart = await Cart.findOne({ user: userId }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ success: false, error: "Cart is empty." }, { status: 400 });
    }

    const orderItems = cart.items
      .filter((i) => i.product)
      .map((i) => ({
        product: i.product._id,
        name: i.product.name,     // ✅ title नहीं
        price: i.product.price,
        quantity: i.quantity,
        image: i.product.image,   // ✅ images[0] नहीं
      }));

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const finalDiscount = discount || 0;
    const totalAmount = Math.max(0, subtotal - finalDiscount);

    const newOrder = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress: address,
      subtotal,
      discount: finalDiscount,
      couponCode: couponCode || null,
      totalAmount,
      paymentMethod: "Razorpay",
      paymentStatus: "Paid",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      status: "Processing",
    });

    cart.items = [];
    await cart.save();

    return NextResponse.json({
      success: true,
      message: "Payment Verified and Order Placed!",
      orderId: newOrder._id,
    });
  } catch (error) {
    console.error("Verification Error:", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}