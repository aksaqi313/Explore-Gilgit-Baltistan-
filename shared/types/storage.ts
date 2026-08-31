import { 
  User, 
  Booking, 
  Hotel, 
  Restaurant, 
  Car, 
  Guide 
} from '../schema';

export interface AdminActivityLog {
  id: number;
  adminId: number;
  action: string;
  entityType: string;
  entityId: number;
  details: any;
  createdAt: Date;
}

export interface UserActivity {
  id: number;
  userId: number;
  action: string;
  entityType: string;
  entityId: number;
  details: any;
  timestamp: Date;
}

export interface UserManagementStorage {
  // User CRUD operations
  getUser(id: number): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  getUsersByType(userType: string): Promise<User[]>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Partial<User>): Promise<User>;
  updateUser(id: number, userData: Partial<User>): Promise<User>;
  deleteUser(id: number): Promise<void>;
  
  // User status management
  approveUser(userId: number, adminId: number): Promise<User>;
  rejectUser(userId: number, adminId: number): Promise<User>;
  suspendUser(userId: number, adminId: number): Promise<User>;
  activateUser(userId: number, adminId: number): Promise<User>;
  
  // User password management
  updateUserPassword(id: number, hashedPassword: string): Promise<void>;
  resetUserPassword(userId: number, newPassword: string): Promise<void>;
  
  // User activity tracking
  getUserActivity(userId: number): Promise<UserActivity[]>;
  logUserActivity(activity: Partial<UserActivity>): Promise<UserActivity>;
  
  // Admin activity logging
  logAdminActivity(log: Partial<AdminActivityLog>): Promise<AdminActivityLog>;
  getAdminActivityLogs(limit?: number): Promise<AdminActivityLog[]>;
  getAdminActivityLogsByAdminId(adminId: number): Promise<AdminActivityLog[]>;
  
  // OTP verification for password reset
  createOtp(userId: number, purpose: string): Promise<{ otp: string; expiresAt: Date }>;
  verifyOtp(userId: number, otp: string, purpose: string): Promise<boolean>;
  invalidateOtp(userId: number, purpose: string): Promise<void>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  checkOtpExists(userId: number, purpose: string): Promise<boolean>;
  getStoredOtp(userId: number, purpose: string): Promise<{ otp: string; expiresAt: Date } | null>;
  createUserActivity(activity: { userId: number; activityType: string; ipAddress?: string; userAgent?: string; details?: any }): Promise<any>;
}

export interface ServiceManagementStorage {
  // Service approval management
  getPendingServices(): Promise<{ 
    hotels: Hotel[], 
    restaurants: Restaurant[], 
    cars: Car[], 
    guides: Guide[] 
  }>;
  approveService(serviceType: string, serviceId: number, adminId: number): Promise<any>;
  rejectService(serviceType: string, serviceId: number, adminId: number): Promise<void>;
}

export interface BookingManagementStorage {
  // Booking management
  getAllBookings(): Promise<Booking[]>;
  getBookingsByStatus(status: string): Promise<Booking[]>;
  updateBookingStatus(id: number, status: string, adminId: number): Promise<Booking>;
}

export interface AdminDashboardStorage {
  // Dashboard statistics
  getDashboardStats(): Promise<{
    totalUsers: number;
    totalVendors: number;
    totalBookings: number;
    totalRevenue: number;
    activeListings: number;
    pendingApprovals: number;
    userGrowth: number;
    revenueGrowth: number;
    bookingGrowth: number;
    recentUsers: User[];
    recentBookings: Booking[];
  }>;
}

export interface IStorage extends UserManagementStorage, ServiceManagementStorage, BookingManagementStorage, AdminDashboardStorage {
  // Add any additional methods needed for comprehensive storage operations
  getUsersByType(userType: string): Promise<User[]>;
  getUserActivity(userId: number, limit?: number): Promise<UserActivity[]>;
  getRecentUserActivity(limit?: number): Promise<UserActivity[]>;
  getActiveUsers(): Promise<User[]>;
  getUsersByLastLogin(days: number): Promise<User[]>;
  getAllUsers(): Promise<User[]>;
}

export interface AdminStorage extends 
  UserManagementStorage, 
  ServiceManagementStorage, 
  BookingManagementStorage, 
  AdminDashboardStorage {
  // Placeholder for other admin-specific storage methods
} 