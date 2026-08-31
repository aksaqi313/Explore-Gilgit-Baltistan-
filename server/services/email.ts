import nodemailer from 'nodemailer';

// Configure transporter using environment variables
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send OTP verification email
 * @param email Recipient's email address
 * @param otp The OTP code to send
 * @param username The username of the recipient (optional)
 * @returns true if sent, false if failed
 */
export async function sendOtpEmail(email: string, otp: string, username?: string): Promise<boolean> {
  try {
    // Basic HTML template for OTP email
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #4f46e5;">Verification Code</h2>
        </div>
        <div style="margin-bottom: 30px;">
          <p>Hello ${username ? username : 'User'},</p>
          <p>Your verification code is:</p>
          <div style="text-align: center; margin: 30px 0;">
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #4f46e5; padding: 15px; background-color: #f5f5f5; border-radius: 5px;">${otp}</div>
          </div>
          <p>This code will expire in 5 minutes.</p>
          <p>If you didn't request this code, please ignore this email.</p>
        </div>
        <div style="text-align: center; font-size: 12px; color: #666; margin-top: 30px; padding-top: 15px; border-top: 1px solid #e0e0e0;">
          <p>This is an automated message, please do not reply.</p>
        </div>
      </div>
    `;

    const info = await transporter.sendMail({
      from: `"Tourism Hub" <${process.env.FROM_EMAIL}>`,
      to: email,
      subject: "Your Verification Code",
      text: `Your verification code is: ${otp} (expires in 5 minutes)`,
      html: htmlContent,
    });

    console.log(`Email sent successfully to ${email.slice(0, 3)}***${email.slice(email.indexOf('@'))}`);
    return true;
  } catch (error) {
    console.error("Failed to send verification email:", error);
    return false;
  }
}

/**
 * Verify if the email service is properly configured
 */
export async function verifyEmailConfig(): Promise<boolean> {
  try {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.FROM_EMAIL) {
      console.warn("Email service not fully configured - missing SMTP settings");
      return false;
    }
    
    await transporter.verify();
    console.log("Email service successfully configured");
    return true;
  } catch (error) {
    console.error("Email service configuration failed:", error);
    return false;
  }
} 