"use server";

import { connectDB } from "@/lib/db";
import Coupon from "@/models/Coupon";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

async function getRole() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.role;
  } catch {
    return null;
  }
}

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
// CREATE COUPON (Admin only)
// ==========================================
export async function createCoupon({ code, discountType, discountValue, minOrderValue, maxDiscount, expiryDate, usageLimit, firstOrderOnly }) {
  try {
    await connectDB();
    const role = await getRole();
    if (role !== "admin" && role !== "superadmin") {
      return { success: false, error: "Access denied. Admins only." };
    }

    if (!code || !discountType || !discountValue) {
      return { success: false, error: "Please fill all required fields." };
    }

    if (discountType === "percent" && (discountValue < 1 || discountValue > 100)) {
      return { success: false, error: "Percent discount must be between 1 and 100." };
    }

    const existing = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (existing) {
      return { success: false, error: "Coupon code already exists." };
    }

    await Coupon.create({
      code: code.toUpperCase().trim(),
      discountType,
      discountValue: Number(discountValue),
      minOrderValue: Number(minOrderValue) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      usageLimit: usageLimit ? Number(usageLimit) : null,
      firstOrderOnly: !!firstOrderOnly,
    });

    revalidatePath("/admin/coupons");
    return { success: true, message: "Coupon created successfully!" };
  } catch (error) {
    console.error("Create Coupon Error:", error);
    return { success: false, error: "Failed to create coupon." };
  }
}

// ==========================================
// GET ALL COUPONS (Admin only)
// ==========================================
export async function getAllCoupons() {
  try {
    await connectDB();
    const role = await getRole();
    if (role !== "admin" && role !== "superadmin") {
      return { success: false, coupons: [] };
    }

    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return { success: true, coupons: JSON.parse(JSON.stringify(coupons)) };
  } catch (error) {
    console.error("Get Coupons Error:", error);
    return { success: false, coupons: [] };
  }
}

// ==========================================
// TOGGLE COUPON ACTIVE/INACTIVE (Admin only)
// ==========================================
export async function toggleCouponStatus(couponId) {
  try {
    await connectDB();
    const role = await getRole();
    if (role !== "admin" && role !== "superadmin") {
      return { success: false, error: "Access denied." };
    }

    const coupon = await Coupon.findById(couponId);
    if (!coupon) return { success: false, error: "Coupon not found." };

    coupon.isActive = !coupon.isActive;
    await coupon.save();

    revalidatePath("/admin/coupons");
    return { success: true, message: `Coupon ${coupon.isActive ? "activated" : "deactivated"}!` };
  } catch (error) {
    console.error("Toggle Coupon Error:", error);
    return { success: false, error: "Failed to update coupon." };
  }
}

// ==========================================
// DELETE COUPON (Admin only)
// ==========================================
export async function deleteCoupon(couponId) {
  try {
    await connectDB();
    const role = await getRole();
    if (role !== "admin" && role !== "superadmin") {
      return { success: false, error: "Access denied." };
    }

    await Coupon.findByIdAndDelete(couponId);
    revalidatePath("/admin/coupons");
    return { success: true, message: "Coupon deleted." };
  } catch (error) {
    console.error("Delete Coupon Error:", error);
    return { success: false, error: "Failed to delete coupon." };
  }
}

// ==========================================
// APPLY COUPON (sirf preview - usage yahan mark NAHI hoga)
// ==========================================
export async function applyCoupon(code, cartTotal) {
  try {
    await connectDB();

    const userId = await getUserId();
    if (!userId) {
      return { success: false, error: "Please login to apply a coupon." };
    }

    if (!code || code.trim() === "") {
      return { success: false, error: "Please enter a coupon code." };
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });

    if (!coupon) {
      return { success: false, error: "Invalid coupon code." };
    }

    if (!coupon.isActive) {
      return { success: false, error: "This coupon is no longer active." };
    }

    if (coupon.expiryDate && new Date() > coupon.expiryDate) {
      return { success: false, error: "This coupon has expired." };
    }

    if (cartTotal < coupon.minOrderValue) {
      return {
        success: false,
        error: `Add items worth ₹${coupon.minOrderValue - cartTotal} more to use this coupon (min order ₹${coupon.minOrderValue}).`,
      };
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return { success: false, error: "This coupon has reached its usage limit." };
    }

    const alreadyUsed = coupon.usedBy.some((id) => id.toString() === userId);
    if (alreadyUsed) {
      return { success: false, error: "You have already used this coupon." };
    }

    if (coupon.firstOrderOnly) {
      try {
        const Order = mongoose.models.Order;
        if (Order) {
          const orderCount = await Order.countDocuments({ user: userId });
          if (orderCount > 0) {
            return { success: false, error: "This coupon is valid only for your first order." };
          }
        }
      } catch (err) {
        // Order model abhi nahi bana - is case mein sabko first-order maan lo
      }
    }

    let discount = 0;
    if (coupon.discountType === "percent") {
      discount = (cartTotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.discountValue;
    }

    discount = Math.min(discount, cartTotal);

    // ✅ Yahan koi usage marking nahi - sirf preview return kar rahe hain
    return {
      success: true,
      message: `Coupon applied! You saved ₹${Math.round(discount)}`,
      discount: Math.round(discount),
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
    };
  } catch (error) {
    console.error("Apply Coupon Error:", error);
    return { success: false, error: "Failed to apply coupon." };
  }
}

// ==========================================
// MARK COUPON AS USED (sirf order place hone par call hoga)
// ==========================================
export async function markCouponUsed(code, userId) {
  try {
    await connectDB();
    if (!code) return { success: true }; // koi coupon use hi nahi hua

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (!coupon) return { success: false, error: "Coupon no longer exists." };

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return { success: false, error: "This coupon has reached its usage limit." };
    }

    const alreadyUsed = coupon.usedBy.some((id) => id.toString() === userId.toString());
    if (alreadyUsed) {
      return { success: false, error: "You have already used this coupon." };
    }

    coupon.usedCount += 1;
    coupon.usedBy.push(userId);
    await coupon.save();

    return { success: true };
  } catch (error) {
    console.error("Mark Coupon Used Error:", error);
    return { success: false, error: "Failed to apply coupon usage." };
  }
}