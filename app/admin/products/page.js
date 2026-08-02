export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import PendingProductsTable from "@/components/admin/PendingProductsTable";
import { PackageCheck } from "lucide-react";

export default async function AdminProductsPage() {
  await connectDB();

  const products = await Product.find({ status: { $ne: "approved" } })
    .sort({ createdAt: -1 })
    .lean();

  const serializedProducts = JSON.parse(JSON.stringify(products));

  return (
    <div className="min-h-screen bg-slate-50 p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
            <PackageCheck className="size-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Product Approvals</h1>
            <p className="text-sm text-slate-500">Review and approve vendor products</p>
          </div>
        </div>
      </div>

      {/* Table Component */}
      <PendingProductsTable products={serializedProducts} />
    </div>
  );
}