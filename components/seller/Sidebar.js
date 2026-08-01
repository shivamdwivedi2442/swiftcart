"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  LogOut,
  Store,
  DownloadCloud,
  Menu,
  X
} from "lucide-react";
import toast from "react-hot-toast";

export default function SellerSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  const navItems = [
    { name: "Analytics", href: "/seller", icon: LayoutDashboard },
    { name: "My Products", href: "/seller/products", icon: Package },
    { name: "Add Product (Manual)", href: "/seller/add-product", icon: PlusCircle },
    { name: "Add from Flipkart", href: "/seller/add-flipkart", icon: DownloadCloud },
  ];

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        toast.success("Logged out successfully");
        router.push("/auth");
        router.refresh();
      }
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  return (
    <>
      {/* Mobile Top Bar (3-Line Menu) */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-40 flex items-center justify-between px-4 shadow-sm">
        <div className="flex justify-between">
          <button
            onClick={toggleSidebar}
            className="text-slate-600 hover:text-slate-900 p-2 rounded-lg bg-slate-50 transition-colors"
          >
            <Menu className="size-6" />
          </button>
          <div className="flex justify-around items-center gap-2">
            <Store className="size-6 text-indigo-600" />
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Seller<span className="text-indigo-600">Hub</span>
            </h1>

          </div>
        </div>
      </div>

      {/* Mobile Overlay (Background) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Seller Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 flex flex-col shadow-xl md:shadow-sm transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >

        {/* Logo / Header Section */}
        <div className="h-16 md:h-20 flex items-center justify-between px-6 border-b border-slate-100 shrink-0">
          <div className="flex items-center">
            <Store className="size-7 text-indigo-600 mr-2.5" />
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Seller<span className="text-indigo-600">Hub</span>
            </h1>
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={closeSidebar}
            className="md:hidden text-slate-400 hover:text-slate-600 p-1 bg-slate-50 rounded-md"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Navigation Links Section */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-200 ${isActive
                    ? "bg-indigo-50 text-indigo-600 shadow-sm border border-indigo-100"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                  }`}
              >
                <Icon className={`size-5 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout Section (Footer) */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
          <button
            onClick={handleLogout}
            className="group flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-sm font-bold text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
          >
            <div className="bg-slate-200/50 p-2 rounded-xl group-hover:bg-red-100 transition-colors">
              <LogOut className="size-4" />
            </div>
            Logout Account
          </button>
        </div>

      </aside>
    </>
  );
}