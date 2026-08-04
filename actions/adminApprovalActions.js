"use server";

import { connectDB } from "@/lib/db";
import { sendApprovalEmail } from "@/lib/sendEmail"; // ✅ top par
import User from "@/models/User";
import DeliveryPartner from "@/models/DeliveryPartner";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { revalidatePath } from "next/cache";
import crypto from "crypto";
import mongoose from "mongoose";

async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin" && decoded.role !== "superadmin") return null;
    return decoded;
  } catch {
    return null;
  }
}

function generate8DigitCode() {
  return crypto.randomInt(10000000, 99999999).toString(); // 8-digit number
}

// ==========================================
// SELLER APPROVAL
// ==========================================
export async function getPendingSellers() {
  try {
    await connectDB();
    const admin = await requireAdmin();
    if (!admin) return { success: false, partners: [] };

    const sellers = await User.find({ accountStatus: "pending", isVerified: true }).lean();
    return { success: true, sellers: JSON.parse(JSON.stringify(sellers)) };
  } catch (error) {
    console.error("Get Pending Sellers Error:", error);
    return { success: false, partners: [] };
  }
}


export async function approveSeller(sellerId) {
  try {
    await connectDB();
    const admin = await requireAdmin();
    if (!admin) return { success: false, error: "Access denied." };

    const seller = await User.findById(sellerId);
    if (!seller) return { success: false, error: "Seller not found." };

    const activationCode = generate8DigitCode();
    const expiryDate = new Date(Date.now() + 24 * 60 * 60 * 1000); 

    // 🔥 ULTIMATE FIX: Mongoose ko bypass karke direct MongoDB me update
    await User.collection.updateOne(
      { _id: new mongoose.Types.ObjectId(sellerId) },
      {
        $set: {
          accountStatus: "active",
          activationCode: activationCode,
          activationCodeExpiry: expiryDate
        }
      }
    );

    const { sendApprovalEmail } = await import("@/lib/sendEmail");
    await sendApprovalEmail(seller.email, seller.name, activationCode, "seller");

    revalidatePath("/admin/approvals");
    return { success: true, message: `Seller approved! Activation email sent.` };
  } catch (error) {
    console.error("Approve Seller Error:", error);
    return { success: false, error: "Failed to approve seller." };
  }
}

export async function rejectSeller(sellerId) {
  try {
    await connectDB();
    const admin = await requireAdmin();
    if (!admin) return { success: false, error: "Access denied." };

    await User.findByIdAndDelete(sellerId);
    revalidatePath("/admin/approvals");
    return { success: true, message: "Seller request rejected." };
  } catch (error) {
    console.error("Reject Seller Error:", error);
    return { success: false, error: "Failed to reject." };
  }
}

// ==========================================
// DELIVERY PARTNER APPROVAL
// ==========================================
export async function getPendingDeliveryPartners() {
  try {
    await connectDB();
    const admin = await requireAdmin();
    if (!admin) return { success: false, partners: [] };

    const partners = await DeliveryPartner.find({ accountStatus: "pending", isVerified: true }).lean();
    return { success: true, partners: JSON.parse(JSON.stringify(partners)) };
  } catch (error) {
    console.error("Get Pending Delivery Partners Error:", error);
    return { success: false, partners: [] };
  }
}

export async function approveDeliveryPartner(partnerId) {
  try {
    await connectDB();
    const admin = await requireAdmin();
    if (!admin) return { success: false, error: "Access denied." };

    const partner = await DeliveryPartner.findById(partnerId);
    if (!partner) return { success: false, error: "Partner not found." };

    const activationCode = generate8DigitCode();
    partner.accountStatus = "active";
    partner.activationCode = activationCode;
    partner.activationCodeExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await partner.save();

    const { sendApprovalEmail } = await import("@/lib/sendEmail");
    await sendApprovalEmail(partner.email, partner.name, activationCode, "delivery");

    revalidatePath("/admin/approvals");
    return { success: true, message: `Delivery partner approved! Activation email sent.` };
  } catch (error) {
    console.error("Approve Delivery Partner Error:", error);
    return { success: false, error: "Failed to approve." };
  }
}

export async function rejectDeliveryPartner(partnerId) {
  try {
    await connectDB();
    const admin = await requireAdmin();
    if (!admin) return { success: false, error: "Access denied." };

    await DeliveryPartner.findByIdAndDelete(partnerId);
    revalidatePath("/admin/approvals");
    return { success: true, message: "Delivery partner request rejected." };
  } catch (error) {
    console.error("Reject Delivery Partner Error:", error);
    return { success: false, error: "Failed to reject." };
  }
}