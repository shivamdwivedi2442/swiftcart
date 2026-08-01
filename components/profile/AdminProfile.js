"use client";

import { UserCircle, LogOut, ShieldCheck, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function AdminProfile({ user, logoutAction }) {
  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-indigo-600 px-8 py-10 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md">
              <UserCircle className="size-16 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <p className="text-indigo-200 text-sm">{user.email}</p>
            </div>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all backdrop-blur-md">
              <LogOut className="size-4" /> Logout
            </button>
          </form>
        </div>
      </div>

      <div className="p-8">
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Admin Panel</h3>
              <p className="text-xs text-slate-500">Manage products and approvals</p>
            </div>
          </div>
          <Link href="/admin/products" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2">
            Go to Admin Panel <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}