"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ShoppingCart, Tag, Flame } from "lucide-react";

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
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 group flex flex-col"
                >
                    {/* Image Section */}
                    <Link href={`/product/${product._id}`} className="relative h-40 sm:h-56 overflow-hidden bg-slate-100 block">
                        <img
                            src={product.image || "https://via.placeholder.com/400"}
                            alt={product.name}
                            className="w-full h-full object-contain p-2 sm:p-4 group-hover:scale-105 transition-transform duration-500"
                        />

                        {product.views > 100 && (
                            <div className="absolute top-2 right-2 sm:top-3 sm:right-3 from-orange-500 to-red-500 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold shadow-lg flex items-center gap-1 z-10 animate-bounce">
                                <Flame className="size-2.5 sm:size-3 fill-white" /> HOT
                            </div>
                        )}

                        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-white/90 backdrop-blur-sm px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold text-slate-700 shadow-sm flex items-center gap-1">
                            <Tag className="size-2.5 sm:size-3" />
                            <span className="capitalize">{product.category}</span>
                        </div>
                    </Link>

                    {/* Details Section */}
                    <div className="p-3 sm:p-5 flex flex-col">
                        <Link href={`/product/${product._id}`}>
                            <h3 className="font-semibold text-slate-800 text-sm sm:text-lg leading-snug sm:leading-tight line-clamp-2 hover:text-indigo-600 transition-colors">
                                {product.name}
                            </h3>
                        </Link>

                        {/* Price and Add to Cart Section */}
                        <div className="mt-3 sm:mt-4 flex items-center justify-between ">
                            <div>
                                <p className="text-base sm:text-2xl font-bold text-slate-900">
                                    ₹{product.price.toLocaleString("en-IN")}
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            ))}
        </motion.div>
    );
}