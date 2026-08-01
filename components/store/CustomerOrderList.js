"use client";

import { motion } from "framer-motion";
import { Package, Truck, CheckCircle, Clock, ChevronRight, ShoppingBag } from "lucide-react";
import Link from "next/link";

export default function CustomerOrderList({ orders }) {
  
  const getStatusDisplay = (status) => {
    switch (status) {
      case "Processing": 
        return { color: "bg-amber-100 text-amber-700", icon: <Clock className="size-4" />, text: "Processing" };
      case "Shipped": 
        return { color: "bg-blue-100 text-blue-700", icon: <Truck className="size-4" />, text: "Shipped" };
      case "Delivered": 
        return { color: "bg-green-100 text-green-700", icon: <CheckCircle className="size-4" />, text: "Delivered" };
      default: 
        return { color: "bg-slate-100 text-slate-700", icon: <Package className="size-4" />, text: status };
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100">
        <div className="bg-indigo-50 size-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="size-10 text-indigo-300" />
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mb-2">No orders found</h3>
        <p className="text-slate-500 mb-6 max-w-sm mx-auto">Looks like you haven&apos;t made your first purchase yet. Explore our store to find amazing products!</p>
        <Link href="/" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition inline-block">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {orders.map((order, index) => {
        const statusConfig = getStatusDisplay(order.status);

        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            key={order._id}
            className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow duration-300"
          >
            {/* Top Bar: Order Meta Info */}
            <div className="bg-slate-50 p-4 sm:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                <div>
                  <p className="text-slate-500 font-medium">Order Placed</p>
                  <p className="text-slate-800 font-bold mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 font-medium">Total Amount</p>
                  <p className="text-slate-800 font-bold mt-0.5 text-lg">
                    ₹{order.totalAmount.toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 font-medium">Order ID</p>
                  <p className="text-slate-800 font-bold mt-0.5 font-mono text-xs">
                    {order._id.toUpperCase()}
                  </p>
                </div>
              </div>
              
              {/* Status Badge */}
              <div className={`px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2 ${statusConfig.color}`}>
                {statusConfig.icon} {statusConfig.text}
              </div>
            </div>

            {/* Order Items List */}
            <div className="p-4 sm:p-6 divide-y divide-slate-50">
              {order.items.map((item) => (
                <div key={item._id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row gap-4 items-center">
                  
                  {/* Product Image */}
                  <div className="size-24 bg-slate-50 rounded-xl p-2 shrink-0 border border-slate-100">
                    <img src={item.image} alt={item.title} className="w-full h-full object-contain" />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 text-center sm:text-left min-w-0">
                    <h4 className="text-lg font-bold text-slate-800 line-clamp-1">{item.title}</h4>
                    <p className="text-slate-500 mt-1">Quantity: {item.quantity}</p>
                    <Link href={`/product/${item.productId}`} className="inline-flex items-center gap-1 text-indigo-600 font-medium mt-2 hover:underline text-sm">
                      View Product <ChevronRight className="size-4" />
                    </Link>
                  </div>

                  {/* Review / Action Buttons (Optional) */}
                  <div className="shrink-0 w-full sm:w-auto mt-4 sm:mt-0">
                    {order.status === "Delivered" ? (
                      <button className="w-full sm:w-auto px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 transition text-sm">
                        Write a Review
                      </button>
                    ) : (
                      <button className="w-full sm:w-auto px-4 py-2 border-2 border-slate-100 text-slate-500 font-semibold rounded-lg hover:border-indigo-100 hover:text-indigo-600 transition text-sm">
                        Track Package
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}