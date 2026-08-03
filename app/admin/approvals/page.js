export const dynamic = "force-dynamic";

import { getPendingSellers, getPendingDeliveryPartners } from "@/actions/adminApprovalActions";
import ApprovalTable from "@/components/admin/ApprovalTable";
import { UserCheck, Store, Truck } from "lucide-react";

export default async function ApprovalsPage() {
  const { sellers } = await getPendingSellers();
  const { partners } = await getPendingDeliveryPartners();

  return (
    <div className="min-h-screen bg-slate-50 p-8 space-y-8">
      <div className="flex items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
          <UserCheck className="size-8" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pending Approvals</h1>
          <p className="text-sm text-slate-500">Review new seller and delivery partner signups</p>
        </div>
      </div>

      {/* Seller Approvals */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Store className="size-5 text-indigo-600" /> Seller Approvals
          {sellers.length > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{sellers.length}</span>
          )}
        </h2>
        <ApprovalTable people={sellers} type="seller" />
      </div>

      {/* Delivery Approvals */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Truck className="size-5 text-indigo-600" /> Delivery Partner Approvals
          {partners.length > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{partners.length}</span>
          )}
        </h2>
        <ApprovalTable people={partners} type="delivery" />
      </div>
    </div>
  );
}