import Link from "next/link";
import { ShieldCheck, Truck, Headphones, RefreshCw, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      {/* Top Features Bar */}
      <div className="border-b border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-2xl">
              <Truck className="size-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Free Express Shipping</h4>
              <p className="text-xs text-slate-400">On orders over ₹999</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-2xl">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">100% Secure Checkout</h4>
              <p className="text-xs text-slate-400">Protected by Razorpay</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-2xl">
              <RefreshCw className="size-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Easy Returns</h4>
              <p className="text-xs text-slate-400">7-day return policy</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-2xl">
              <Headphones className="size-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">24/7 Support</h4>
              <p className="text-xs text-slate-400">Dedicated customer care</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Brand Info */}
        <div className="space-y-4">
          <Link href="/" className="inline-block">
            <span className="text-2xl font-extrabold text-white tracking-tighter">
              Swift<span className="text-indigo-500">Cart</span>
            </span>
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed">
            Your ultimate destination for fast, secure, and premium online shopping experience across India.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Quick Links</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/" className="hover:text-indigo-400 transition">Home</Link></li>
            <li><Link href="/cart" className="hover:text-indigo-400 transition">Shopping Cart</Link></li>
            <li><Link href="/profile" className="hover:text-indigo-400 transition">My Profile</Link></li>
            <li><Link href="/orders" className="hover:text-indigo-400 transition">Track Orders</Link></li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Categories</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/search?q=electronics" className="hover:text-indigo-400 transition">Electronics</Link></li>
            <li><Link href="/search?q=fashion" className="hover:text-indigo-400 transition">Fashion & Apparel</Link></li>
            <li><Link href="/search?q=home" className="hover:text-indigo-400 transition">Home & Kitchen</Link></li>
            <li><Link href="/search?q=accessories" className="hover:text-indigo-400 transition">Accessories</Link></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Stay Updated</h4>
          <p className="text-sm text-slate-400 mb-3">Subscribe to get special offers and once-in-a-lifetime deals.</p>
          <div className="flex items-center">
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-l-xl text-sm focus:outline-none focus:border-indigo-500 w-full"
            />
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-r-xl text-sm font-bold transition">
              Join
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        <p className="flex items-center justify-center gap-1">
          © {new Date().getFullYear()} SwiftCart. Made with <Heart className="size-3.5 text-red-500 fill-red-500" /> for shoppers.
        </p>
      </div>
    </footer>
  );
}