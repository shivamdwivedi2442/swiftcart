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

export async function sendOrderNotificationToSeller(sellerEmail, sellerName, items, customerName, orderId) {
  const itemsHtml = items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #e2e8f0;">${item.name}</td>
          <td style="padding:8px;border-bottom:1px solid #e2e8f0;">${item.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #e2e8f0;">₹${item.price}</td>
        </tr>`
    )
    .join("");

  const mailOptions = {
    from: `"SwiftCart" <${process.env.EMAIL_USER}>`,
    to: sellerEmail,
    subject: `New Order Received - #${orderId.toString().slice(-8).toUpperCase()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="color: #4f46e5;">New Order Received!</h2>
        <p>Hi ${sellerName}, you have a new order from <strong>${customerName}</strong>.</p>
        <table style="width:100%;border-collapse:collapse;margin-top:16px;">
          <thead>
            <tr style="background:#f8fafc;">
              <th style="padding:8px;text-align:left;">Product</th>
              <th style="padding:8px;text-align:left;">Qty</th>
              <th style="padding:8px;text-align:left;">Price</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <p style="color: #64748b; margin-top: 20px;">Please log in to your seller panel to pack and process this order.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}
// transporter ko aapne pehle hi setup kiya hoga, e.g., nodemailer.createTransport(...)

export async function sendApprovalEmail(email, name, activationCode, type = "seller") {
  try {
    const brand = type === "seller" ? "Seller" : "Delivery Partner";
    
    // Aap apne frontend ka actual login URL yahan dal sakte hain
    const loginUrl = process.env.FRONTEND_URL || "https://yourwebsite.com/login"; 

    const mailOptions = {
      from: `"SwiftCart" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Your ${brand} Account is Approved! 🎉`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          
          <!-- Header/Logo Area -->
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #2563eb; margin: 0; font-size: 28px;">SwiftCart</h1>
          </div>

          <h2 style="color: #16a34a; font-size: 22px; text-align: center;">Congratulations, ${name}! 🎉</h2>
          
          <p style="color: #334155; font-size: 16px; line-height: 1.6;">
            Great news! Your <strong>${brand}</strong> account has been successfully approved by the admin.
          </p>
          
          <p style="color: #334155; font-size: 16px; line-height: 1.6;">
            Please use the one-time activation code below to verify your account and set up your permanent login credentials. <strong>(Valid for 24 hours)</strong>
          </p>
          
          <!-- Activation Code Box -->
          <div style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #1e293b; background: #f8fafc; padding: 20px; text-align: center; border-radius: 12px; margin: 24px 0; border: 1px dashed #cbd5e1;">
            ${activationCode}
          </div>
          
          <!-- Call to Action Button -->
          <div style="text-align: center; margin-top: 30px;">
            <a href="${loginUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">Go to Login</a>
          </div>

          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
          
          <!-- Footer Instructions -->
          <p style="color: #64748b; font-size: 14px; text-align: center; margin: 0;">
            Log in with your email and password, then enter this code to activate your account.
          </p>
          <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-top: 10px;">
            If you need any help, please contact admin support.<br>
            © ${new Date().getFullYear()} SwiftCart. All rights reserved.
          </p>
        </div>
      `,
    };

    // Mail send karna
    const info = await transporter.sendMail(mailOptions);
    console.log(`Approval email sent to ${email} (ID: ${info.messageId})`);
    
    // Function se true return karna taaki controller ko pata chal jaye email chala gaya h
    return { success: true, message: "Email sent successfully" };

  } catch (error) {
    console.error(`Error sending approval email to ${email}:`, error);
    return { success: false, error: error.message };
  }
}