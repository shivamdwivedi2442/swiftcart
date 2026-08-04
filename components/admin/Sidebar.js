"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  PackageCheck, 
  LogOut, 
  Menu, 
  X,
  Ticket,
  UserCheck,
  Package
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  const menuItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Manage Users", href: "/admin/users", icon: Users },
    { name: "Product Approvals", href: "/admin/products", icon: PackageCheck },
    { name: "Manage Orders", href: "/admin/orders", icon: Package },
    { name: "Create Coupon", href: "/admin/coupons", icon: Ticket },
    { name: "Approve Users", href: "/admin/approvals", icon: UserCheck }
  ];

  return (
    <>
      {/* Mobile Top Bar (3-Line Menu) */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900 border-b border-slate-800 z-40 flex items-center justify-between px-4 shadow-md">
        <button
          onClick={toggleSidebar}
          className="text-slate-300 hover:text-white p-2 rounded-lg bg-slate-800 transition-colors"
        >
          <Menu className="size-6" />
        </button>
        <h1 className="text-xl font-extrabold text-white tracking-tight">
          Swift<span className="text-indigo-500">Admin</span>
        </h1>
      </div>

      {/* Mobile Overlay (Dark Background) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 bg-slate-900 text-slate-300 flex flex-col justify-between p-6 border-r border-slate-800 transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        <div className="space-y-8">
          
          {/* Logo Header inside Sidebar */}
          <div className="flex items-center justify-between">
            {/* Desktop Logo */}
            <h1 className="text-2xl font-extrabold text-white tracking-tight hidden md:block">
              Swift<span className="text-indigo-500">Admin</span>
            </h1>
            
            {/* Mobile Header Text */}
            <h1 className="text-xl font-bold text-white md:hidden">
              Menu
            </h1>

            {/* Mobile Close Button (X) */}
            <button 
              onClick={closeSidebar} 
              className="md:hidden text-slate-400 hover:text-white p-1 bg-slate-800 rounded-md"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeSidebar}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                      : "hover:bg-slate-800/60 text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon className="size-5" />
                  <span className="text-sm">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout Button */}
        <div className="pt-6 border-t border-slate-800">
          <button className="flex items-center gap-3 px-4 py-3 w-full text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-2xl transition-all font-medium text-sm">
            <LogOut className="size-5" /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}