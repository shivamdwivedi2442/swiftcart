import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Product from "@/models/Product";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectDB();

    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const pendingProducts = await Product.countDocuments({ status: "pending" });

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers,
        totalProducts,
        pendingProducts,
        revenue: 45200,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Error fetching stats" },
      { status: 500 }
    );
  }
}