import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  discountType: { type: String, enum: ["percent", "flat"], required: true },
  discountValue: { type: Number, required: true },
  minOrderValue: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: null },
  expiryDate: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
  // ✅ Naye fields
  usageLimit: { type: Number, default: null }, // null = unlimited, warna total kitni baar use ho sakta hai
  usedCount: { type: Number, default: 0 },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // ✅ har user sirf ek baar use kar sake
  firstOrderOnly: { type: Boolean, default: false }, // ✅ sirf naye customers ke liye
}, { timestamps: true });

export default mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);