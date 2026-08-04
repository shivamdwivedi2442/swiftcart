export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import ProductList from "@/components/ProductList";
import { Flame, History } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getRecentlyViewedProducts } from "@/actions/userActions";
import { cookies } from "next/headers"; // ✅ naya
import jwt from "jsonwebtoken"; // ✅ naya

export const metadata = {
  title: "SwiftCart | Shop Top Trending Products",
  description: "Find the best deals on electronics, fashion, and home accessories at SwiftCart.",
};

export default async function HomePage() {
  await connectDB();
  const rawTrendingProducts = await Product.find({ status: "approved" })
    .sort({ views: -1 })
    .limit(8)
    .lean();

  const trendingProducts = JSON.parse(JSON.stringify(rawTrendingProducts));

  const { products: recentlyViewed } = await getRecentlyViewedProducts();

  // ✅ Login status check karo
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  let isLoggedIn = false;
  if (token) {
    try {
      jwt.verify(token, process.env.JWT_SECRET);
      isLoggedIn = true;
    } catch {}
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="bg-indigo-600 py-10 sm:py-16 text-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-3 sm:mb-4 px-2">
          Welcome to SwiftCart 🚀
        </h1>
        <p className="text-indigo-100 text-sm sm:text-lg max-w-2xl mx-auto px-4">
          Discover the most loved and viewed products by our customers.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">

        <div className="flex items-center justify-between mb-6 sm:mb-10">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 flex items-center gap-1.5 sm:gap-2">
            Trending Right Now <Flame className="size-6 sm:size-8 text-orange-500 fill-orange-500 animate-pulse" />
          </h2>
        </div>

        <ProductList products={trendingProducts} isLoggedIn={isLoggedIn} />

        {recentlyViewed && recentlyViewed.length > 0 && (
          <div className="mt-12 sm:mt-20">
            <div className="flex items-center justify-between mb-6 sm:mb-10">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 flex items-center gap-1.5 sm:gap-2">
                Recently Viewed <History className="size-6 sm:size-8 text-indigo-500" />
              </h2>
            </div>
            <ProductList products={recentlyViewed} isLoggedIn={isLoggedIn} />
          </div>
        )}

      </div>
      <Footer />
    </main>
  )
}