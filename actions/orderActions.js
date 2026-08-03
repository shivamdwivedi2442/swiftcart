"use server";

import { connectDB } from "@/lib/db";
import Product from "@/models/Product"; // <-- Ye line sabse zyada zaroori hai!
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { sendOrderNotificationToSeller } from "@/lib/sendEmail"; // ✅ top पर जोड़ें
import User from "@/models/User";
import { markCouponUsed } from "@/actions/couponActions";

async function getUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.userId;
  } catch {
    return null;
  }
}

// ==========================================
// PLACE COD ORDER
// ==========================================

export async function placeCODOrder({ address, couponCode, discount }) {
  try {
    await connectDB();
    const userId = await getUserId();
    if (!userId) return { success: false, error: "Please login first." };

    if (!address?.street || !address?.city || !address?.state || !address?.pincode) {
      return { success: false, error: "Please provide complete address." };
    }

    const cart = await Cart.findOne({ user: userId }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      return { success: false, error: "Your cart is empty." };
    }

    // ✅ Order place hone se pehle coupon ko "used" mark karo (agar coupon use ho raha hai)
    if (couponCode) {
      const couponResult = await markCouponUsed(couponCode, userId);
      if (!couponResult.success) {
        return { success: false, error: couponResult.error };
      }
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

    const customer = await User.findById(userId);

    const order = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress: address,
      subtotal,
      discount: finalDiscount,
      couponCode: couponCode || null,
      totalAmount,
      paymentMethod: "COD",
      paymentStatus: "Pending",
      status: "Processing",
    });

    cart.items = [];
    await cart.save();

    await notifySellers(orderItems, customer.name, order._id);

    revalidatePath("/orders");
    return { success: true, orderId: order._id.toString() };
  } catch (error) {
    console.error("Place COD Order Error:", error);
    return { success: false, error: "Failed to place order." };
  }
}

// ✅ Naya helper function - seller-wise group karke email bhejo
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

// ==========================================
// GET USER'S OWN ORDERS (Customer)
// ==========================================
export async function getUserOrders() {
  try {
    await connectDB();
    const userId = await getUserId();
    if (!userId) return { success: false, orders: [] };

    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).lean();
    return { success: true, orders: JSON.parse(JSON.stringify(orders)) };
  } catch (error) {
    return { success: false, orders: [] };
  }
}

// ==========================================
// GET SELLER'S ORDERS (FINAL FIX)
// ==========================================
export async function getSellerOrders() {
  try {
    await connectDB();
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return { success: false, orders: [] };

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "seller" && decoded.role !== "admin") {
      return { success: false, orders: [] };
    }

    const sellerId = decoded.userId;

    // NEXT.JS BUG FIX: Hum explicitly 'Product' model pass kar rahe hain populate ke andar
    const allOrders = await Order.find()
      .populate({
        path: "items.product",
        model: Product // String nahi, direct Model pass kiya hai
      })
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    const sellerOrders = allOrders
      .map((order) => {
        const myItems = order.items.filter((item) => {
          // Agar product delete ho gaya hai ya populate fail hua, toh ignore
          if (!item.product) return false;

          // Check if product's seller matches the logged-in seller
          return item.product.seller?.toString() === sellerId.toString();
        });

        // Agar is order mein is seller ka koi item nahi hai, toh order hata do
        if (myItems.length === 0) return null;

        return {
          _id: order._id,
          customerName: order.user?.name || "Unknown",
          customerEmail: order.user?.email || "",
          items: myItems,
          shippingAddress: order.shippingAddress,
          status: order.status,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          createdAt: order.createdAt,
        };
      })
      .filter(Boolean); // null values hatae ga

    return { success: true, orders: JSON.parse(JSON.stringify(sellerOrders)) };
  } catch (error) {
    console.error("Get Seller Orders Error:", error);
    return { success: false, orders: [] };
  }
}

// ==========================================
// GET ALL ORDERS (Admin only - full visibility)
// ==========================================
export async function getAllOrdersAdmin() {
  try {
    await connectDB();
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return { success: false, orders: [] };

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin" && decoded.role !== "superadmin") {
      return { success: false, orders: [] };
    }

    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return { success: true, orders: JSON.parse(JSON.stringify(orders)) };
  } catch (error) {
    return { success: false, orders: [] };
  }
  }

// ==========================================
// UPDATE ORDER STATUS (Seller ya Admin)
// ==========================================
export async function updateOrderStatus(orderId, newStatus) {
  try {
    await connectDB();
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return { success: false, error: "Please login first." };

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "seller" && decoded.role !== "admin" && decoded.role !== "superadmin") {
      return { success: false, error: "Access denied." };
    }

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return { success: false, error: "Invalid order ID." };
    }

    if (!["Processing", "Packed", "Out for Delivery", "Delivered", "Cancelled"].includes(newStatus)) {
      return { success: false, error: "Invalid status." };
    }

    const order = await Order.findByIdAndUpdate(orderId, { status: newStatus }, { new: true });
    if (!order) return { success: false, error: "Order not found." };

    revalidatePath("/seller/orders");
    revalidatePath("/admin/orders");
    revalidatePath("/orders");

    return { success: true, message: `Order marked as ${newStatus}!` };
  } catch (error) {
    return { success: false, error: "Failed to update order status." };
  }
}