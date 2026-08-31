import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Twilio client
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

let client: ReturnType<typeof twilio> | null = null;

if (!accountSid || !authToken || !twilioPhoneNumber) {
  console.warn("Twilio credentials are missing in environment variables. SMS features will not work.");
} else {
  client = twilio(accountSid, authToken);
}

/**
 * ALWAYS sends SMS (ignores NODE_ENV)
 * @param phoneNumber Recipient's E.164 formatted number (e.g., +1234567890)
 * @param otp The OTP code to send
 * @returns true if sent, false if failed
 */
export async function sendOtpSms(phoneNumber: string, otp: string): Promise<boolean> {
  console.log(`SENDING SMS to ${phoneNumber} with OTP: ${otp}`);

  if (!client || !twilioPhoneNumber) {
    console.warn("Twilio is not configured. SMS not sent.");
    return false;
  }

  try {
    const message = await client.messages.create({
      body: `Your verification code: ${otp} (expires in 5 minutes)`,
      from: twilioPhoneNumber,
      to: phoneNumber,
    });

    console.log(`✅ SMS sent! Twilio SID: ${message.sid}`);
    return true;
  } catch (error) {
    console.error("❌ Failed to send SMS:", error);
    return false;
  }
}

/**
 * Formats a phone number to E.164 standard
 * @param countryCode e.g., "+1" (US), "+44" (UK)
 * @param phoneNumber Local number (e.g., "6505551234")
 * @returns E.164 formatted number (e.g., "+16505551234")
 */
export function formatPhoneNumber(countryCode: string, phoneNumber: string): string {
  const digitsOnly = (str: string) => str.replace(/\D/g, '');
  return `+${digitsOnly(countryCode)}${digitsOnly(phoneNumber)}`;
}