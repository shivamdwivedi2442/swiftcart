"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import toast from "react-hot-toast";
import { Loader2, MapPin, Truck, CreditCard, Tag, AlertCircle } from "lucide-react";
import { applyCoupon } from "@/actions/couponActions";
import { placeCODOrder } from "@/actions/orderActions";

export default function CheckoutForm({ cartItems, user, initialCoupon }) {
  const router = useRouter();
  const [street, setStreet] = useState(user.address?.street || "");
  const [city, setCity] = useState(user.address?.city || "");
  const [state, setState] = useState(user.address?.state || "");
  const [pincode, setPincode] = useState(user.address?.pincode || "");

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [placing, setPlacing] = useState(false);
  const [couponCode, setCouponCode] = useState(initialCoupon?.code || "");
  const [couponError, setCouponError] = useState("");
  const [applying, setApplying] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(initialCoupon || null);

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const total = subtotal - discount;

  const handleApplyCoupon = async () => {
    setCouponError("");
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code.");
      return;
    }
    setApplying(true);
    const res = await applyCoupon(couponCode, subtotal);
    if (res.success) {
      setAppliedCoupon(res);
    } else {
      setCouponError(res.error);
      setAppliedCoupon(null);
    }
    setApplying(false);
  };

  const validateAddress = () => {
    if (!street.trim() || !city.trim() || !state.trim() || !pincode.trim()) {
      toast.error("Please fill complete address.");
      return false;
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateAddress()) return;

    if (paymentMethod === "COD") {
      setPlacing(true);
      const res = await placeCODOrder({
        address: { street, city, state, pincode },
        couponCode: appliedCoupon?.code || null,
        discount,
      });
      setPlacing(false);
      if (res.success) {
        toast.success("Order placed successfully!");
        router.push(`/orders/${res.orderId}`);
      } else {
        toast.error(res.error);
      }
      return;
    }

    // Razorpay flow
    setPlacing(true);
    try {
      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total }),
      });
      const orderData = await orderRes.json();

      if (!orderData.success) {
        toast.error(orderData.error || "Failed to initiate payment.");
        setPlacing(false);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.order.amount,
        currency: "INR",
        name: "SwiftCart",
        description: "Order Payment",
        order_id: orderData.order.id,
        handler: async function (response) {
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                address: { street, city, state, pincode },
                couponCode: appliedCoupon?.code || null,
                discount,
              }),
            });

            const verifyData = await verifyRes.json();

            if (verifyData.success) {
              toast.success("Payment successful! Order placed.");
              router.push(`/orders/${verifyData.orderId}`);
            } else {
              toast.error(verifyData.error || "Payment verification failed.");
              setPlacing(false);
            }
          } catch (error) {
            console.error("Verify Error:", error);
            toast.error("Something went wrong verifying payment.");
            setPlacing(false);
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: { color: "#4f46e5" },
        modal: {
          ondismiss: function () {
            setPlacing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error("Something went wrong initiating payment.");
      setPlacing(false);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Address */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
              <MapPin className="size-5 text-indigo-600" /> Shipping Address
            </h3>
            <div className="space-y-3">
              <input value={street} onChange={(e) => setStreet(e.target.value)} placeholder="House no, street, area" className="w-full text-slate-900 bg-slate-50 p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
              <div className="grid grid-cols-3 gap-3">
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="bg-slate-50 p-3 text-slate-900 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
                <input value={state} onChange={(e) => setState(e.target.value)} placeholder="State" className="bg-slate-50 p-3 text-slate-900 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
                <input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="Pincode" className="bg-slate-50 p-3 text-slate-900 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
              <CreditCard className="size-5 text-indigo-600" /> Payment Method
            </h3>
            <div className="space-y-3">
              <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${paymentMethod === "COD" ? "border-indigo-600 bg-indigo-50" : "border-slate-200"}`}>
                <input type="radio" name="payment" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} className="accent-indigo-600" />
                <Truck className="size-5 text-slate-600" />
                <div>
                  <p className="font-semibold text-sm text-slate-800">Cash on Delivery</p>
                  <p className="text-xs text-slate-500">Pay when your order arrives</p>
                </div>
              </label>
              <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${paymentMethod === "Razorpay" ? "border-indigo-600 bg-indigo-50" : "border-slate-200"}`}>
                <input type="radio" name="payment" checked={paymentMethod === "Razorpay"} onChange={() => setPaymentMethod("Razorpay")} className="accent-indigo-600" />
                <CreditCard className="size-5 text-slate-600" />
                <div>
                  <p className="font-semibold text-sm text-slate-800">Pay Online</p>
                  <p className="text-xs text-slate-500">UPI, Card, Netbanking via Razorpay</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-fit sticky top-24 space-y-5">
          <h3 className="font-bold text-lg text-slate-800">Order Summary</h3>

          <div className="space-y-3 max-h-64 overflow-y-auto">
            {cartItems.map((item) => (
              <div key={item.product._id} className="flex items-center gap-3 text-sm">
                <img src={item.product.image} alt={item.product.name} className="w-12 h-12 object-contain bg-slate-50 rounded-lg" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{item.product.name}</p>
                  <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-bold text-slate-800">₹{(item.product.price * item.quantity).toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>

          {/* Coupon */}
          <div>
            {!appliedCoupon ? (
              <>
                <div className="flex gap-2">
                  <input
                    value={couponCode}
                    onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); if (couponError) setCouponError(""); }}
                    placeholder="Coupon code"
                    className={`flex-1 bg-slate-50 text-slate-900 border rounded-xl px-3 py-2.5 text-sm outline-none uppercase ${couponError ? "border-red-300" : "border-slate-200 focus:border-indigo-500"}`}
                  />
                  <button onClick={handleApplyCoupon} disabled={applying} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-60 flex items-center gap-1.5">
                    {applying ? <Loader2 className="size-4 animate-spin" /> : <Tag className="size-4" />} Apply
                  </button>
                </div>
                {couponError && (
                  <p className="text-red-500 text-xs font-medium mt-2 flex items-center gap-1.5">
                    <AlertCircle className="size-3.5" /> {couponError}
                  </p>
                )}
              </>
            ) : (
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-700">{appliedCoupon.code} applied</span>
                <button onClick={() => { setAppliedCoupon(null); setCouponCode(""); }} className="text-emerald-600 hover:text-red-500 text-xs font-bold">Remove</button>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2">
            <div className="flex justify-between text-slate-600 text-sm">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600 text-sm font-semibold">
                <span>Discount</span>
                <span>- ₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 flex justify-between font-bold text-slate-900 text-lg">
            <span>Total</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={placing}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {placing ? <Loader2 className="size-5 animate-spin" /> : null}
            {paymentMethod === "COD" ? "Place Order" : `Pay ₹${total.toLocaleString("en-IN")}`}
          </button>
        </div>
      </div>
    </>
  );
}