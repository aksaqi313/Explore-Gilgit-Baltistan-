import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";

// Function to detect device type from user agent
function detectDeviceType(userAgent?: string): string {
  if (!userAgent) return 'unknown';
  
  const ua = userAgent.toLowerCase();
  
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobile))/i.test(ua)) {
    return 'tablet';
  }
  
  if (/mobile|iphone|ipod|blackberry|opera mini|iemobile|windows phone|android/i.test(ua)) {
    return 'mobile';
  }
  
  return 'desktop';
}

// Function to detect browser information from user agent
function detectBrowserInfo(userAgent?: string): string {
  if (!userAgent) return 'unknown';
  
  // Detect browser name and version
  if (userAgent.includes('Firefox/')) {
    const version = userAgent.match(/Firefox\/([0-9.]+)/);
    return `Firefox ${version ? version[1] : ''}`;
  } else if (userAgent.includes('Chrome/') && !userAgent.includes('Edg/')) {
    const version = userAgent.match(/Chrome\/([0-9.]+)/);
    return `Chrome ${version ? version[1] : ''}`;
  } else if (userAgent.includes('Safari/') && !userAgent.includes('Chrome/')) {
    const version = userAgent.match(/Version\/([0-9.]+)/);
    return `Safari ${version ? version[1] : ''}`;
  } else if (userAgent.includes('Edg/')) {
    const version = userAgent.match(/Edg\/([0-9.]+)/);
    return `Edge ${version ? version[1] : ''}`;
  } else if (userAgent.includes('OPR/') || userAgent.includes('Opera/')) {
    const version = userAgent.match(/OPR\/([0-9.]+)/) || userAgent.match(/Opera\/([0-9.]+)/);
    return `Opera ${version ? version[1] : ''}`;
  } else if (userAgent.includes('MSIE ') || userAgent.includes('Trident/')) {
    const version = userAgent.match(/MSIE ([0-9.]+)/) || userAgent.match(/rv:([0-9.]+)/);
    return `Internet Explorer ${version ? version[1] : ''}`;
  }
  
  return 'unknown';
}

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

import * as bcrypt from 'bcrypt';

export async function comparePasswords(supplied: string, stored: string) {
  // Handle bcrypt passwords (starting with $2a$ or $2b$)
  if (stored.startsWith('$2a$') || stored.startsWith('$2b$')) {
    try {
      return await bcrypt.compare(supplied, stored);
    } catch (error) {
      console.error("Bcrypt comparison error:", error);
      return false;
    }
  }
  
  // Otherwise, use scrypt for normal passwords
  try {
    const [hashed, salt] = stored.split(".");
    if (!salt) {
      throw new Error("Invalid password format: no salt found");
    }
    const hashedBuf = Buffer.from(hashed, "hex");
    const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
    return timingSafeEqual(hashedBuf, suppliedBuf);
  } catch (error) {
    console.error("Password comparison error:", error);
    return false;
  }
}

