import Link from "next/link";
import { BarChart3, PlusSquare, PackageSearch, LogOut } from "lucide-react";
import SellerSidebar from "@/components/seller/Sidebar";

export const metadata = {
  title: "Seller Hub | SwiftCart",
};

export default function SellerLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <SellerSidebar/>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-8 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-800">Seller Dashboard</h1>
        </header>
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}