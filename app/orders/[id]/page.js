export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { redirect, notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import { CheckCircle, Truck, MapPin } from "lucide-react";

export default async function OrderDetailPage({ params }) {
  const { id } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) redirect("/auth");

  let userId;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    userId = decoded.userId;
  } catch {
    redirect("/auth");
  }

  await connectDB();
  const order = await Order.findById(id).lean();

  if (!order || order.user.toString() !== userId) {
    notFound();
  }

  const serializedOrder = JSON.parse(JSON.stringify(order));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-emerald-50 p-8 text-center border-b border-emerald-100">
            <CheckCircle className="size-14 text-emerald-600 mx-auto mb-3" />
            <h1 className="text-2xl font-bold text-slate-900">Order Placed Successfully!</h1>
            <p className="text-slate-500 text-sm mt-1">Order #{serializedOrder._id.slice(-8).toUpperCase()}</p>
          </div>

          <div className="p-8 space-y-6">
            <div>
              <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
                <Truck className="size-5 text-indigo-600" /> Items
              </h3>
              <div className="space-y-3">
                {serializedOrder.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <img src={item.image} alt={item.name} className="w-14 h-14 object-contain bg-slate-50 rounded-lg border border-slate-100" />
                    <div className="flex-1">
                      <p className="font-semibold text-slate-800">{item.name}</p>
                      <p className="text-xs text-slate-500">Qty: {item.quantity} × ₹{item.price}</p>
                    </div>
                    <p className="font-bold text-slate-800">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
                <MapPin className="size-5 text-indigo-600" /> Shipping Address
              </h3>
              <p className="text-sm text-slate-600">
                {serializedOrder.shippingAddress?.street}, {serializedOrder.shippingAddress?.city}, {serializedOrder.shippingAddress?.state} - {serializedOrder.shippingAddress?.pincode}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-6 space-y-2">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Subtotal</span>
                <span>₹{serializedOrder.subtotal.toLocaleString("en-IN")}</span>
              </div>
              {serializedOrder.discount > 0 && (
                <div className="flex justify-between text-sm text-emerald-600 font-semibold">
                  <span>Discount {serializedOrder.couponCode ? `(${serializedOrder.couponCode})` : ""}</span>
                  <span>- ₹{serializedOrder.discount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-slate-900 text-lg pt-2 border-t border-slate-100">
                <span>Total</span>
                <span>₹{serializedOrder.totalAmount.toLocaleString("en-IN")}</span>
              </div>
              <p className="text-xs text-slate-500 pt-2">
                Payment: {serializedOrder.paymentMethod} • {serializedOrder.paymentStatus}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}