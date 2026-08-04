import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { notFound } from "next/navigation";
import { ShoppingCart, Zap, Eye, Tag, ArrowLeft } from "lucide-react";
import Link from "next/link";
import ReviewSection from "@/components/store/ReviewSection";
import { trackProductView } from "@/actions/userActions";
import AddToCartButtons from "@/components/store/AddToCartButtons";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function generateMetadata({ params }) {
    await connectDB();
    const { id } = await params;
    const product = await Product.findById(id).lean();

    if (!product) return { title: "Product Not Found" };
    return {
        title: `${product.name} | SwiftCart`,
        description: product.description,
    };
}

export default async function ProductDetailPage({ params }) {
    const { id } = await params;
    await connectDB();

    const product = await Product.findByIdAndUpdate(
        id,
        { $inc: { views: 1 } },
        { new: true }
    ).lean();
    if (!product || product.status !== "approved") {
        notFound();
    }

    await trackProductView(id);
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    let isLoggedIn = false;
    if (token) {
        try {
            jwt.verify(token, process.env.JWT_SECRET);
            isLoggedIn = true;
        } catch { }
    }

    const serializedReviews = product.reviews?.map(review => ({
        ...review,
        _id: review._id.toString(),
        user: review.user.toString(),
        createdAt: review.createdAt.toISOString()
    })) || [];

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Top Navigation Bar */}
            <nav className="border-b border-slate-100 bg-white sticky top-0 z-10 backdrop-blur-md ">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center">
                    <Link href="/" className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition font-medium text-sm">
                        <ArrowLeft className="size-4" /> Back to Shopping
                    </Link>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 py-6 md:py-10">
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">

                        {/* Left Side: Product Image Section */}
                        <div className="relative">
                            <div className=" rounded-3xl p-10 flex items-center justify-center border border-slate-100 aspect-square sticky top-24">
                                <img
                                    src={product.image || "https://via.placeholder.com/800"}
                                    alt={product.name}
                                    className="w-full h-full object-contain drop-shadow-2xl"
                                />
                                {product.views > 100 && (
                                    <div className="absolute top-5 right-5  text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
                                        🔥 Trending
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Side: Product Details */}
                        <div className="flex flex-col justify-center">
                            {/* Category & Views Badge */}
                            <div className="flex items-center gap-3 mb-4">
                                <span className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 capitalize">
                                    <Tag className="size-3.5" /> {product.category}
                                </span>
                            </div>

                            {/* Title & Description */}
                            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                                {product.name}
                            </h1>
                            <p className="text-slate-500 mt-3 text-sm md:text-base leading-relaxed line-clamp-4">
                                {product.description}
                            </p>

                            {/* Pricing Section */}
                            <div className="mt-6 mb-6 pb-6 border-b border-slate-100">
                                <div className="flex items-baseline gap-2">
                                    <p className="text-3xl md:text-4xl font-black text-slate-900">
                                        ₹{product.price.toLocaleString("en-IN")}
                                    </p>
                                </div>
                                <p className="text-xs text-emerald-600 font-semibold mt-1.5 flex items-center gap-1">
                                    <span className="size-1.5 bg-emerald-500 rounded-full"></span> Inclusive of all taxes
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <AddToCartButtons productId={product._id.toString()} isLoggedIn={isLoggedIn} />

                            {/* Trust Badges */}
                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2.5 text-xs text-slate-600 font-medium">
                                    <div className="size-1.5 bg-green-500 rounded-full shrink-0"></div> In Stock, Ready to Ship
                                </div>
                                <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2.5 text-xs text-slate-600 font-medium">
                                    <div className="size-1.5 bg-indigo-500 rounded-full shrink-0"></div> 100% Secure Payments
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-10 mt-6">
                    <ReviewSection productId={product._id.toString()} reviews={serializedReviews} />
                </div>
            </main>
        </div>
    );
}