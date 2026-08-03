"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ShoppingCart, Tag, Flame } from "lucide-react";
import AddToCartButtonsonly from "@/components/store/AddToCartButtonsonly";

export default function ProductList({ products }) {
    if (!products || products.length === 0) {
        return (
            <div className="text-center py-20">
                <p className="text-slate-500 text-lg">No products available right now. Check back later!</p>
            </div>
        );
    }

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6"
        >
            {products.map((product) => (
                <motion.div
                    key={product._id}
                    variants={item}
                    whileHover={{ y: -6 }}
                    className="bg-white rounded-3xl overflow-hidden border border-slate-100 hover:shadow-xl hover:border-indigo-100 transition-all duration-300 group flex flex-col"
                >
                    {/* Image Section */}
                    <Link href={`/product/${product._id}`} className="relative aspect-square overflow-hidden">
                        <img
                            src={product.image || "https://via.placeholder.com/400"}
                            alt={product.name}
                            className="w-full h-full object-contain p-6 group-hover:scale-110 transition-transform duration-500 ease-out"
                        />

                        {product.views > 100 && (
                            <div className="absolute top-3 right-3 text-white px-2.5 py-1 rounded-full text-[10px] font-bold shadow-lg flex items-center gap-1 z-10">
                                <Flame className="size-3 fill-white" /> HOT
                            </div>
                        )}

                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-600 shadow-sm flex items-center gap-1">
                            <Tag className="size-2.5" />
                            <span className="capitalize">{product.category}</span>
                        </div>
                    </Link>

                    {/* Details Section */}
                    <div className="p-4 flex flex-col flex-grow">
                        <Link href={`/product/${product._id}`}>
                            <h3 className="font-semibold text-slate-800 text-sm leading-snug line-clamp-2 hover:text-indigo-600 transition-colors">
                                {product.name}
                            </h3>
                        </Link>

                        {/* ✅ mt-auto - isse yeh hissa hamesha card ke bottom par chipak jayega */}
                        <div className="mt-auto pt-3 flex items-end justify-between">
                            <div>
                                <p className=" font-extrabold text-slate-900">
                                    ₹{product.price.toLocaleString("en-IN")}
                                </p>
                            </div>

                            
                            <AddToCartButtonsonly productId={product._id.toString()} />
                        </div>
                    </div>
                </motion.div>
            ))}
        </motion.div>
    );
}