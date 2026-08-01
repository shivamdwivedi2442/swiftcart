import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { redirect } from "next/navigation";
import { UserCircle, Mail, Shield, Package, ArrowRight, LogOut } from "lucide-react";
import Link from "next/link";

export default async function ProfilePage() {
    await connectDB();
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        redirect("/auth");
    }

    let user = null;
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        user = await User.findById(decoded.userId).lean();
    } catch (error) {
        redirect("/auth");
    }

    if (!user) {
        redirect("/auth");
    }

    async function logoutUser() {
        "use server";
        const cookieStore = await cookies();
        cookieStore.delete("token");
        redirect("/auth");
    }

    return (
        <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                
                {/* Header Section */}
                <div className="bg-indigo-600 px-6 py-8 sm:px-8 sm:py-10 text-white">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-0">
                        <div className="flex items-center gap-4">
                            <div className="bg-white/10 p-3 sm:p-4 rounded-2xl backdrop-blur-md">
                                <UserCircle className="size-12 sm:size-16 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-bold">{user.name}</h1>
                                <p className="text-indigo-200 text-xs sm:text-sm">{user.email}</p>
                            </div>
                        </div>

                        <form action={logoutUser} className="w-full sm:w-auto">
                            <button
                                type="submit"
                                className="w-full sm:w-auto flex justify-center items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all backdrop-blur-md"
                            >
                                <LogOut className="size-4" /> Logout
                            </button>
                        </form>
                    </div>
                </div>

                {/* Account Details Section */}
                <div className="p-6 sm:p-8 space-y-6">
                    <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-4">
                        Account Information
                    </h2>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <Mail className="size-5 text-indigo-600 shrink-0" />
                            <div className="overflow-hidden">
                                <p className="text-xs text-slate-400 font-medium">Email Address</p>
                                <p className="text-sm font-bold text-slate-800 truncate">{user.email}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <Shield className="size-5 text-indigo-600 shrink-0" />
                            <div>
                                <p className="text-xs text-slate-400 font-medium">Account Role</p>
                                <p className="text-sm font-bold text-slate-800 capitalize">{user.role || "Customer"}</p>
                            </div>
                        </div>
                    </div>

                    {/* My Orders Section */}
                    <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
                        <div>
                            <h3 className="font-bold text-slate-800">My Orders</h3>
                            <p className="text-xs text-slate-500">Track, return, or buy things again</p>
                        </div>
                        <Link 
                            href="/orders" 
                            className="w-full sm:w-auto flex justify-center items-center gap-2 bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
                        >
                            <Package className="size-4" /> View Orders <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    {/* Admin Panel Section */}
                    {user.role === "admin" && (
                        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
                            <div>
                                <h3 className="font-bold text-slate-800">Admin Panel</h3>
                                <p className="text-xs text-slate-500">Manage products and approvals</p>
                            </div>
                            <Link 
                                href="/admin/products" 
                                className="w-full sm:w-auto flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
                            >
                                <Shield className="size-4" /> Go to Admin <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}