"use client";

import { useState } from "react";
import { Trash2, Minus, Plus, Loader2, Tag, X, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { updateCartQuantity, removeFromCart } from "@/actions/cartActions";
import { applyCoupon, releaseCoupon } from "@/actions/couponActions";
import Link from "next/link";

export default function CartItemsList({ items }) {
  const [loadingId, setLoadingId] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [applying, setApplying] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const router = useRouter();

  const handleQuantityChange = async (productId, newQty) => {
    if (newQty < 1) return;
    setLoadingId(productId);
    const res = await updateCartQuantity(productId, newQty);
    if (!res.success) toast.error(res.error);
    router.refresh();
    setLoadingId(null);
  };

  const handleRemove = async (productId) => {
    setLoadingId(productId);
    const res = await removeFromCart(productId);
    if (res.success) {
      toast.success(res.message);
    } else {
      toast.error(res.error);
    }
    router.refresh();
    setLoadingId(null);
  };

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const handleApplyCoupon = async () => {
    setCouponError(""); // pehle purani error saaf karo

    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code.");
      return;
    }
    setApplying(true);
    const res = await applyCoupon(couponCode, total);
    if (res.success) {
      setAppliedCoupon(res);
      setCouponError("");
    } else {
      setCouponError(res.error);
      setAppliedCoupon(null);
    }
    setApplying(false);
  };

  const handleRemoveCoupon = async () => {
    if (appliedCoupon) {
      await releaseCoupon(appliedCoupon.code); // ✅ Usage वापस free करो
    }
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  const finalTotal = appliedCoupon ? total - appliedCoupon.discount : total;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Items List */}
      <div className="lg:col-span-2 space-y-4">
        {items.map((item) => (
          <div
            key={item.product._id}
            className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4"
          >
            <img
              src={item.product.image}
              alt={item.product.name}
              className="w-20 h-20 object-contain bg-slate-50 rounded-xl"
            />
            <div className="flex-1">
              <h3 className="font-bold text-slate-800">{item.product.name}</h3>
              <p className="text-indigo-600 font-bold">₹{item.product.price.toLocaleString("en-IN")}</p>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-3 py-2">
              <button
                onClick={() => handleQuantityChange(item.product._id, item.quantity - 1)}
                disabled={loadingId === item.product._id}
                className="text-slate-600 hover:text-indigo-600"
              >
                <Minus className="size-4" />
              </button>
              <span className="font-bold w-6 text-center">
                {loadingId === item.product._id ? <Loader2 className="size-4 animate-spin mx-auto" /> : item.quantity}
              </span>
              <button
                onClick={() => handleQuantityChange(item.product._id, item.quantity + 1)}
                disabled={loadingId === item.product._id}
                className="text-slate-600 hover:text-indigo-600"
              >
                <Plus className="size-4" />
              </button>
            </div>

            <button
              onClick={() => handleRemove(item.product._id)}
              disabled={loadingId === item.product._id}
              className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition"
            >
              <Trash2 className="size-5" />
            </button>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-fit sticky top-24 space-y-5">
        <h3 className="font-bold text-lg text-slate-800">Order Summary</h3>

        {/* Coupon Section */}
        <div>
          {!appliedCoupon ? (
            <>
              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value.toUpperCase());
                    if (couponError) setCouponError(""); // typing shuru hote hi error hata do
                  }}
                  placeholder="Enter coupon code"
                  className={`flex-1 bg-slate-50 border rounded-xl px-3 py-2.5 text-sm outline-none uppercase ${couponError ? "border-red-300 focus:border-red-500" : "border-slate-200 focus:border-indigo-500"
                    }`}
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={applying}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-60 flex items-center gap-1.5"
                >
                  {applying ? <Loader2 className="size-4 animate-spin" /> : <Tag className="size-4" />} Apply
                </button>
              </div>

              {/* ✅ Inline red error - input ke neeche */}
              {couponError && (
                <p className="text-red-500 text-xs font-medium mt-2 flex items-center gap-1.5">
                  <AlertCircle className="size-3.5" /> {couponError}
                </p>
              )}
            </>
          ) : (
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tag className="size-4 text-emerald-600" />
                <span className="text-sm font-bold text-emerald-700">{appliedCoupon.code} applied</span>
              </div>
              <button onClick={handleRemoveCoupon} className="text-emerald-600 hover:text-red-500">
                <X className="size-4" />
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 pt-4 space-y-2">
          <div className="flex justify-between text-slate-600 text-sm">
            <span>Subtotal</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
          {appliedCoupon && (
            <div className="flex justify-between text-emerald-600 text-sm font-semibold">
              <span>Coupon Discount</span>
              <span>- ₹{appliedCoupon.discount.toLocaleString("en-IN")}</span>
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 pt-4 flex justify-between font-bold text-slate-900 text-lg">
          <span>Total</span>
          <span>₹{finalTotal.toLocaleString("en-IN")}</span>
        </div>

        <Link href="/checkout" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition flex items-center justify-center">
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}