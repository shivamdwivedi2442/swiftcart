"use client";

import { useState } from "react";
import { Plus, Trash2, ToggleLeft, ToggleRight, Tag, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { createCoupon, toggleCouponStatus, deleteCoupon } from "@/actions/couponActions";

export default function CouponManager({ coupons }) {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState(null);
  const router = useRouter();

  const [form, setForm] = useState({
    code: "",
    discountType: "percent",
    discountValue: "",
    minOrderValue: "",
    maxDiscount: "",
    expiryDate: "",
    usageLimit: "",
    firstOrderOnly: false,
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Creating coupon...");

    const res = await createCoupon(form);
    if (res.success) {
      toast.success(res.message, { id: toastId });
      setForm({
        code: "",
        discountType: "percent",
        discountValue: "",
        minOrderValue: "",
        maxDiscount: "",
        expiryDate: "",
        usageLimit: "",
        firstOrderOnly: false,
      });
      setShowForm(false);
      router.refresh();
    } else {
      toast.error(res.error, { id: toastId });
    }
    setLoading(false);
  };

  const handleToggle = async (id) => {
    setActionId(id);
    const res = await toggleCouponStatus(id);
    if (res.success) toast.success(res.message);
    else toast.error(res.error);
    router.refresh();
    setActionId(null);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this coupon permanently?")) return;
    setActionId(id);
    const res = await deleteCoupon(id);
    if (res.success) toast.success(res.message);
    else toast.error(res.error);
    router.refresh();
    setActionId(null);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-center" />

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Manage Coupons</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition"
        >
          <Plus className="size-4" /> New Coupon
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">Coupon Code</label>
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. SAVE20"
                className="w-full bg-slate-50 p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm uppercase"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">Discount Type</label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className="w-full bg-slate-50 p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">
                Discount Value {form.discountType === "percent" ? "(%)" : "(₹)"}
              </label>
              <input
                required
                type="number"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                placeholder={form.discountType === "percent" ? "e.g. 10" : "e.g. 100"}
                className="w-full bg-slate-50 p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">Minimum Order Value (₹)</label>
              <input
                type="number"
                value={form.minOrderValue}
                onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
                placeholder="e.g. 500 (0 = no minimum)"
                className="w-full bg-slate-50 p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
              />
            </div>
            {form.discountType === "percent" && (
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Max Discount Cap (₹) — optional</label>
                <input
                  type="number"
                  value={form.maxDiscount}
                  onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                  placeholder="e.g. 200"
                  className="w-full bg-slate-50 p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
                />
              </div>
            )}
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">Expiry Date — optional</label>
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="w-full bg-slate-50 p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
              />
            </div>
            {/* ✅ Usage Limit */}
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">Usage Limit — optional</label>
              <input
                type="number"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                placeholder="e.g. 100 (blank = unlimited)"
                className="w-full bg-slate-50 p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
              />
            </div>

            {/* ✅ First Order Only checkbox */}
            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="firstOrderOnly"
                checked={form.firstOrderOnly}
                onChange={(e) => setForm({ ...form, firstOrderOnly: e.target.checked })}
                className="size-4 accent-indigo-600"
              />
              <label htmlFor="firstOrderOnly" className="text-sm font-semibold text-slate-600">
                First-order customers only
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-60 flex items-center gap-2"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} Create Coupon
          </button>
        </form>
      )}

      {/* Coupons List */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {coupons.length === 0 ? (
          <div className="text-center py-16">
            <Tag className="size-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No coupons created yet.</p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-400 uppercase font-semibold">
                <th className="p-4">Code</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Min Order</th>
                <th className="p-4">Usage</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {coupons.map((c) => (
                <tr key={c._id}>
                  <td className="p-4 font-bold text-indigo-600">{c.code}</td>
                  <td className="p-4">
                    {c.discountType === "percent" ? `${c.discountValue}% off` : `₹${c.discountValue} off`}
                    {c.maxDiscount ? ` (max ₹${c.maxDiscount})` : ""}
                  </td>
                  <td className="p-4">₹{c.minOrderValue}</td>
                  <td className="p-4 text-xs">
                    {c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ""} used
                    {c.firstOrderOnly && (
                      <span className="block text-indigo-600 font-semibold mt-0.5">First order only</span>
                    )}
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${c.isActive ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
                      {c.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => handleToggle(c._id)}
                      disabled={actionId === c._id}
                      className="inline-flex items-center text-slate-500 hover:text-indigo-600 p-2"
                    >
                      {c.isActive ? <ToggleRight className="size-5 text-emerald-600" /> : <ToggleLeft className="size-5" />}
                    </button>
                    <button
                      onClick={() => handleDelete(c._id)}
                      disabled={actionId === c._id}
                      className="inline-flex items-center text-red-500 hover:bg-red-50 p-2 rounded-lg"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}