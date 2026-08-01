"use server";

import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { revalidatePath } from "next/cache";

export async function updateOrderStatus(orderId, newStatus) {
  try {
    await connectDB();
    
    await Order.findByIdAndUpdate(orderId, { status: newStatus });
    
    revalidatePath("/seller/orders");
    
    return { success: true, message: `Order marked as ${newStatus}!` };
  } catch (error) {
    console.error("Status Update Error:", error);
    return { success: false, error: "Failed to update status" };
  }
}