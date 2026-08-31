import 'express-session';

declare module 'express-session' {
  interface SessionData {
    mobileVerification?: {
      [phoneNumber: string]: {
        otp: string;
        expiresAt: Date;
      }
    };
    emailVerification?: {
      [email: string]: {
        otp: string;
        expiresAt: Date;
      }
    };
    verifiedPhones?: string[];
    verifiedEmails?: string[];
    resetTokens?: {
      [username: string]: {
        token: string;
        expiresAt: Date;
      }
    };
    passport?: any;
    [key: string]: any;
  }
} 