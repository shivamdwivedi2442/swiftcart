"use client";

import { useState } from "react";
import { CheckCircle, XCircle, Loader2, UserCheck } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { approveSeller, rejectSeller, approveDeliveryPartner, rejectDeliveryPartner } from "@/actions/adminApprovalActions";

export default function ApprovalTable({ people, type }) {
  const [loadingId, setLoadingId] = useState(null);
  const router = useRouter();

  const approveFn = type === "seller" ? approveSeller : approveDeliveryPartner;
  const rejectFn = type === "seller" ? rejectSeller : rejectDeliveryPartner;

  const handleApprove = async (id) => {
    setLoadingId(id);
    const res = await approveFn(id);
    if (res.success) toast.success(res.message);
    else toast.error(res.error);
    router.refresh();
    setLoadingId(null);
  };

  const handleReject = async (id) => {
    if (!confirm("Reject and delete this signup request?")) return;
    setLoadingId(id);
    const res = await rejectFn(id);
    if (res.success) toast.success(res.message);
    else toast.error(res.error);
    router.refresh();
    setLoadingId(null);
  };

  if (people.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center">
        <UserCheck className="size-8 text-slate-300 mx-auto mb-2" />
        <p className="text-slate-400 text-sm">No pending requests.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <Toaster position="top-center" />
      <table className="w-full text-left">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-400 uppercase font-semibold">
            <th className="p-4">Name</th>
            <th className="p-4">Email</th>
            <th className="p-4">Phone</th>
            <th className="p-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {people.map((p) => (
            <tr key={p._id}>
              <td className="p-4 font-bold text-slate-800">{p.name}</td>
              <td className="p-4 text-slate-600">{p.email}</td>
              <td className="p-4 text-slate-600">{p.phone}</td>
              <td className="p-4 text-right space-x-2">
                <button onClick={() => handleApprove(p._id)} disabled={loadingId === p._id} className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white px-3 py-2 rounded-xl font-bold text-xs transition">
                  {loadingId === p._id ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle className="size-3.5" />} Approve
                </button>
                <button onClick={() => handleReject(p._id)} disabled={loadingId === p._id} className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white px-3 py-2 rounded-xl font-bold text-xs transition">
                  <XCircle className="size-3.5" /> Reject
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}