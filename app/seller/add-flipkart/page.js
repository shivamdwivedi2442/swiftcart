"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addProduct } from "@/actions/productAction"; 
import { 
  DownloadCloud, 
  ArrowLeft, 
  Link as LinkIcon, 
  Loader2, 
  CheckCircle,
  PackagePlus
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import Link from "next/link";

export default function AddFromFlipkartPage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scrapedData, setScrapedData] = useState(null);

  const handleScrape = (e) => {
    e.preventDefault();
    if (!url.includes("flipkart.com") && !url.includes("amazon.in")) {
      toast.error("Please enter a valid Flipkart or Amazon URL");
      return;
    }

    setIsScraping(true);
    
    setTimeout(() => {
      setScrapedData({
        name: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
        price: 29990,
        image: "https://m.media-amazon.com/images/I/51aXvjzcukL._SX522_.jpg",
        description: "Industry leading noise cancellation with two processors and 8 microphones. Up to 30-hour battery life."
      });
      setIsScraping(false);
      toast.success("Product details fetched successfully!");
    }, 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);

    try {
      const res = await addProduct(formData);
      
      if (res.success) {
        toast.success(res.message);
        setTimeout(() => {
          router.push("/seller/products");
        }, 1500);
      } else {
        toast.error(res.error);
      }
    } catch (error) {
      toast.error("Failed to add product");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 bg-slate-50 min-h-screen">
      <Toaster position="top-center" />
      
      {/* 🔹 Header */}
      <div className="max-w-3xl mx-auto mb-6 sm:mb-8 flex items-start sm:items-center gap-3 sm:gap-4">
        <Link 
          href="/seller" 
          className="p-2 mt-1 sm:mt-0 bg-white text-slate-500 hover:text-indigo-600 rounded-xl shadow-sm border border-slate-200 transition shrink-0"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <DownloadCloud className="text-indigo-600 size-5 sm:size-6" /> Import from Flipkart / Amazon
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">Paste a product link to auto-fill the details.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200">
          <form onSubmit={handleScrape} className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="relative flex-1">
              <LinkIcon className="absolute left-3.5 sm:left-4 top-3.5 size-5 text-slate-400" />
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste product link here..."
                className="w-full pl-11 sm:pl-12 pr-4 py-3 sm:py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 transition"
              />
            </div>
            <button
              type="submit"
              disabled={isScraping}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 sm:py-3.5 px-6 rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-70 whitespace-nowrap"
            >
              {isScraping ? <Loader2 className="size-5 animate-spin" /> : <DownloadCloud className="size-5" />}
              {isScraping ? "Fetching..." : "Fetch Details"}
            </button>
          </form>
        </div>

        {/* Auto-filled Form */}
        {scrapedData && (
          <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-emerald-200 relative overflow-hidden">
            
            <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] sm:text-xs font-bold px-3 sm:px-4 py-1 rounded-bl-xl flex items-center gap-1">
              <CheckCircle className="size-3" /> Auto-filled
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6 mt-3 sm:mt-2">
              
              {/* Image & Auto-filled details */}
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-center sm:items-start">
                <img 
                  src={scrapedData.image} 
                  alt="Preview" 
                  className="w-28 h-28 sm:w-32 sm:h-32 object-contain bg-slate-50 border border-slate-200 rounded-xl shrink-0"
                />
                <div className="flex-1 w-full space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 sm:mb-1">Product Name</label>
                    <input 
                      type="text" 
                      name="name" 
                      defaultValue={scrapedData.name} 
                      required 
                      className="w-full px-4 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" 
                    />
                  </div>
                  {/* Price */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 sm:mb-1">Price (₹)</label>
                    <input 
                      type="number" 
                      name="price" 
                      defaultValue={scrapedData.price} 
                      required 
                      className="w-full px-4 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" 
                    />
                  </div>
                </div>
              </div>

              {/* Hidden Fields */}
              <input type="hidden" name="image" value={scrapedData.image} />
              <input type="hidden" name="description" value={scrapedData.description} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 pt-5 sm:pt-4 border-t border-slate-100">
                {/* Category*/}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 sm:mb-1">Category <span className="text-red-500">*</span></label>
                  <select name="category" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm appearance-none focus:outline-none focus:border-indigo-600 transition">
                    <option value="">Select category...</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home">Home & Kitchen</option>
                  </select>
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 sm:mb-1">Available Quantity <span className="text-red-500">*</span></label>
                  <input type="number" name="stock" required placeholder="e.g., 20" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-600 transition" />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm sm:text-base font-bold py-3.5 sm:py-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 disabled:opacity-50 mt-2"
              >
                {isSubmitting ? <Loader2 className="size-4 sm:size-5 animate-spin" /> : <PackagePlus className="size-4 sm:size-5" />}
                {isSubmitting ? "Adding Product..." : "Confirm & Add Product"}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}