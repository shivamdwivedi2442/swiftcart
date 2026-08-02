export const dynamic = "force-dynamic";

import { getCart } from "@/actions/cartActions";
import CartItemsList from "@/components/store/CartItemsList";
import Navbar from "@/components/Navbar";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";

export default async function CartPage() {
  const { items } = await getCart();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-2">
          <ShoppingCart className="size-8 text-indigo-600" /> Your Cart
        </h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-16 text-center">
            <ShoppingCart className="size-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-700 mb-2">Your cart is empty</h2>
            <p className="text-slate-500 mb-6">Looks like you haven't added anything yet.</p>
            <Link href="/" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition">
              Start Shopping
            </Link>
          </div>
        ) : (
          <CartItemsList items={items} />
        )}
      </div>
    </div>
  );
}