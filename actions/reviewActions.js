"use server";

import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import User from "@/models/User";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { revalidatePath } from "next/cache";

export async function submitReview(productId, rating, comment) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return { success: false, error: "Please login to submit a review." };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) return { success: false, error: "User not found." };

    const product = await Product.findById(productId);
    if (!product) return { success: false, error: "Product not found." };

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === user._id.toString()
    );

    if (alreadyReviewed) {
      return { success: false, error: "You have already reviewed this product." };
    }

    const review = {
      user: user._id,
      name: user.name,
      rating: Number(rating),
      comment,
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;

    product.rating =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length;

    await product.save();

    revalidatePath(`/product/${productId}`);

    return { success: true, message: "Review submitted successfully!" };
  } catch (error) {
    console.error("Review Error:", error);
    return { success: false, error: "Something went wrong." };
  }
}