import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");

    if (!query) {
      return NextResponse.json({ categories: [], products: [] }, { status: 200 });
    }

    // ✅ Category matches - group karke count nikalo
    const categoryMatches = await Product.aggregate([
      {
        $match: {
          status: "approved",
          category: { $regex: query, $options: "i" },
        },
      },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      { $limit: 5 },
    ]);

    // ✅ Product name matches (category se alag)
    const products = await Product.find({
      status: "approved",
      name: { $regex: query, $options: "i" },
    })
      .select("name price image category")
      .limit(5)
      .lean();

    const categories = categoryMatches.map((c) => ({
      name: c._id,
      count: c.count,
    }));

    return NextResponse.json({ categories, products }, { status: 200 });
  } catch (error) {
    console.error("Search API Error:", error);
    return NextResponse.json({ error: "Failed to fetch search results" }, { status: 500 });
  }
}