export const dynamic = "force-dynamic";

import { getAllCoupons } from "@/actions/couponActions";
import CouponManager from "@/components/admin/CouponManager";
import { Tag } from "lucide-react";

export default async function AdminCouponsPage() {
  const { coupons } = await getAllCoupons();

  return (
    <div className="min-h-screen bg-slate-50 p-8 space-y-8">
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
            <Tag className="size-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Coupon Management</h1>
            <p className="text-sm text-slate-500">Create and manage discount coupons</p>
          </div>
        </div>
      </div>

      <CouponManager coupons={coupons} />
    </div>
  );
}