export const dynamic = "force-dynamic";

import { getUserOrders } from "@/actions/orderActions";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Package, ArrowRight } from "lucide-react";

export default async function OrdersPage() {
  const { orders } = await getUserOrders();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-2">
          <Package className="size-8 text-indigo-600" /> My Orders
        </h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-16 text-center">
            <Package className="size-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-700 mb-2">No orders yet</h2>
            <Link href="/" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition inline-block mt-4">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="block bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className="font-bold text-slate-800">{order.items.length} item{order.items.length !== 1 ? "s" : ""} • ₹{order.totalAmount.toLocaleString("en-IN")}</p>
                    <p className="text-xs text-slate-500 mt-1">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      order.status === "Delivered" ? "bg-emerald-50 text-emerald-600" :
                      order.status === "Cancelled" ? "bg-red-50 text-red-600" :
                      "bg-amber-50 text-amber-600"
                    }`}>
                      {order.status}
                    </span>
                    <ArrowRight className="size-4 text-slate-400" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}