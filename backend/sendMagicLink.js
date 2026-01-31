const { Resend } = require('resend');



async function sendMagicLink(toEmail, link) {
    try {
        if (!process.env.RESEND_API_KEY) {
            console.error('[Resend] Missing RESEND_API_KEY in environment variables');
            return { success: false, error: 'Internal Server Error: Missing Email Configuration' };
        }
        const resend = new Resend(process.env.RESEND_API_KEY);

        const { data, error } = await resend.emails.send({
            from: 'Smart Voting <onboarding@resend.dev>', // Default testing domain, user can change if they have domain
            to: toEmail,
            subject: 'Reset Your Password - Smart Voting',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h2 style="color: #1e3a8a; margin: 0; font-size: 24px;">Password Reset Request</h2>
                <div style="width: 50px; height: 4px; background-color: #d4af37; margin: 15px auto; border-radius: 2px;"></div>
            </div>

            <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                Hello,
            </p>
            <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                We received a request to reset your password for your Smart Voting account. 
                Click the button below to choose a new password.
            </p>

            <div style="text-align: center; margin: 40px 0;">
                <a href="${link}" style="background-color: #1e3a8a; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(30, 58, 138, 0.4);">
                    Reset Password
                </a>
            </div>

            <p style="color: #4b5563; font-size: 14px; line-height: 1.6; margin-bottom: 10px;">
                Or copy and paste this link into your browser:
            </p>
            <p style="margin-bottom: 30px; word-break: break-all;">
                <a href="${link}" style="color: #1e3a8a; font-size: 14px;">${link}</a>
            </p>

            <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
                <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                    If you didn't ask to reset your password, you can safely ignore this email.
                    <br>This link expires in 15 minutes.
                </p>
            </div>
        </div>
      `,
        });

        if (error) {
            console.error('[Resend] Error:', error);

            // Handle specific testing domain restriction
            if (error.statusCode === 403 && error.message.includes('own email address')) {
                const cleanMessage = `Resend Free Tier Restriction: You can only send to ${process.env.EMAIL_USER || 'your registered email'}. Verify your domain at resend.com to send to others.`;
                console.warn('[Resend Warning]', cleanMessage);
                return { success: false, error: cleanMessage };
            }

            return { success: false, error: error.message };
        }

        console.log(`[Resend] Magic link sent to ${toEmail}`);
        return { success: true, data };
    } catch (error) {
        console.error('[Resend] Exception:', error);
        return { success: false, error: error.message };
    }
}

module.exports = sendMagicLink;
