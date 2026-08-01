"use client";

import { useState } from "react";
import { updateOrderStatus } from "@/actions/sellerActions"
import { Package, Truck, CheckCircle, Clock, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function SellerOrderList({ orders }) {
  const [loadingId, setLoadingId] = useState(null);

  const handleStatusChange = async (orderId, newStatus) => {
    setLoadingId(orderId);
    const toastId = toast.loading("Updating status...");

    try {
      const res = await updateOrderStatus(orderId, newStatus);
      if (res.success) {
        toast.success(res.message, { id: toastId });
      } else {
        toast.error(res.error, { id: toastId });
      }
    } catch (error) {
      toast.error("Something went wrong!", { id: toastId });
    } finally {
      setLoadingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Processing": return <span className="flex items-center gap-1 bg-amber-50 text-amber-600 px-3 py-1 rounded-full text-xs font-bold"><Clock className="size-3"/> Processing</span>;
      case "Shipped": return <span className="flex items-center gap-1 bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold"><Truck className="size-3"/> Shipped</span>;
      case "Delivered": return <span className="flex items-center gap-1 bg-green-50 text-green-600 px-3 py-1 rounded-full text-xs font-bold"><CheckCircle className="size-3"/> Delivered</span>;
      default: return <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">{status}</span>;
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-100 text-center">
        <Package className="size-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-slate-800">No Orders Yet</h3>
        <p className="text-slate-500 mt-2">When customers buy your products, they will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Toaster />
      {orders.map((order) => (
        <div key={order._id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          {/* Card Header */}
          <div className="bg-slate-50 border-b border-slate-100 p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Order ID: {order._id.substring(0,8).toUpperCase()}</p>
              <p className="text-sm font-medium text-slate-800 flex items-center gap-2">
                Placed on: {new Date(order.createdAt).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {getStatusBadge(order.status)}
            </div>
          </div>

          {/* Card Body (Items) */}
          <div className="p-4 sm:px-6 divide-y divide-slate-100">
            {order.items.map((item, index) => (
              <div key={index} className="py-4 flex gap-4 items-center">
                <div className="size-16 bg-slate-100 rounded-lg shrink-0 border border-slate-200">
                  <img src={item.image} alt={item.title} className="w-full h-full object-contain p-1" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-slate-800 font-semibold line-clamp-1">{item.title}</h4>
                  <p className="text-sm text-slate-500 mt-1">Qty: {item.quantity} × ₹{item.price.toLocaleString("en-IN")}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-extrabold text-indigo-600">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Card Footer (Actions) */}
          <div className="p-4 sm:px-6 bg-slate-50/50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">Customer</p>
              <p className="text-sm font-medium text-slate-800">{order.customer} <span className="text-slate-400 font-normal">({order.customerEmail})</span></p>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500 mr-2">Your Payout: <span className="font-extrabold text-slate-800 text-lg">₹{order.myTotalRevenue.toLocaleString("en-IN")}</span></span>
              
              {/* Status Update Buttons */}
              {order.status === "Processing" && (
                <button 
                  onClick={() => handleStatusChange(order._id, "Shipped")}
                  disabled={loadingId === order._id}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition flex items-center gap-2 disabled:opacity-70"
                >
                  {loadingId === order._id ? <Loader2 className="size-4 animate-spin"/> : <Truck className="size-4"/>}
                  Mark as Shipped
                </button>
              )}
              {order.status === "Shipped" && (
                <button 
                  onClick={() => handleStatusChange(order._id, "Delivered")}
                  disabled={loadingId === order._id}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-600 transition flex items-center gap-2 disabled:opacity-70"
                >
                  {loadingId === order._id ? <Loader2 className="size-4 animate-spin"/> : <CheckCircle className="size-4"/>}
                  Mark Delivered
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}