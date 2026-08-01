import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { scrapeFlipkartProduct } from "@/lib/scraper";

export async function POST(req) {
  try {
    await connectDB();

    const token = cookies().get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const body = await req.json();
    let { title, description, price, category, flipkartUrl, images } = body;

    if (flipkartUrl) {
      const scrapedData = await scrapeFlipkartProduct(flipkartUrl);

      title = title || scrapedData.title;
      description = description || scrapedData.description;
      price = price || scrapedData.price;
      images = images?.length ? images : scrapedData.images;
    }

    if (!title || !price || !category) {
      return NextResponse.json({ error: "Title, Price, and Category are required." }, { status: 400 });
    }

    const status = decoded.role === "superadmin" ? "approved" : "pending";

    const newProduct = await Product.create({
      title,
      description,
      price,
      category,
      images,
      flipkartUrl,
      sellerId: decoded.userId,
      status,
    });

    return NextResponse.json({ 
      message: "Product added successfully!", 
      product: newProduct 
    }, { status: 201 });

  } catch (error) {
    console.error("Add Product Error:", error);
    return NextResponse.json({ error: error.message || "Failed to add product" }, { status: 500 });
  }
}