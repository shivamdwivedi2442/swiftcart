export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { redirect } from "next/navigation";
import CustomerProfile from "@/components/profile/CustomerProfile";
import SellerProfile from "@/components/profile/SellerProfile";
import AdminProfile from "@/components/profile/AdminProfile";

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

    const serializedUser = JSON.parse(JSON.stringify(user));

    return (
        <div className="min-h-screen bg-slate-50 py-6 sm:py-8 md:py-12 px-4 sm:px-6 lg:px-8">
            {(user.role === "admin" || user.role === "superadmin") ? (
                <AdminProfile user={serializedUser} logoutAction={logoutUser} />
            ) : user.role === "seller" ? (
                <SellerProfile user={serializedUser} logoutAction={logoutUser} />
            ) : (
                <CustomerProfile user={serializedUser} logoutAction={logoutUser} />
            )}
        </div>
    );
}