export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getCart } from "@/actions/cartActions";
import CheckoutForm from "@/components/store/CheckoutForm";
import Navbar from "@/components/Navbar";
import { ShoppingBag } from "lucide-react";

export default async function CheckoutPage() {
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
  const user = await User.findById(userId).lean();
  if (!user) redirect("/auth");

  const { items } = await getCart();

  if (!items || items.length === 0) {
    redirect("/cart");
  }

  const serializedUser = JSON.parse(JSON.stringify(user));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-2">
          <ShoppingBag className="size-8 text-indigo-600" /> Checkout
        </h1>
        <CheckoutForm cartItems={items} user={serializedUser} />
      </div>
    </div>
  );
}