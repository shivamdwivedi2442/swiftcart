"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { Lock, Mail, User, ArrowRight, Shield } from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [sellerCode, setSellerCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const payload = isLogin
      ? { email, password }
      : { name, email, password, role, sellerCode };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Success!");

        setTimeout(() => {
          if (!isLogin) {
            router.push(`/auth/verify?email=${encodeURIComponent(email)}`);
          } else {
            router.push("/");
          }
          router.refresh();
        }, 1000);
      } else {
        toast.error(data.message || "Something went wrong");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
      <Toaster position="top-center" />

      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {isLogin ? "Welcome Back to SwiftCart" : "Create an Account"}
        </h2>
        <p className="text-sm text-slate-500 mt-2">
          {isLogin ? "Enter your credentials to access your account" : "Sign up to start shopping on SwiftCart"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {!isLogin && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-3.5 size-5 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-4 top-3.5 size-5 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 size-5 text-slate-400" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        {/* Role Selection & Secret Code Field (Only on Sign Up) */}
        {!isLogin && (
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Account Type</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 font-medium"
              >
                <option value="customer">Customer (Buyer)</option>
                <option value="seller">Seller (Vendor)</option>
              </select>
            </div>

            {role === "seller" && (
              <div>
                <label className="text-xs font-bold text-indigo-600 uppercase mb-1 flex items-center gap-1">
                  <Shield className="size-4" /> Seller Approval Code
                </label>
                <input
                  type="text"
                  required
                  value={sellerCode}
                  onChange={(e) => setSellerCode(e.target.value)}
                  placeholder="Enter unique code given by Swiftcart"
                  className="w-full px-4 py-3 bg-indigo-50/50 border border-indigo-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 font-medium text-indigo-900"
                />
              </div>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25"
        >
          {loading ? "Please wait..." : (isLogin ? "Sign In" : "Create Account")}
          <ArrowRight className="size-4" />
        </button>
      </form>

      <div className="mt-6 text-center">
        <button
          onClick={() => setIsLogin(!isLogin)}
          className="text-sm font-semibold text-indigo-600 hover:underline"
        >
          {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}