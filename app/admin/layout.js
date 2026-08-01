import AdminSidebar from "@/components/admin/Sidebar";
import Link from "next/link";
import { LayoutDashboard, Users, Package, Settings, Sidebar } from "lucide-react";

export const metadata = {
  title: "Super Admin | SwiftCart",
};

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <AdminSidebar/>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-8 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-800">Super Admin Dashboard</h1>
        </header>
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}