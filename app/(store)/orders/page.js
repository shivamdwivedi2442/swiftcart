import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { redirect } from "next/navigation";
import CustomerOrderList from "@/components/store/CustomerOrderList";

export const metadata = {
  title: "My Orders | SwiftCart",
};

export default async function MyOrdersPage() {
  await connectDB();
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  
  if (!token) {
    redirect("/auth");
  }

  let userId;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    userId = decoded.userId;
  } catch (error) {
    redirect("/auth");
  }

  const rawOrders = await Order.find({ userId })
    .sort({ createdAt: -1 })
    .lean();

  const myOrders = rawOrders.map(order => ({
    ...order,
    _id: order._id.toString(),
    userId: order.userId.toString(),
    createdAt: order.createdAt.toISOString(),
    items: order.items.map(item => ({
        ...item,
        _id: item._id.toString(),
        productId: item.productId.toString()
    }))
  }));

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Orders</h1>
          <p className="text-slate-500 mt-2">Track, return, or buy things again.</p>
        </div>

        <CustomerOrderList orders={myOrders} />
      </div>
    </div>
  );
}