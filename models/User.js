import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["customer", "seller", "admin", "superadmin"], default: "customer" },
  isVerified: { type: Boolean, default: false },
  isBanned: { type: Boolean, default: false },
  otp: { type: String },
  otpExpiry: { type: Date },
  activationCode: { type: String, default: null }, // 8-digit, one-time
  activationCodeExpiry: { type: Date, default: null },
  address: {
    street: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    pincode: { type: String, default: "" },
  },
  recentlyViewed: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      viewedAt: { type: Date, default: Date.now }
    }
  ]
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", userSchema);