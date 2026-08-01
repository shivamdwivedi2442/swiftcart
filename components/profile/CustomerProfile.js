"use client";

import { useState } from "react";
import { UserCircle, Mail, MapPin, KeyRound, Package, ArrowRight, LogOut, Edit2, X, Check, Loader2, HelpCircle } from "lucide-react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import { updateProfile, changeUserPassword } from "@/actions/userActions";

export default function CustomerProfile({ user, logoutAction }) {
  const [editingInfo, setEditingInfo] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState(user.name);
  const [street, setStreet] = useState(user.address?.street || "");
  const [city, setCity] = useState(user.address?.city || "");
  const [state, setState] = useState(user.address?.state || "");
  const [pincode, setPincode] = useState(user.address?.pincode || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const handleSaveInfo = async () => {
    setSaving(true);
    const toastId = toast.loading("Saving...");
    const res = await updateProfile({ name, street, city, state, pincode });
    if (res.success) {
      toast.success(res.message, { id: toastId });
      setEditingInfo(false);
    } else {
      toast.error(res.error, { id: toastId });
    }
    setSaving(false);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      toast.error("Please fill both password fields.");
      return;
    }
    setChangingPassword(true);
    const toastId = toast.loading("Updating password...");
    const res = await changeUserPassword(currentPassword, newPassword);
    if (res.success) {
      toast.success(res.message, { id: toastId });
      setShowPasswordForm(false);
      setCurrentPassword("");
      setNewPassword("");
    } else {
      toast.error(res.error, { id: toastId });
    }
    setChangingPassword(false);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <Toaster position="top-center" />

      <div className="bg-indigo-600 px-8 py-10 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md">
              <UserCircle className="size-16 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <p className="text-indigo-200 text-sm">{user.email}</p>
            </div>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all backdrop-blur-md">
              <LogOut className="size-4" /> Logout
            </button>
          </form>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Personal Information */}
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <h2 className="text-lg font-bold text-slate-800">Personal Information</h2>
            {!editingInfo && (
              <button onClick={() => setEditingInfo(true)} className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 text-sm font-semibold">
                <Edit2 className="size-3.5" /> Edit
              </button>
            )}
          </div>

          {!editingInfo ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <Mail className="size-5 text-indigo-600" />
                <div>
                  <p className="text-xs text-slate-400 font-medium">Email Address</p>
                  <p className="text-sm font-bold text-slate-800">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <MapPin className="size-5 text-indigo-600" />
                <div>
                  <p className="text-xs text-slate-400 font-medium">Address</p>
                  <p className="text-sm font-bold text-slate-800">
                    {user.address?.street ? `${user.address.street}, ${user.address.city}, ${user.address.state} - ${user.address.pincode}` : "Not added yet"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-white p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Street Address</label>
                <input value={street} onChange={(e) => setStreet(e.target.value)} placeholder="House no, street, area" className="w-full bg-white p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="bg-white p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
                <input value={state} onChange={(e) => setState(e.target.value)} placeholder="State" className="bg-white p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
                <input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="Pincode" className="bg-white p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleSaveInfo} disabled={saving} className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 disabled:opacity-60">
                  {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Save
                </button>
                <button onClick={() => setEditingInfo(false)} className="flex items-center gap-1.5 bg-white border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-50">
                  <X className="size-4" /> Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Password */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between pt-6">
            <div>
              <h3 className="font-bold text-slate-800">Password</h3>
              <p className="text-xs text-slate-500">Change your account password</p>
            </div>
            {!showPasswordForm && (
              <button onClick={() => setShowPasswordForm(true)} className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-700 px-4 py-2.5 rounded-xl font-bold text-sm transition">
                <KeyRound className="size-4" /> Change Password
              </button>
            )}
          </div>

          {showPasswordForm && (
            <div className="mt-4 space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Current Password</label>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full bg-white p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">New Password</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full bg-white p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleChangePassword} disabled={changingPassword} className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 disabled:opacity-60">
                  {changingPassword ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Update Password
                </button>
                <button onClick={() => { setShowPasswordForm(false); setCurrentPassword(""); setNewPassword(""); }} className="flex items-center gap-1.5 bg-white border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-50">
                  <X className="size-4" /> Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* My Orders */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">My Orders</h3>
            <p className="text-xs text-slate-500">Track, return, or buy things again</p>
          </div>
          <Link href="/orders" className="bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2">
            <Package className="size-4" /> View Orders <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* FAQs */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">FAQs & Help</h3>
            <p className="text-xs text-slate-500">Get answers to common questions</p>
          </div>
          <Link href="/faqs" className="bg-slate-50 hover:bg-slate-800 text-slate-700 hover:text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2">
            <HelpCircle className="size-4" /> View FAQs <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}