import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendOTPEmail(email, otp) {
  const mailOptions = {
    from: `"SwiftCart" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your SwiftCart Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="color: #4f46e5;">SwiftCart Verification</h2>
        <p>Your OTP code is:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #1e293b; background: #f8fafc; padding: 16px; text-align: center; border-radius: 12px;">
          ${otp}
        </div>
        <p style="color: #64748b; margin-top: 16px;">This code will expire in 10 minutes.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}