"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addProduct } from "@/actions/productAction";
import { 
  PackagePlus, 
  Loader2, 
  ArrowLeft, 
  Image as ImageIcon, 
  IndianRupee, 
  Layers, 
  FileText, 
  Hash 
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import Link from "next/link";

export default function AddProductPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);

    try {
      const res = await addProduct(formData);
      
      if (res.success) {
        toast.success(res.message);
        e.target.reset();
        setTimeout(() => {
          router.push("/seller/products");
        }, 1500);
      } else {
        toast.error(res.error);
      }
    } catch (error) {
      toast.error("Something went wrong! Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 bg-slate-50 min-h-screen">
      <Toaster position="top-center" />
      
      {/* Header Section */}
      <div className="max-w-3xl mx-auto mb-6 sm:mb-8 flex items-start sm:items-center gap-3 sm:gap-4">
        <Link 
          href="/seller" 
          className="p-2 mt-1 sm:mt-0 bg-white text-slate-500 hover:text-indigo-600 rounded-xl shadow-sm border border-slate-200 transition shrink-0"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <PackagePlus className="text-indigo-600 size-5 sm:size-6" /> Add New Product
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">Fill in the details to list your product for approval.</p>
        </div>
      </div>

      {/* Form Section */}
      <div className="max-w-3xl mx-auto bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200">
        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          
          {/* Product Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 sm:mb-2">Product Name</label>
            <div className="relative">
              <PackagePlus className="absolute left-3.5 sm:left-4 top-3.5 size-5 text-slate-400" />
              <input
                type="text"
                name="name"
                required
                placeholder="e.g., Apple iPhone 15 Pro"
                className="w-full pl-11 sm:pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* Price */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 sm:mb-2">Price (₹)</label>
              <div className="relative">
                <IndianRupee className="absolute left-3.5 sm:left-4 top-3.5 size-5 text-slate-400" />
                <input
                  type="number"
                  name="price"
                  required
                  placeholder="999"
                  className="w-full pl-11 sm:pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 transition"
                />
              </div>
            </div>

            {/* Stock Quantity */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 sm:mb-2">Total Quantity (Stock)</label>
              <div className="relative">
                <Hash className="absolute left-3.5 sm:left-4 top-3.5 size-5 text-slate-400" />
                <input
                  type="number"
                  name="stock"
                  required
                  placeholder="e.g., 50"
                  className="w-full pl-11 sm:pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 transition"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 sm:mb-2">Category</label>
              <div className="relative">
                <Layers className="absolute left-3.5 sm:left-4 top-3.5 size-5 text-slate-400" />
                <select
                  name="category"
                  required
                  className="w-full pl-11 sm:pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 transition appearance-none"
                >
                  <option value="">Select a category</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Home">Home & Kitchen</option>
                  <option value="Beauty">Beauty & Health</option>
                  <option value="Sports">Sports</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Image URL */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 sm:mb-2">Product Image URL</label>
              <div className="relative">
                <ImageIcon className="absolute left-3.5 sm:left-4 top-3.5 size-5 text-slate-400" />
                <input
                  type="url"
                  name="image"
                  required
                  placeholder="https://example.com/image.jpg"
                  className="w-full pl-11 sm:pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 transition"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 sm:mb-2">Product Description</label>
            <div className="relative">
              <FileText className="absolute left-3.5 sm:left-4 top-3.5 size-5 text-slate-400" />
              <textarea
                name="description"
                required
                rows="4"
                placeholder="Describe your product features, dimensions, and specifications..."
                className="w-full pl-11 sm:pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 transition resize-y"
              ></textarea>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm sm:text-base font-bold py-3.5 sm:py-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 disabled:opacity-50 mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 sm:size-5 animate-spin" /> Submitting...
              </>
            ) : (
              <>
                <PackagePlus className="size-4 sm:size-5" /> Add Product for Approval
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}