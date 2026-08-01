import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { sendOTPEmail } from "@/lib/sendEmail";

export async function POST(req) {
  try {
    await connectDB();
    const { name, email, password, role, sellerCode } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      );
    }

    let finalRole = "customer";
    if (role === "seller") {
      const ADMIN_SECRET_CODE = "SWIFT_SELLER_2026";
      if (sellerCode !== ADMIN_SECRET_CODE) {
        return NextResponse.json(
          { success: false, message: "Invalid Seller Secret Code! Contact Admin." },
          { status: 400 }
        );
      }
      finalRole = "seller";
    }

    let user = await User.findOne({ email });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    const hashedPassword = await bcrypt.hash(password, 10);

    if (user) {
      user.name = name;
      user.password = hashedPassword;
      user.role = finalRole;
      user.otp = otp;
      user.otpExpiry = otpExpiry;
      await user.save();
    } else {
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: finalRole,
        otp,
        otpExpiry,
        isVerified: false,
      });
    }
    try {
      await sendOTPEmail(email, otp);
    } catch (emailError) {
      console.error("Email Send Error:", emailError);
      return NextResponse.json(
        { success: false, message: "Failed to send OTP email. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Account created! Please check your email for OTP.", email },
      { status: 201 }
    );

  } catch (error) {
    console.error("Register Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}