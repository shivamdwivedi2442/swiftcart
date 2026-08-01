import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { Users, Shield, Mail, Calendar } from "lucide-react";

export default async function AdminUsersPage() {
    await connectDB();
    const users = await User.find({}).sort({ createdAt: -1 }).lean();

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-6xl mx-auto space-y-6">
                
                {/* Header */}
                <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
                            <Users className="size-8" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">Manage Users</h1>
                            <p className="text-sm text-slate-500">Total registered users: {users.length}</p>
                        </div>
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 text-xs uppercase font-semibold">
                                    <th className="p-5">Name</th>
                                    <th className="p-5">Email</th>
                                    <th className="p-5">Role</th>
                                    <th className="p-5">Joined Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                                {users.map((u) => (
                                    <tr key={u._id.toString()} className="hover:bg-slate-50/50 transition">
                                        <td className="p-5 font-bold text-slate-900">{u.name}</td>
                                        <td className="p-5 flex items-center gap-2">
                                            <Mail className="size-4 text-slate-400" /> {u.email}
                                        </td>
                                        <td className="p-5">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                                                u.role === 'admin' || u.role === 'superadmin' 
                                                    ? 'bg-purple-50 text-purple-600 border border-purple-100' 
                                                    : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                                            }`}>
                                                <Shield className="size-3" /> {u.role || 'Customer'}
                                            </span>
                                        </td>
                                        <td className="p-5 text-slate-400 text-xs flex items-center gap-1.5">
                                            <Calendar className="size-3.5" />
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}