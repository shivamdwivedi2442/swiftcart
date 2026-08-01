"use server";

import { connectDB } from "@/lib/db";
import Cart from "@/models/Cart";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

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

// ADD TO CART
export async function addToCart(productId, quantity = 1) {
  try {
    await connectDB();
    const userId = await getUserId();

    if (!userId) {
      return { success: false, error: "Please login to add items to cart." };
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return { success: false, error: "Invalid product." };
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({ user: userId, items: [{ product: productId, quantity }] });
    } else {
      const existingItem = cart.items.find(
        (item) => item.product.toString() === productId
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.items.push({ product: productId, quantity });
      }
      await cart.save();
    }

    revalidatePath("/cart");

    return { success: true, message: "Added to cart!" };
  } catch (error) {
    console.error("Add To Cart Error:", error);
    return { success: false, error: "Failed to add to cart." };
  }
}

// GET CART (with populated product details)
export async function getCart() {
  try {
    await connectDB();
    const userId = await getUserId();

    if (!userId) {
      return { success: true, items: [] };
    }

    const cart = await Cart.findOne({ user: userId }).populate("items.product").lean();

    if (!cart || !cart.items || cart.items.length === 0) {
      return { success: true, items: [] };
    }

    const validItems = cart.items.filter((item) => item.product);
    const serializedItems = JSON.parse(JSON.stringify(validItems));

    return { success: true, items: serializedItems };
  } catch (error) {
    console.error("Get Cart Error:", error);
    return { success: false, items: [] };
  }
}

// UPDATE QUANTITY
export async function updateCartQuantity(productId, quantity) {
  try {
    await connectDB();
    const userId = await getUserId();
    if (!userId) return { success: false, error: "Please login first." };

    if (quantity < 1) {
      return { success: false, error: "Quantity must be at least 1." };
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return { success: false, error: "Cart not found." };

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) return { success: false, error: "Item not in cart." };

    item.quantity = quantity;
    await cart.save();

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    console.error("Update Quantity Error:", error);
    return { success: false, error: "Failed to update quantity." };
  }
}

// REMOVE FROM CART
export async function removeFromCart(productId) {
  try {
    await connectDB();
    const userId = await getUserId();
    if (!userId) return { success: false, error: "Please login first." };

    await Cart.findOneAndUpdate(
      { user: userId },
      { $pull: { items: { product: productId } } }
    );

    revalidatePath("/cart");
    return { success: true, message: "Item removed from cart." };
  } catch (error) {
    console.error("Remove From Cart Error:", error);
    return { success: false, error: "Failed to remove item." };
  }
}
// GET QUANTITY OF A SPECIFIC PRODUCT IN CART
export async function getProductCartQuantity(productId) {
  try {
    await connectDB();
    const userId = await getUserId();
    if (!userId) return 0;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return 0;

    const item = cart.items.find((i) => i.product.toString() === productId);
    return item ? item.quantity : 0;
  } catch (error) {
    console.error("Get Product Cart Quantity Error:", error);
    return 0;
  }
}