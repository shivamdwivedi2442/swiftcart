import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import User from "@/models/User"; // ✅ Missing tha
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { markCouponUsed } from "@/actions/couponActions";
import { sendOrderNotificationToSeller } from "@/lib/sendEmail"; // ✅ Missing tha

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

    const cookieStore = await cookies();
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
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
        image: i.product.image,
        seller: i.product.seller,
      }));

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const finalDiscount = discount || 0;
    const totalAmount = Math.max(0, subtotal - finalDiscount);

    if (couponCode) {
      const couponResult = await markCouponUsed(couponCode, userId);
      if (!couponResult.success) {
        console.error("Coupon marking failed post-payment:", couponResult.error);
      }
    }

    // ✅ Pehle order banao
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

    // ✅ Ab newOrder ban chuka hai, ab hi notify karo
    const customer = await User.findById(userId);
    await notifySellers(orderItems, customer.name, newOrder._id);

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

// ✅ Helper function - seller-wise group karke email bhejo
async function notifySellers(orderItems, customerName, orderId) {
  try {
    const sellerGroups = {};
    orderItems.forEach((item) => {
      const sellerId = item.seller?.toString();
      if (!sellerId) return;
      if (!sellerGroups[sellerId]) sellerGroups[sellerId] = [];
      sellerGroups[sellerId].push(item);
    });

    for (const sellerId of Object.keys(sellerGroups)) {
      const seller = await User.findById(sellerId);
      if (seller?.email) {
        await sendOrderNotificationToSeller(seller.email, seller.name, sellerGroups[sellerId], customerName, orderId);
      }
    }
  } catch (error) {
    console.error("Notify Sellers Error:", error);
  }
}