// Middleware to ensure user is authenticated
export function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || 'smart-tour-guide-secret',
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      secure: process.env.NODE_ENV === 'production',
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        console.log(`Authentication attempt for username: ${username}`);
        const user = await storage.getUserByUsername(username);
        
        if (!user) {
          console.log(`User not found: ${username}`);
          
          // Log failed login attempt
          try {
            await storage.createUserActivity({
              userId: 0, // Use 0 for non-existent users
              activityType: 'login_attempt',
              loginStatus: 'failed',
              details: { reason: 'user_not_found', username }
            });
          } catch (logError) {
            console.error('Error logging failed login attempt:', logError);
          }
          
          return done(null, false, { message: 'Invalid username or password' });
        }
        
        console.log(`User found: ${user.username}, user_type: ${user.user_type}`);
        const passwordValid = await comparePasswords(password, user.password);
        console.log(`Password validation result: ${passwordValid ? 'Valid' : 'Invalid'}`);
        
        if (!passwordValid) {
          // Log failed login attempt with invalid password
          try {
            await storage.createUserActivity({
              userId: user.id,
              activityType: 'login_attempt',
              loginStatus: 'failed',
              details: { reason: 'invalid_password' }
            });
          } catch (logError) {
            console.error('Error logging failed login attempt:', logError);
          }
          
          return done(null, false, { message: 'Invalid username or password' });
        }

        // Check if user is inactive
        if (!user.is_active) {
          try {
            await storage.createUserActivity({
              userId: user.id,
              activityType: 'login_attempt', 
              loginStatus: 'failed',
              details: { reason: 'account_inactive' }
            });
          } catch (logError) {
            console.error('Error logging failed login attempt:', logError);
          }
          
          return done(null, false, { 
            message: 'Your account has been deactivated. Please contact the administrator.',
            code: 'INACTIVE_ACCOUNT' 
          });
        } else {
          console.log(`Authentication successful for: ${user.username} (${user.user_type})`);
          
          // Update user's last_login and login_count
          const now = new Date();
          try {
            await storage.updateUser(user.id, {
              last_login: now,
              login_count: (user.login_count || 0) + 1,
              status: 'online'
            });
          } catch (updateError) {
            console.error('Error updating user login status:', updateError);
          }
          
          return done(null, user);
        }
      } catch (error) {
        console.error('Authentication error:', error);
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: unknown, done) => {
    try {
      // Ensure id is a number to prevent invalid input to the database
      const userId = typeof id === 'number' ? id : parseInt(id as string, 10);
      
      // Check if userId is a valid number
      if (isNaN(userId)) {
        return done(new Error('Invalid user ID'), null);
      }
      
      const user = await storage.getUser(userId);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      const { email, username, name, userType, companyName, password } = req.body;
      
      // Check if email already exists
      const existingUserByEmail = await storage.getUserByEmail(email);
      if (existingUserByEmail) {
        return res.status(400).json({ message: "Email already in use" });
      }
      
      // Check if username already exists
      const existingUserByUsername = await storage.getUserByUsername(username);
      if (existingUserByUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Prepare user data with all required fields
      const userData = {
        username,
        email,
        name,
        user_type: userType || 'vendor', // Map to correct field name in database
        password: await hashPassword(password),
        company_name: companyName || null,
        phone: null,
        address: null,
        bio: null,
        city: null,
        country: null,
        is_approved: true,
        is_active: true,
        login_count: 0
      };
      
      console.log("Registering new user:", {
        username,
        email,
        userType
      });

      // Create the user with validated data
      const user = await storage.createUser(userData);

      // Log the user in
      req.login(user, (err) => {
        if (err) return next(err);
        return res.status(201).json(user);
      });
    } catch (error) {
      console.error("Registration error:", error);
      next(error);
    }
  });

  app.post("/api/signin", passport.authenticate("local"), async (req, res) => {
    console.log("User signed in:", req.user);
    
    // Track user login activity
    try {
      if (req.user) {
        // Update last login time
        await storage.updateUser(req.user.id, { 
          last_login: new Date(),
          is_active: true
        });
        
        // Log user activity
        await storage.createUserActivity({
          userId: req.user.id,
          activityType: 'login',
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          deviceType: detectDeviceType(req.headers['user-agent']),
          browserInfo: detectBrowserInfo(req.headers['user-agent']),
          sessionId: req.sessionID,
          loginStatus: 'success',
          details: {
            method: 'signin',
            timestamp: new Date()
          }
        });
      }
    } catch (error) {
      console.error("Failed to log user activity:", error);
    }
    
    res.status(200).json(req.user);
  });

  // Also handle /api/login for compatibility
  app.post("/api/login", passport.authenticate("local"), async (req, res) => {
    console.log("User logged in:", req.user);
    
    // Track user login activity
    try {
      if (req.user) {
        // Update last login time
        await storage.updateUser(req.user.id, { 
          last_login: new Date(),
          is_active: true
        });
        
        // Log user activity
        await storage.createUserActivity({
          userId: req.user.id,
          activityType: 'login',
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          deviceType: detectDeviceType(req.headers['user-agent']),
          browserInfo: detectBrowserInfo(req.headers['user-agent']),
          sessionId: req.sessionID,
          loginStatus: 'success',
          details: {
            method: 'login',
            timestamp: new Date()
          }
        });
      }
    } catch (error) {
      console.error("Failed to log user activity:", error);
    }
    
    res.status(200).json(req.user);
  });

  app.post("/api/logout", async (req, res, next) => {
    console.log("Logout request received");
    if (!req.isAuthenticated()) {
      console.log("User not authenticated on logout request");
      return res.status(200).json({ message: "Not authenticated" });
    }
    
    try {
      // Log the logout activity before destroying the session
      if (req.user) {
        // Update user status to offline
        await storage.updateUser(req.user.id, {
          status: 'offline',
          last_login: new Date() // Use last_login as our activity tracker
        });
        
        // Log user activity
        await storage.createUserActivity({
          userId: req.user.id,
          activityType: 'logout',
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          deviceType: detectDeviceType(req.headers['user-agent']),
          browserInfo: detectBrowserInfo(req.headers['user-agent']),
          sessionId: req.sessionID,
          loginStatus: 'success',
          details: {
            timestamp: new Date()
          }
        });
      }
    } catch (error) {
      console.error("Failed to log logout activity:", error);
      // Continue with logout even if logging fails
    }
    
    req.logout((err) => {
      if (err) {
        console.error("Logout error:", err);
        return next(err);
      }
      console.log("User logged out successfully");
      req.session.destroy((err) => {
        if (err) {
          console.error("Session destruction error:", err);
          return next(err);
        }
        res.clearCookie('connect.sid');
        res.status(200).json({ message: "Logged out successfully" });
      });
    });
  });

  app.get("/api/me", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });

  // Also handle /api/user for compatibility
  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });
}
