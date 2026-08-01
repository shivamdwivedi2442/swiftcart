"use server";

import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

// ADD PRODUCT (Seller product add)
export async function addProduct(formData) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return { success: false, error: "Unauthorized! Please login first." };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "seller" && decoded.role !== "admin") {
      return { success: false, error: "Access denied. Sellers only." };
    }

    const name = formData.get("name");
    const description = formData.get("description");
    const price = formData.get("price");
    const category = formData.get("category");
    const stock = formData.get("stock");
    const image = formData.get("image");

    if (!name || !price || !image || !category || !stock) {
      return { success: false, error: "Please fill all required fields" };
    }

    await Product.create({
      name,
      description,
      price: Number(price),
      category,
      stock: Number(stock),
      image,
      seller: decoded.userId,
      status: "pending",
    });

    revalidatePath("/admin/products");
    revalidatePath("/");

    return {
      success: true,
      message: "Product added successfully and sent for admin approval!"
    };

  } catch (error) {
    console.error("Add Product Error:", error);
    return { success: false, error: "Internal Server Error" };
  }
}

// UPDATE STOCK (Seller quantity update )
export async function updateProductStock(productId, newStock) {
  try {
    await connectDB();

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return { success: false, error: "Invalid Product ID (Refresh page)" };
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      { stock: Number(newStock) },
      { new: true }
    );

    if (!product) {
      return { success: false, error: "Product not found" };
    }

    revalidatePath("/seller/products");
    revalidatePath("/");

    return { success: true, message: "Stock updated successfully!" };
  } catch (error) {
    console.error("Stock Update Error:", error);
    return { success: false, error: "Failed to update stock" };
  }
}

export async function getSellerProducts() {
  try {
    await connectDB();
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return { success: false, error: "Unauthorized" };

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const products = await Product.find({ seller: decoded.userId }).lean();

    const serializedProducts = JSON.parse(JSON.stringify(products));

    return { success: true, products: serializedProducts };
  } catch (error) {
    console.error("Fetch Products Error:", error);
    return { success: false, error: "Failed to load products" };
  }
}