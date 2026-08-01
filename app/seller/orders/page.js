import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import SellerOrderList from "@/components/seller/SellerOrderList";

export const metadata = {
  title: "My Orders | Seller Hub",
};

export default async function SellerOrdersPage() {
  await connectDB();
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const sellerId = decoded.userId;

  const allOrders = await Order.find()
    .populate("userId", "name email")
    .populate("items.productId", "sellerId")
    .sort({ createdAt: -1 })
    .lean();

  const myOrders = allOrders.map((order) => {
    const myItems = order.items.filter(
      (item) => item.productId?.sellerId?.toString() === sellerId
    );

    if (myItems.length > 0) {
      return {
        _id: order._id.toString(),
        customer: order.userId ? order.userId.name : "Unknown Customer",
        customerEmail: order.userId ? order.userId.email : "",
        createdAt: order.createdAt.toISOString(),
        status: order.status,
        items: myItems.map(item => ({
            ...item,
            _id: item._id.toString(),
            productId: item.productId._id.toString()
        })),
        myTotalRevenue: myItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)
      };
    }
    return null;
  }).filter(Boolean);

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 bg-slate-50 min-h-screen">
      
      {/* 🔹 Header Section (Responsive Fonts) */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
          Order Management
        </h2>
        <p className="text-sm text-slate-500 mt-1 sm:mt-1.5">
          Track and update the status of products you have sold.
        </p>
      </div>

      {/* 🔹 List Component */}
      <SellerOrderList orders={myOrders} />
      
    </div>
  );
}