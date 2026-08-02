"use server";

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// UPDATE PROFILE (name + address)
export async function updateProfile({ name, street, city, state, pincode }) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return { success: false, error: "Please login first." };

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!name || name.trim() === "") {
      return { success: false, error: "Name cannot be empty." };
    }

    await User.findByIdAndUpdate(decoded.userId, {
      name: name.trim(),
      address: { street, city, state, pincode },
    });

    revalidatePath("/profile");
    return { success: true, message: "Profile updated successfully!" };
  } catch (error) {
    console.error("Update Profile Error:", error);
    return { success: false, error: "Failed to update profile." };
  }
}

// CHANGE PASSWORD
export async function changeUserPassword(currentPassword, newPassword) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return { success: false, error: "Please login first." };

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: "New password must be at least 6 characters." };
    }

    const user = await User.findById(decoded.userId);
    if (!user) return { success: false, error: "User not found." };

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return { success: false, error: "Current password is incorrect." };
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return { success: true, message: "Password changed successfully!" };
  } catch (error) {
    console.error("Change Password Error:", error);
    return { success: false, error: "Failed to change password." };
  }
}

export async function trackProductView(productId) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!mongoose.Types.ObjectId.isValid(productId)) return;

    // ✅ Pehle purani entry hatao (agar hai)
    await User.findByIdAndUpdate(decoded.userId, {
      $pull: { recentlyViewed: { product: productId } },
    });

    // ✅ Ab nayi entry sabse upar daalo, list ko 15 tak limit karo
    await User.findByIdAndUpdate(decoded.userId, {
      $push: {
        recentlyViewed: {
          $each: [{ product: productId, viewedAt: new Date() }],
          $position: 0,
          $slice: 15,
        },
      },
    });
  } catch (error) {
    if (error?.digest !== "DYNAMIC_SERVER_USAGE") {
      console.error("Track View Error:", error);
    }
  }
}

// ==========================================
// GET RECENTLY VIEWED PRODUCTS (homepage par dikhane ke liye)
// ==========================================
export async function getRecentlyViewedProducts() {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return { success: true, products: [] };

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId)
      .populate({
        path: "recentlyViewed.product",
        match: { status: "approved" },
      })
      .lean();

    if (!user || !user.recentlyViewed || user.recentlyViewed.length === 0) {
      return { success: true, products: [] };
    }

    const products = user.recentlyViewed
      .filter((item) => item.product)
      .map((item) => item.product);

    // ✅ Duplicate products hatao (same _id do baar na aaye)
    const uniqueProductsMap = new Map();
    products.forEach((p) => {
      uniqueProductsMap.set(p._id.toString(), p);
    });
    const uniqueProducts = Array.from(uniqueProductsMap.values());

    const serializedProducts = JSON.parse(JSON.stringify(uniqueProducts));

    return { success: true, products: serializedProducts };
  } catch (error) {
    if (error?.digest !== "DYNAMIC_SERVER_USAGE") {
      console.error("Get Recently Viewed Error:", error);
    }
    return { success: false, products: [] };
  }
}