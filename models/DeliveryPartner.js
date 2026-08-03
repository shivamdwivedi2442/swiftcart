import mongoose from "mongoose";

const deliveryPartnerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    code: { type: String, default: null },
    isVerified: { type: Boolean, default: false },
    activationCode: { type: String, default: null },
    activationCodeExpiry: { type: Date, default: null },
    accountStatus: { type: String, enum: ["pending", "active", "banned"], default: "pending" },
    otp: { type: String },
    otpExpiry: { type: Date },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
}, { timestamps: true });

export default mongoose.models.DeliveryPartner || mongoose.model("DeliveryPartner", deliveryPartnerSchema);