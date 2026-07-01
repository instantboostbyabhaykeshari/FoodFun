exports.OTPVerificationEmail = (email, otp) => {
  return `<!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <title>FoodFun Login Verification</title>
  </head>
  <body>
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #1a1a1a;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #e85d04; margin: 0; font-size: 28px;">FoodFun</h1>
        <p style="color: #666; margin-top: 8px;">Delicious food, delivered fast</p>
      </div>
      <h2 style="color: #333; font-size: 20px;">Login Verification</h2>
      <p>Hi ${email},</p>
      <p>Use the OTP below to sign in to your FoodFun account:</p>
      <div style="background: #fff5eb; border: 2px dashed #e85d04; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #e85d04; border-radius: 8px; margin: 24px 0;">
        ${otp}
      </div>
      <p style="color: #666;">This OTP is valid for <strong>10 minutes</strong>.</p>
      <p style="color: #999; font-size: 13px; text-align: center; margin-top: 32px;">© ${new Date().getFullYear()} FoodFun. All rights reserved.</p>
    </div>
  </body>
  </html>`;
};
