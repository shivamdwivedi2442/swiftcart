"use server";

import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

export async function addProduct(formData) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return { success: false, error: "Unauthorized! Please login first." };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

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

// UPDATE PRODUCT STATUS (Admin approve/reject)
export async function updateProductStatus(productId, status) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return { success: false, error: "Unauthorized! Please login first." };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return { success: false, error: "Access denied. Admins only." };
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return { success: false, error: "Invalid Product ID" };
    }

    if (!["approved", "rejected"].includes(status)) {
      return { success: false, error: "Invalid status value" };
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      { status },
      { new: true }
    );

    if (!product) {
      return { success: false, error: "Product not found" };
    }

    revalidatePath("/admin/products");
    revalidatePath("/");

    return {
      success: true,
      message: `Product ${status} successfully!`
    };

  } catch (error) {
    console.error("Update Product Status Error:", error);
    return { success: false, error: "Failed to update status" };
  }
}

// APPROVE ALL PENDING PRODUCTS
export async function approveAllProducts() {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return { success: false, error: "Unauthorized! Please login first." };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return { success: false, error: "Access denied. Admins only." };
    }

    await Product.updateMany(
      { status: "pending" },
      { $set: { status: "approved" } }
    );

    revalidatePath("/admin/products");
    revalidatePath("/");

    return { success: true, message: "All pending products approved!" };
  } catch (error) {
    console.error("Approve All Error:", error);
    return { success: false, error: "Failed to approve all products" };
  }
}