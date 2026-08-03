"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Zap, Loader2, Minus, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { addToCart, updateCartQuantity, removeFromCart, getProductCartQuantity } from "@/actions/cartActions";

export default function AddToCartButtons({ productId }) {
    const [quantity, setQuantity] = useState(0);
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(true);
    const router = useRouter();

    useEffect(() => {
        async function fetchQuantity() {
            const qty = await getProductCartQuantity(productId);
            setQuantity(qty);
            setChecking(false);
        }
        fetchQuantity();
    }, [productId]);

    const handleAddToCart = async () => {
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

    if (checking) {
        return (
            <div className="h-14 flex items-center">
                <Loader2 className="size-5 animate-spin text-slate-400" />
            </div>
        );
    }

    return (
        <div className="flex flex-col sm:flex-row gap-4">
            {/* if item already in cart show stepper */}
            {quantity > 0 ? (
                <div className="flex-1 flex items-center justify-between  rounded-xl ">
                    <button
                        onClick={handleDecrease}
                        disabled={loading}
                        className="p-3 text-indigo-600 hover: transition disabled:opacity-50"
                    >
                        <Minus className="size-3" />
                    </button>

                    <span className="font-bold text-lg text-indigo-700">
                        {loading ? <Loader2 className="size-2 animate-spin" /> : `${quantity}`}
                    </span>

                    <button
                        onClick={handleIncrease}
                        disabled={loading}
                        className="p-3 text-indigo-600 hover: transition disabled:opacity-50"
                    >
                        <Plus className="size-3" />
                    </button>
                </div>
            ) : (
                <button
                    onClick={handleAddToCart}
                    disabled={loading}
                    className="flex-1 bg-transparent text-indigo-600 hover:bg-indigo-50 font-bold text-lg p-2 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                >
                    {loading ? <Loader2 className="size-6 animate-spin" /> : <ShoppingCart className="size-4" />}
                </button>
            )}
        </div>
    );
}