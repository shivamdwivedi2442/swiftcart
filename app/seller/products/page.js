"use client";

import { useState, useEffect } from "react";
import { updateProductStock, getSellerProducts } from "@/actions/productAction";
import { Package, RefreshCw, AlertCircle, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function SellerProductsPage() {
    const [products, setProducts] = useState([
        { _id: "1", name: "Wireless Headphones", price: 999, stock: 0, image: "https://via.placeholder.com/150" },
        { _id: "2", name: "Smart Watch", price: 1499, stock: 5, image: "https://via.placeholder.com/150" }
    ]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProducts() {
            try {
                const res = await getSellerProducts();

                if (res && res.success) {
                    setProducts(res.products);
                } else {
                    toast.error(res?.error || "Failed to load products");
                }
            } catch (error) {
                console.error("Fetch Error:", error);
                toast.error("Server error! Data nahi aa paya.");
            } finally {
                setLoading(false);
            }
        }

        fetchProducts();
    }, []);

    const handleStockUpdate = async (productId, currentStock) => {
        const newStock = prompt("Enter new stock quantity:", currentStock);

        if (newStock !== null && newStock !== "" && !isNaN(newStock)) {
            const toastId = toast.loading("Updating stock...");

            const res = await updateProductStock(productId, newStock);

            if (res.success) {
                toast.success(res.message, { id: toastId });
                setProducts(products.map(p => p._id === productId ? { ...p, stock: Number(newStock) } : p));
            } else {
                toast.error(res.error, { id: toastId });
            }
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <Loader2 className="size-10 text-indigo-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 md:p-8 bg-slate-50 min-h-screen">
            <Toaster position="top-center" />
            
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Package className="text-indigo-600 size-5 sm:size-6" /> Manage My Products
            </h1>

            {products.length === 0 ? (
                <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm text-center border border-slate-200">
                    <p className="text-slate-500">You haven't added any products yet.</p>
                </div>
            ) : (
                <>
                    {/* 📱 MOBILE VIEW: Cards Layout (Hidden on medium/large screens) */}
                    <div className="grid grid-cols-1 gap-4 md:hidden">
                        {products.map((product) => (
                            <div key={product._id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-4">
                                <div className="flex items-center gap-4">
                                    <img src={product.image} alt={product.name} className="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0" />
                                    <div>
                                        <h3 className="font-bold text-slate-800 line-clamp-1">{product.name}</h3>
                                        <p className="text-slate-600 text-sm font-medium">₹{product.price}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                    <div>
                                        {product.stock > 0 ? (
                                            <span className="text-emerald-600 font-bold bg-emerald-50 px-3 py-1.5 rounded-lg text-xs">
                                                {product.stock} Units Left
                                            </span>
                                        ) : (
                                            <span className="text-red-600 font-bold bg-red-50 px-3 py-1.5 rounded-lg flex items-center gap-1 w-max text-xs">
                                                <AlertCircle className="size-3.5" /> Out of Stock
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => handleStockUpdate(product._id, product.stock)}
                                        className="flex items-center gap-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-3 py-2 rounded-xl text-xs font-bold transition-all"
                                    >
                                        <RefreshCw className="size-3.5" /> Update
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 💻 DESKTOP VIEW: Table Layout (Hidden on small screens) */}
                    <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-500 uppercase tracking-wide">
                                    <th className="p-4 sm:px-6 font-semibold">Product</th>
                                    <th className="p-4 sm:px-6 font-semibold">Price</th>
                                    <th className="p-4 sm:px-6 font-semibold">Current Stock</th>
                                    <th className="p-4 sm:px-6 font-semibold text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product) => (
                                    <tr key={product._id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                                        <td className="p-4 sm:px-6 flex items-center gap-4">
                                            <img src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover border border-slate-200" />
                                            <span className="font-semibold text-slate-800">{product.name}</span>
                                        </td>
                                        <td className="p-4 sm:px-6 text-slate-600 font-medium">₹{product.price}</td>
                                        <td className="p-4 sm:px-6">
                                            {product.stock > 0 ? (
                                                <span className="text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-full text-xs">
                                                    {product.stock} Units
                                                </span>
                                            ) : (
                                                <span className="text-red-600 font-bold bg-red-50 px-3 py-1 rounded-full flex items-center gap-1 w-max text-xs">
                                                    <AlertCircle className="size-3" /> Out of Stock
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 sm:px-6 text-right">
                                            <button
                                                onClick={() => handleStockUpdate(product._id, product.stock)}
                                                className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-all"
                                            >
                                                <RefreshCw className="size-4" /> Update Stock
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}