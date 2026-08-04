"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Zap, Loader2, Minus, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { addToCart, updateCartQuantity, removeFromCart, getProductCartQuantity } from "@/actions/cartActions";

export default function AddToCartButtons({ productId, isLoggedIn }) {
    const [quantity, setQuantity] = useState(0);
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(true);
    const router = useRouter();

    useEffect(() => {
        async function fetchQuantity() {
            if (!isLoggedIn) {
                setChecking(false);
                return;
            }
            const qty = await getProductCartQuantity(productId);
            setQuantity(qty);
            setChecking(false);
        }
        fetchQuantity();
    }, [productId, isLoggedIn]);

    const requireLogin = () => {
        router.push(`/auth?redirect=/product/${productId}`);
    };

    const handleAddToCart = async () => {
        if (!isLoggedIn) return requireLogin();
        setLoading(true);
        const toastId = toast.loading("Adding to cart...");
        try {
            const res = await addToCart(productId, 1);
            if (res.success) {
                toast.success(res.message, { id: toastId });
                setQuantity(1);
            } else {
                toast.error(res.error, { id: toastId });
            }
        } catch (error) {
            toast.error("Something went wrong!", { id: toastId });
        } finally {
            setLoading(false);
        }
    };

    const handleIncrease = async () => {
        if (!isLoggedIn) return requireLogin();
        setLoading(true);
        const newQty = quantity + 1;
        const res = await updateCartQuantity(productId, newQty);
        if (res.success) {
            setQuantity(newQty);
        } else {
            toast.error(res.error);
        }
        setLoading(false);
    };

    const handleDecrease = async () => {
        if (!isLoggedIn) return requireLogin();
        setLoading(true);
        const newQty = quantity - 1;

        if (newQty <= 0) {
            const res = await removeFromCart(productId);
            if (res.success) {
                setQuantity(0);
                toast.success("Removed from cart");
            } else {
                toast.error(res.error);
            }
        } else {
            const res = await updateCartQuantity(productId, newQty);
            if (res.success) {
                setQuantity(newQty);
            } else {
                toast.error(res.error);
            }
        }
        setLoading(false);
    };

    const handleBuyNow = async () => {
        if (!isLoggedIn) return requireLogin();
        setLoading(true);
        const toastId = toast.loading("Processing...");
        try {
            const res = await addToCart(productId, quantity > 0 ? quantity : 1);
            if (res.success) {
                toast.success("Taking you to checkout...", { id: toastId });
                router.push("/checkout");
            } else {
                toast.error(res.error, { id: toastId });
            }
        } catch (error) {
            toast.error("Something went wrong!", { id: toastId });
        } finally {
            setLoading(false);
        }
    };

    if (checking) {
        return (
            <div className="h-14 flex items-center">
                <Loader2 className="size-5 animate-spin text-slate-400" />
            </div>
        );
    }

    return (
        <div className="flex flex-col sm:flex-row gap-4">
            {quantity > 0 ? (
                <div className="flex-1 flex items-center justify-between bg-indigo-50 border-2 border-indigo-600 rounded-xl p-2">
                    <button onClick={handleDecrease} disabled={loading} className="p-3 text-indigo-600 hover:bg-indigo-100 rounded-lg transition disabled:opacity-50">
                        <Minus className="size-5" />
                    </button>
                    <span className="font-bold text-lg text-indigo-700">
                        {loading ? <Loader2 className="size-5 animate-spin" /> : `${quantity}`}
                    </span>
                    <button onClick={handleIncrease} disabled={loading} className="p-3 text-indigo-600 hover:bg-indigo-100 rounded-lg transition disabled:opacity-50">
                        <Plus className="size-5" />
                    </button>
                </div>
            ) : (
                <button onClick={handleAddToCart} disabled={loading} className="flex-1 bg-white border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 font-bold text-lg p-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-60">
                    {loading ? <Loader2 className="size-6 animate-spin" /> : <ShoppingCart className="size-6" />} Add to Cart
                </button>
            )}

            <button onClick={handleBuyNow} disabled={loading} className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700 font-bold text-lg p-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 transition-all disabled:opacity-60">
                {loading ? <Loader2 className="size-6 animate-spin" /> : <Zap className="size-6" />} Buy Now
            </button>
        </div>
    );
}