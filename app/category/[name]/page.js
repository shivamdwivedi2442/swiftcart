import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import ProductList from "@/components/ProductList";
import Navbar from "@/components/Navbar";
import { Tag } from "lucide-react";

export default async function CategoryPage({ params }) {
  const { name } = await params;
  const categoryName = decodeURIComponent(name);

  await connectDB();

  const rawProducts = await Product.find({
    status: "approved",
    category: { $regex: `^${categoryName}$`, $options: "i" },
  }).lean();

  const products = JSON.parse(JSON.stringify(rawProducts));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
            <Tag className="size-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 capitalize">{categoryName}</h1>
            <p className="text-sm text-slate-500">{products.length} product{products.length !== 1 ? "s" : ""} found</p>
          </div>
        </div>

        <ProductList products={products} />
      </div>
    </div>
  );
}