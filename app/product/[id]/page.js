import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { notFound } from "next/navigation";
import { ShoppingCart, Zap, Eye, Tag, ArrowLeft } from "lucide-react";
import Link from "next/link";
import ReviewSection from "@/components/store/ReviewSection";
import { trackProductView } from "@/actions/userActions";
import AddToCartButtons from "@/components/store/AddToCartButtons";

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

    const serializedReviews = product.reviews?.map(review => ({
        ...review,
        _id: review._id.toString(),
        user: review.user.toString(),
        createdAt: review.createdAt.toISOString()
    })) || [];
    return (
        <div className="min-h-screen bg-white">
            {/* Top Navigation Bar */}
            <nav className="border-b border-slate-100 bg-white sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center">
                    <Link href="/" className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition">
                        <ArrowLeft className="size-5" /> Back to Shopping
                    </Link>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">

                    {/* Left Side: Product Image Section */}
                    <div className="bg-slate-50 rounded-3xl p-8 flex items-center justify-center border border-slate-100 ">
                        <img
                            src={product.image || "https://via.placeholder.com/800"}
                            alt={product.name}
                            className="w-full h-auto object-contain drop-shadow-xl"
                        />
                    </div>

                    {/* Right Side: Product Details */}
                    <div className="flex flex-col justify-center">
                        {/* Category & Views Badge */}
                        <div className="flex items-center gap-4 mb-4">
                            <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 capitalize">
                                <Tag className="size-4" /> {product.category}
                            </span>
                            <span className="text-slate-500 text-sm flex items-center gap-1 font-medium">
                                <Eye className="size-4 text-slate-400" /> {product.views} People viewed this
                            </span>
                        </div>

                        {/* Title & Description */}
                        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                            {product.name}
                        </h1>
                        <p className="text-slate-600 mt-4 text-lg leading-relaxed">
                            {product.description}
                        </p>

                        {/* Pricing Section */}
                        <div className="mt-8 mb-8 pb-8 border-b border-slate-100">
                            <p className="text-4xl font-black text-slate-900">
                                ₹{product.price.toLocaleString("en-IN")}
                            </p>
                            <p className="text-sm text-green-600 font-semibold mt-1">Inclusive of all taxes</p>
                        </div>

                        {/* Action Buttons */}
                        <AddToCartButtons productId={product._id.toString()} />


                        {/* Trust Badges */}
                        <div className="mt-8 grid grid-cols-2 gap-4 text-sm text-slate-500">
                            <div className="flex items-center gap-2">
                                <div className="size-2 bg-green-500 rounded-full"></div> In Stock, Ready to Ship
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="size-2 bg-indigo-500 rounded-full"></div> 100% Secure Payments
                            </div>
                        </div>
                    </div>
                </div>
                <ReviewSection productId={product._id.toString()} reviews={serializedReviews} />

            </main>
        </div>
    );
}