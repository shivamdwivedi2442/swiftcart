import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";

export async function GET(req) {
  try {
    await connectDB();
    

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit")) || 8;

    const trendingProducts = await Product.find({ status: "approved" })
      .sort({ views: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ success: true, products: trendingProducts }, { status: 200 });
  } catch (error) {
    console.error("Trending API Error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch trending products" }, { status: 500 });
  }
}