"use client";

import { useState } from "react";
import { updateProductStatus, approveAllProducts } from "@/actions/adminActions";
import { CheckCircle, XCircle, Loader2, Package, CheckCheck } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function PendingProductsTable({ products }) {
  const [loadingId, setLoadingId] = useState(null);
  const [approvingAll, setApprovingAll] = useState(false);
  const router = useRouter();

  const handleAction = async (productId, status) => {
    setLoadingId(productId);
    const toastId = toast.loading(`Marking as ${status}...`);

    try {
      const res = await updateProductStatus(productId, status);

      if (res.success) {
        toast.success(res.message, { id: toastId });
        router.refresh();
      } else {
        toast.error(res.error, { id: toastId });
      }
    } catch (error) {
      toast.error("Something went wrong!", { id: toastId });
    } finally {
      setLoadingId(null);
    }
  };

  const handleApproveAll = async () => {
    setApprovingAll(true);
    const toastId = toast.loading("Approving all products...");

    try {
      const res = await approveAllProducts();
      if (res.success) {
        toast.success(res.message, { id: toastId });
        router.refresh();
      } else {
        toast.error(res.error, { id: toastId });
      }
    } catch (error) {
      toast.error("Something went wrong!", { id: toastId });
    } finally {
      setApprovingAll(false);
    }
  };

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-12 text-center space-y-3">
        <Package className="size-12 text-slate-300 mx-auto" />
        <h3 className="font-bold text-slate-800 text-lg">No Pending Products</h3>
        <p className="text-sm text-slate-400">All products have been reviewed and processed.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      <Toaster position="top-center" />

      {/* Header with Approve All */}
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <h3 className="font-bold text-slate-800 text-sm">
          {products.length} Product{products.length !== 1 ? "s" : ""} Pending
        </h3>
        <button
          onClick={handleApproveAll}
          disabled={approvingAll}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition disabled:opacity-50"
        >
          {approvingAll ? <Loader2 className="size-4 animate-spin" /> : <CheckCheck className="size-4" />}
          Approve All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 text-xs uppercase font-semibold">
              <th className="p-5">Product Name</th>
              <th className="p-5">Category</th>
              <th className="p-5">Price</th>
              <th className="p-5">Status</th>
              <th className="p-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
            {products.map((product) => (
              <tr key={product._id} className="hover:bg-slate-50/50 transition">
                <td className="p-5 font-bold text-slate-900">{product.name}</td>
                <td className="p-5">{product.category || "General"}</td>
                <td className="p-5 font-semibold text-slate-900">₹{product.price}</td>
                <td className="p-5">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    product.status === 'approved' 
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                      : product.status === 'rejected'
                      ? 'bg-red-50 text-red-600 border border-red-100'
                      : 'bg-amber-50 text-amber-600 border border-amber-100'
                  }`}>
                    {product.status || "Pending"}
                  </span>
                </td>
                <td className="p-5 text-right space-x-2">
                  <button
                    onClick={() => handleAction(product._id, "approved")}
                    disabled={loadingId === product._id}
                    className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white px-4 py-2 rounded-xl font-bold text-xs transition shadow-sm disabled:opacity-50"
                  >
                    {loadingId === product._id ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle className="size-3.5" />}
                    Approve
                  </button>
                  <button
                    onClick={() => handleAction(product._id, "rejected")}
                    disabled={loadingId === product._id}
                    className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white px-4 py-2 rounded-xl font-bold text-xs transition shadow-sm disabled:opacity-50"
                  >
                    {loadingId === product._id ? <Loader2 className="size-3.5 animate-spin" /> : <XCircle className="size-3.5" />}
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}