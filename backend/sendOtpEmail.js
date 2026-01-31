const sgMail = require("@sendgrid/mail");

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendOtpEmail(toEmail, otp) {
  const msg = {
    to: toEmail,
    from: process.env.SENDGRID_FROM_EMAIL,
    subject: "Your Smart Voting OTP",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; color: #1f2937;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="color: #1e3a8a; margin: 0;">Smart Voting System</h2>
          <div style="height: 4px; width: 48px; background-color: #d4af37; margin: 8px auto; border-radius: 9999px;"></div>
        </div>
        
        <p style="font-size: 16px; line-height: 24px; margin-bottom: 16px;">Hello,</p>
        <p style="font-size: 16px; line-height: 24px; margin-bottom: 24px;">Your One-Time Password (OTP) for the Smart Voting System is:</p>
        
        <div style="background-color: #f3f4f6; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <h1 style="font-size: 32px; letter-spacing: 8px; color: #1e3a8a; margin: 0; font-family: monospace;">${otp}</h1>
        </div>
        
        <p style="font-size: 14px; color: #6b7280; text-align: center; margin-bottom: 24px;">
          This OTP is valid for 5 minutes and should not be shared with anyone.
        </p>
        
        <div style="border-top: 1px solid #e5e7eb; pt-24; margin-top: 24px;">
          <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">
            If you didn't request this email, you can safely ignore it.
          </p>
        </div>
      </div>
    `,
  };

  try {
    await sgMail.send(msg);
    console.log(`[SendGrid] OTP sent successfully to ${toEmail}`);
    return { success: true };
  } catch (error) {
    console.error("[SendGrid] Error sending email:", error);
    let errorMessage = error.message;
    if (error.response) {
      console.error(error.response.body);
      errorMessage = JSON.stringify(error.response.body) || error.message;
    }
    return { success: false, error: errorMessage };
  }
}

module.exports = sendOtpEmail;
