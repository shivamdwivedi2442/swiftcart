import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function POST(req) {
  try {
    await connectDB();
    const { email, otp } = await req.json();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "User not found!" }, { status: 404 });
    }

    if (String(user.otp) !== String(otp)) {
      return NextResponse.json({ error: "Invalid OTP!" }, { status: 400 });
    }
    if (new Date() > user.otpExpiry) {
      return NextResponse.json({ error: "OTP has expired!" }, { status: 400 });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    const role = user.email === process.env.ADMIN_EMAIL ? "admin" : (user.role || "user");

    const token = jwt.sign(
      { userId: user._id, role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );


    const cookieStore = await cookies();
    cookieStore.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return NextResponse.json({ message: "Verification successful! Logged in." }, { status: 200 });
  } catch (error) {
    console.error("OTP Verify Error:", error);
    return NextResponse.json({ error: "Something went wrong!" }, { status: 500 });
  }
}