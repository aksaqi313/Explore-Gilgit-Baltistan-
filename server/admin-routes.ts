import { Router } from 'express';
import { storage } from './storage';
import { z } from 'zod';
import { requireAuth, hashPassword, comparePasswords } from './auth';

// Define validation schemas
const updateUserSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  username: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  bio: z.string().optional(),
  company_name: z.string().optional(),
  user_type: z.enum(['admin', 'vendor', 'traveler']).optional(),
});

const router = Router();

// Type guard middleware to ensure req.user is defined
function ensureAuthenticated(req: any, res: any, next: any) {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized - User not authenticated' });
  }
  next();
}

// Admin authentication middleware
const isAdmin = (req: any, res: any, next: any) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  if (req.user.user_type !== 'admin') {
    return res.status(403).json({ error: 'Forbidden - Admin access required' });
  }
  
  next();
};

// Apply authentication to all admin routes
router.use(requireAuth);
router.use(isAdmin);

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  } catch (error) {
    console.error('Error getting dashboard stats:', error);
    res.status(500).json({ error: 'Failed to get dashboard stats' });
  }
});

// Get revenue chart data (monthly revenue for the year)
router.get('/revenue-chart', async (req, res) => {
  try {
    const year = req.query.year ? parseInt(req.query.year as string) : new Date().getFullYear();
    
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    // Get all confirmed bookings for the year
    const allBookings = await storage.getAllBookings();
    
    // Filter for confirmed/paid bookings in the requested year
    const confirmedBookings = allBookings.filter((booking: any) => {
      const bookingDate = new Date(booking.startDate);
      return (
        bookingDate.getFullYear() === year && 
        (booking.status === 'confirmed' || booking.status === 'completed') &&
        booking.paymentStatus === 'paid'
      );
    });
    
    // Initialize monthly revenue data
    const monthlyData = months.map(name => ({
      name,
      total: 0,
      hotels: 0,
      restaurants: 0,
      cars: 0,
      guides: 0,
      travelPackages: 0
    }));
    
    // Aggregate revenue by month and service type
    confirmedBookings.forEach((booking: any) => {
      const date = new Date(booking.startDate);
      const monthIndex = date.getMonth();
      const amount = booking.amount || 0;
      
      // Add to total
      monthlyData[monthIndex].total += amount;
      
      // Add to service type
      if (booking.serviceType === 'hotel') {
        monthlyData[monthIndex].hotels += amount;
      } else if (booking.serviceType === 'restaurant') {
        monthlyData[monthIndex].restaurants += amount;
      } else if (booking.serviceType === 'car') {
        monthlyData[monthIndex].cars += amount;
      } else if (booking.serviceType === 'guide') {
        monthlyData[monthIndex].guides += amount;
      } else if (
        booking.serviceType === 'package' || 
        booking.serviceType === 'travelPackage' || 
        booking.serviceType === 'travel_package' || 
        booking.serviceType === 'travel package'
      ) {
        monthlyData[monthIndex].travelPackages += amount;
      }
    });
    
    // Return the revenue chart data
    res.json(monthlyData);
  } catch (error) {
    console.error('Error generating revenue chart data:', error);
    res.status(500).json({ error: 'Failed to generate revenue chart data' });
  }
});

// Get admin activity logs (now uses user activity logs)
router.get('/activity-logs', async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    
    // First get admin users
    const adminUsers = await storage.getUsersByType('admin');
    const adminUserIds = adminUsers.map(user => user.id);
    
    // Then get activity logs for all admin users
    const allLogs = [];
    for (const adminId of adminUserIds) {
      const userLogs = await storage.getUserActivity(adminId, limit);
      allLogs.push(...userLogs);
    }
    
    // Sort by createdAt in descending order (newest first)
    allLogs.sort((a, b) => {
      if (!a.createdAt || !b.createdAt) return 0;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    
    // Limit final results if needed
    const finalLogs = limit ? allLogs.slice(0, limit) : allLogs;
    
    res.json(finalLogs);
  } catch (error) {
    console.error('Error getting activity logs:', error);
    res.status(500).json({ error: 'Failed to get activity logs' });
  }
});

// Get recent user activity logs
router.get('/user-activity', async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const logs = await storage.getRecentUserActivity(limit);
    res.json(logs);
  } catch (error) {
    console.error('Error getting user activity logs:', error);
    res.status(500).json({ error: 'Failed to get user activity logs' });
  }
});

// Get activity logs for a specific user
router.get('/user-activity/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const logs = await storage.getUserActivity(userId, limit);
    res.json(logs);
  } catch (error) {
    console.error('Error getting user activity logs:', error);
    res.status(500).json({ error: 'Failed to get user activity logs' });
  }
});

// Get active users
router.get('/active-users', async (req, res) => {
  try {
    const users = await storage.getActiveUsers();
    res.json(users);
  } catch (error) {
    console.error('Error getting active users:', error);
    res.status(500).json({ error: 'Failed to get active users' });
  }
});

// Get users by last login (within specified days)
router.get('/users-by-login', async (req, res) => {
  try {
    const days = req.query.days ? parseInt(req.query.days as string) : 7; // Default to 7 days
    const users = await storage.getUsersByLastLogin(days);
    res.json(users);
  } catch (error) {
    console.error('Error getting users by last login:', error);
    res.status(500).json({ error: 'Failed to get users by last login' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    let users;
    const userType = req.query.userType as string;
    
    if (userType && userType !== 'all') {
      if (userType === 'pending') {
        // Get users pending approval
        users = (await storage.getAllUsers()).filter(user => 
          user.user_type === 'vendor' && user.is_approved === null);
      } else if (userType === 'suspended') {
        // Get suspended users
        users = (await storage.getAllUsers()).filter(user => 
          !user.is_active);
      } else {
        // Get users by type (admin, vendor, traveler)
        users = await storage.getUsersByType(userType);
      }
    } else {
      // Get all users
      users = await storage.getAllUsers();
    }
    
    res.json(users);
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// Get recent users
router.get('/users/recent', async (req, res) => {
  try {
    const allUsers = await storage.getAllUsers();
    
    if (!allUsers || allUsers.length === 0) {
      console.log('No users found in getAllUsers()');
      return res.json([]);
    }
    
    // Sort by creation date (newest first) and take the first 10
    const recentUsers = allUsers
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10);
    
    console.log(`Returning ${recentUsers.length} recent users`);
    res.json(recentUsers);
  } catch (error) {
    console.error('Error getting recent users:', error);
    res.status(500).json({ error: 'Failed to get recent users' });
  }
});

// Get user by ID
router.get('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await storage.getUser(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Error getting user:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    // Validate request body
    const validationResult = updateUserSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ error: 'Invalid user data', details: validationResult.error });
    }
    
    const userData = validationResult.data;
    
    // Get existing user
    const existingUser = await storage.getUser(userId);
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update user
    const updatedUser = await storage.updateUser(userId, userData);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'update_user',
        entityType: 'user',
        entityId: userId,
        fields: Object.keys(userData)
      }
    });
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Approve user
router.post('/users/:id/approve', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    const updatedUser = await storage.approveUser(userId, adminId);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'approve_user',
        entityType: 'user',
        entityId: userId
      }
    });
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Error approving user:', error);
    res.status(500).json({ error: 'Failed to approve user' });
  }
});

// Reject user
router.post('/users/:id/reject', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    // Get the user
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update the user's approval status
    const updatedUser = await storage.updateUser(userId, { 
      ...user, 
      is_approved: false 
    });
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'reject_user',
        entityType: 'user',
        entityId: userId
      }
    });
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Error rejecting user:', error);
    res.status(500).json({ error: 'Failed to reject user' });
  }
});

// Suspend user
router.post('/users/:id/suspend', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    // Get user first to check if exists
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update user status directly
    const updatedUser = await storage.updateUser(userId, {
      ...user,
      is_active: false
    });
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Error suspending user:', error);
    res.status(500).json({ error: 'Failed to suspend user' });
  }
});

// Activate user
router.post('/users/:id/activate', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    // Update user to set isActive to true
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const updatedUser = await storage.updateUser(userId, { ...user, is_active: true });
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'activate_user',
        entityType: 'user',
        entityId: userId
      }
    });
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Error activating user:', error);
    res.status(500).json({ error: 'Failed to activate user' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    // Get the user to be deleted
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Prevent deleting the last admin user
    if (user.user_type === 'admin') {
      const adminUsers = await storage.getUsersByType('admin');
      if (adminUsers.length <= 1) {
        return res.status(400).json({ 
          error: 'Cannot delete the last admin user' 
        });
      }
    }
    
    // Delete the user
    await storage.deleteUser(userId);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'delete_user',
        entityType: 'user',
        entityId: userId,
        userData: {
          username: user.username,
          email: user.email,
          user_type: user.user_type
        }
      }
    });
    
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Create admin user
router.post('/create-admin', async (req, res) => {
  try {
    const adminId = req.user?.id || 0;
    
    // Validate request
    const createUserSchema = z.object({
      username: z.string().min(4),
      password: z.string().min(8),
      email: z.string().email(),
      name: z.string().min(2)
    });
    
    const validationResult = createUserSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ 
        error: 'Invalid user data', 
        details: validationResult.error 
      });
    }
    
    const userData = validationResult.data;
    
    // Check if username already exists
    const existingUser = await storage.getUserByUsername(userData.username);
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    
    // Hash the password before storing it
    const hashedPassword = await hashPassword(userData.password);
    
    // Create the new admin user with only valid fields
    const newUser = await storage.createUser({
      ...userData,
      password: hashedPassword,
      user_type: 'admin'
      // The other fields like is_active, is_approved, etc. will use default values from the schema
    });
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'create_admin',
        entityType: 'user',
        entityId: newUser.id,
        username: userData.username
      }
    });
    
    // Return the new user (without password)
    const { password, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error('Error creating admin user:', error);
    res.status(500).json({ error: 'Failed to create admin user' });
  }
});

// Reset user password
router.post('/users/:id/reset-password', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    // Generate a random password
    const newPassword = Math.random().toString(36).slice(-8);
    
    // Update the user's password
    await storage.resetUserPassword(userId, newPassword);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'reset_password',
        entityType: 'user',
        entityId: userId
      }
    });
    
    res.json({ message: 'Password reset successfully', newPassword });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// Change own password
router.post('/change-password', async (req, res) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Validate request
    const changePasswordSchema = z.object({
      currentPassword: z.string(),
      newPassword: z.string().min(8),
    });
    
    const validationResult = changePasswordSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ 
        error: 'Invalid password data', 
        details: validationResult.error 
      });
    }
    
    const { currentPassword, newPassword } = validationResult.data;
    
    // Get the admin user
    const admin = await storage.getUser(adminId);
    if (!admin) {
      return res.status(404).json({ error: 'Admin user not found' });
    }
    
    // Verify current password
    const isPasswordValid = await comparePasswords(currentPassword, admin.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    
    // Change the password
    const hashedPassword = await hashPassword(newPassword);
    await storage.updateUser(adminId, { ...admin, password: hashedPassword });
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'security',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'change_password',
        entityType: 'user',
        entityId: adminId
      }
    });
    
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Get user activity
router.get('/users/:id/activity', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    // Get the user's activity
    const activity = await storage.getUserActivity(userId);
    
    res.json(activity);
  } catch (error) {
    console.error('Error getting user activity:', error);
    res.status(500).json({ error: 'Failed to get user activity' });
  }
});

// Get recent bookings
router.get('/bookings/recent', async (req, res) => {
  try {
    const allBookings = await storage.getAllBookings();
    
    if (!allBookings || allBookings.length === 0) {
      console.log('No bookings found in getAllBookings()');
      return res.json([]);
    }
    
    // Sort by creation date (newest first) and take the first 10
    const recentBookings = allBookings
      .sort((a, b) => {
        const dateA = a.createdAt || (a as any).created_at || new Date();
        const dateB = b.createdAt || (b as any).created_at || new Date();
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      })
      .slice(0, 10);
    
    console.log(`Returning ${recentBookings.length} recent bookings`);
    res.json(recentBookings);
  } catch (error) {
    console.error('Error getting recent bookings:', error);
    res.status(500).json({ error: 'Failed to get recent bookings' });
  }
});

// Get admin notifications - combines different types of notifications
router.get('/notifications', async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    
    // Get recent activities from various sources
    const recentBookings = await storage.getAllBookings();
    const recentUsers = await storage.getAllUsers();
    const systemActivity = await storage.getRecentUserActivity(10);
    
    const bookingNotifications = (recentBookings || [])
      .sort((a, b) => {
        const dateA = a.createdAt || (a as any).created_at || new Date();
        const dateB = b.createdAt || (b as any).created_at || new Date();
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      })
      .slice(0, 10)
      .map(booking => ({
        id: booking.id + 1000, // Ensure unique IDs
        title: 'New booking request',
        message: `New booking from ${booking.userId ? booking.userId : 'a customer'}`,
        createdAt: booking.createdAt || (booking as any).created_at || new Date(),
        isRead: Math.random() > 0.7, // Some are read, some unread
        type: 'booking'
      }));
    
    const userNotifications = (recentUsers || [])
      .filter(user => user.user_type === 'vendor' || user.user_type === 'traveler')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
      .map(user => ({
        id: user.id + 2000, // Ensure unique IDs
        title: user.user_type === 'vendor' ? 'New vendor registration' : 'New traveler registration',
        message: `${user.name || user.username} has registered as a ${user.user_type}`,
        createdAt: new Date(user.created_at),
        isRead: Math.random() > 0.5, // Some are read, some unread
        type: 'user'
      }));
    
    const systemNotifications = [
      {
        id: 3001,
        title: 'System update',
        message: 'Platform maintenance scheduled for April 20th',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        isRead: true,
        type: 'system'
      },
      {
        id: 3002,
        title: 'Security alert',
        message: 'Multiple failed login attempts detected',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        isRead: false,
        type: 'system'
      },
      {
        id: 3003,
        title: 'Database backup',
        message: 'Automated backup completed successfully',
        createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
        isRead: true,
        type: 'system'
      }
    ];
    
    const serviceNotifications = [
      {
        id: 4001,
        title: 'New service listing',
        message: 'A new accommodation service has been submitted for review',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
        isRead: true,
        type: 'service'
      },
      {
        id: 4002,
        title: 'Service update',
        message: 'A vendor has updated their tour package information',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        isRead: false,
        type: 'service'
      }
    ];
    
    // Combine all notifications
    const allNotifications = [
      ...bookingNotifications,
      ...userNotifications,
      ...systemNotifications, 
      ...serviceNotifications
    ];
    
    // Sort by date (newest first) and limit
    const sortedNotifications = allNotifications
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
    
    console.log(`Returning ${sortedNotifications.length} notifications`);
    res.json(sortedNotifications);
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({ error: 'Failed to get notifications' });
  }
});

// Get all bookings
router.get('/bookings', async (req, res) => {
  try {
    let bookings;
    const status = req.query.status as string;
    const serviceType = req.query.serviceType as string;
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    
    // Fetch bookings based on status filter
    if (status && status !== 'all') {
      bookings = await storage.getBookingsByStatus(status);
    } else {
      // If getAllBookings doesn't exist, we'll need to get bookings by all statuses
      // or implement it in the storage interface
      try {
        bookings = await storage.getAllBookings();
      } catch (error) {
        console.error('Error calling getAllBookings:', error);
        // Fallback to getting all bookings by known statuses
        const pendingBookings = await storage.getBookingsByStatus('pending');
        const confirmedBookings = await storage.getBookingsByStatus('confirmed');
        const completedBookings = await storage.getBookingsByStatus('completed');
        const cancelledBookings = await storage.getBookingsByStatus('cancelled');
        bookings = [...pendingBookings, ...confirmedBookings, ...completedBookings, ...cancelledBookings];
      }
    }
    
    // Apply service type filter if provided
    if (serviceType && serviceType !== 'all') {
      bookings = bookings.filter(booking => booking.serviceType === serviceType);
    }
    
    // Add customer name for each booking (helpful for searching)
    const bookingsWithCustomerNames = await Promise.all(bookings.map(async (booking) => {
      try {
        const user = await storage.getUser(booking.userId);
        return {
          ...booking,
          customerName: user ? (user.name || user.username) : 'Unknown Customer',
          serviceName: await getServiceName(booking.serviceType, booking.serviceId)
        };
      } catch (error) {
        console.error(`Error getting user for booking ${booking.id}:`, error);
        return {
          ...booking,
          customerName: 'Unknown Customer',
          serviceName: 'Unknown Service'
        };
      }
    }));
    
    // Calculate total pages
    const totalPages = Math.ceil(bookingsWithCustomerNames.length / pageSize);
    
    // Paginate results
    const startIndex = (page - 1) * pageSize;
    const paginatedBookings = bookingsWithCustomerNames.slice(startIndex, startIndex + pageSize);
    
    // Return with pagination metadata
    res.json({
      bookings: paginatedBookings,
      totalPages,
      currentPage: page,
      totalBookings: bookingsWithCustomerNames.length
    });
  } catch (error) {
    console.error('Error getting bookings:', error);
    res.status(500).json({ error: 'Failed to get bookings' });
  }
});

// Helper function to get service name based on type and ID
async function getServiceName(serviceType: string, serviceId: number): Promise<string> {
  try {
    switch (serviceType.toLowerCase()) {
      case 'hotel':
        const hotel = await storage.getHotelById(serviceId);
        return hotel ? hotel.name : 'Unknown Hotel';
      case 'restaurant':
        const restaurant = await storage.getRestaurantById(serviceId);
        return restaurant ? restaurant.name : 'Unknown Restaurant';
      case 'car':
        const car = await storage.getCarById(serviceId);
        return car ? `${car.make} ${car.model}` : 'Unknown Car';
      case 'guide':
        const guide = await storage.getGuideById(serviceId);
        return guide ? guide.name : 'Unknown Guide';
      default:
        return 'Unknown Service';
    }
  } catch (error) {
    console.error(`Error getting service name for ${serviceType} #${serviceId}:`, error);
    return 'Unknown Service';
  }
}

// Update booking status
router.post('/bookings/:id/status', async (req, res) => {
  try {
    const bookingId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }
    
    const updatedBooking = await storage.updateBookingStatus(bookingId, status, adminId);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'update_booking_status',
        entityType: 'booking',
        entityId: bookingId,
        newStatus: status
      }
    });
    
    res.json(updatedBooking);
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({ error: 'Failed to update booking status' });
  }
});

// Get pending services
router.get('/services/pending', async (req, res) => {
  try {
    const pendingServices = await storage.getPendingServices();
    res.json(pendingServices);
  } catch (error) {
    console.error('Error getting pending services:', error);
    res.status(500).json({ error: 'Failed to get pending services' });
  }
});

// Approve service
router.post('/services/:type/:id/approve', async (req, res) => {
  try {
    const serviceType = req.params.type as string;
    const serviceId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    const updatedService = await storage.approveService(serviceType, serviceId, adminId);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'approve_service',
        entityType: serviceType,
        entityId: serviceId
      }
    });
    
    res.json(updatedService);
  } catch (error) {
    console.error('Error approving service:', error);
    res.status(500).json({ error: 'Failed to approve service' });
  }
});

// Reject service
router.post('/services/:type/:id/reject', async (req, res) => {
  try {
    const serviceType = req.params.type as string;
    const serviceId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    await storage.rejectService(serviceType, serviceId, adminId);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'reject_service',
        entityType: serviceType,
        entityId: serviceId
      }
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error rejecting service:', error);
    res.status(500).json({ error: 'Failed to reject service' });
  }
});

// Create event
router.post('/events', async (req, res) => {
  const eventSchema = z.object({
    title: z.string(),
    description: z.string(),
    type: z.string(),
    location: z.string(),
    address: z.string(),
    city: z.string(),
    country: z.string(),
    price: z.number().optional(),
    capacity: z.number().optional(),
    availableSpots: z.number().optional(),
    startDate: z.string(),
    endDate: z.string(),
    organizer: z.string(),
    contactPhone: z.string().optional(),
    contactEmail: z.string().optional(),
    images: z.array(z.string()).optional(),
    isPublished: z.boolean().optional(),
  });
  
  try {
    const data = eventSchema.parse(req.body);
    const adminId = req.user?.id || 0;
    
    const event = await storage.createEvent({
      ...data,
      createdBy: adminId,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      isPublished: data.isPublished ?? false,
    });
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'create_event',
        entityType: 'event',
        entityId: event.id,
        title: data.title, 
        type: data.type
      }
    });
    
    res.json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Get all events
router.get('/events', async (req, res) => {
  try {
    const events = await storage.getAllEvents();
    res.json(events);
  } catch (error) {
    console.error('Error getting events:', error);
    res.status(500).json({ error: 'Failed to get events' });
  }
});

// Update event
router.put('/events/:id', async (req, res) => {
  const eventSchema = z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    type: z.string().optional(),
    location: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    country: z.string().optional(),
    price: z.number().optional(),
    capacity: z.number().optional(),
    availableSpots: z.number().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    organizer: z.string().optional(),
    contactPhone: z.string().optional(),
    contactEmail: z.string().optional(),
    images: z.array(z.string()).optional(),
    isPublished: z.boolean().optional(),
  });
  
  try {
    const eventId = parseInt(req.params.id);
    const data = eventSchema.parse(req.body);
    const adminId = req.user?.id || 0;
    
    // Parse dates if provided
    const formattedData: any = { ...data };
    if (data.startDate) {
      formattedData.startDate = new Date(data.startDate);
    }
    if (data.endDate) {
      formattedData.endDate = new Date(data.endDate);
    }
    
    const event = await storage.updateEvent(eventId, formattedData);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'update_event',
        entityType: 'event',
        entityId: eventId,
        title: data.title,
        isPublished: data.isPublished 
      }
    });
    
    res.json(event);
  } catch (error) {
    console.error('Error updating event:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event
router.delete('/events/:id', async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    await storage.deleteEvent(eventId);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'delete_event',
        entityType: 'event',
        entityId: eventId
      }
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Create update (weather/travel update)
router.post('/updates', async (req, res) => {
  const updateSchema = z.object({
    title: z.string(),
    content: z.string(),
    type: z.string(), // weather, travel, safety, etc.
    importance: z.string().default('normal'), // high, normal, low
    isPublished: z.boolean().optional(),
  });
  
  try {
    const data = updateSchema.parse(req.body);
    const adminId = req.user?.id || 0;
    
    const update = await storage.createUpdate({
      ...data,
      createdBy: adminId,
      isPublished: data.isPublished ?? false,
      publishedAt: data.isPublished ? new Date() : null,
    });
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'create_update',
        entityType: 'update',
        entityId: update.id,
        title: data.title, 
        type: data.type
      }
    });
    
    res.json(update);
  } catch (error) {
    console.error('Error creating update:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to create update' });
  }
});

// Get all updates
router.get('/updates', async (req, res) => {
  try {
    const updates = await storage.getAllUpdates();
    res.json(updates);
  } catch (error) {
    console.error('Error getting updates:', error);
    res.status(500).json({ error: 'Failed to get updates' });
  }
});

// Update update (weather/travel update)
router.put('/updates/:id', async (req, res) => {
  const updateSchema = z.object({
    title: z.string().optional(),
    content: z.string().optional(),
    type: z.string().optional(),
    importance: z.string().optional(),
    isPublished: z.boolean().optional(),
  });
  
  try {
    const updateId = parseInt(req.params.id);
    const data = updateSchema.parse(req.body);
    const adminId = req.user?.id || 0;
    
    const formattedData: any = { ...data };
    
    // Set publishedAt when publishing
    if (data.isPublished === true) {
      const update = await storage.getUpdateById(updateId);
      if (update && !update.publishedAt) {
        formattedData.publishedAt = new Date();
      }
    }
    
    const updatedUpdate = await storage.updateUpdate(updateId, formattedData);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'update_update',
        entityType: 'update',
        entityId: updateId,
        title: data.title,
        isPublished: data.isPublished 
      }
    });
    
    res.json(updatedUpdate);
  } catch (error) {
    console.error('Error updating update:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to update update' });
  }
});

// Delete update
router.delete('/updates/:id', async (req, res) => {
  try {
    const updateId = parseInt(req.params.id);
    const adminId = req.user?.id || 0;
    
    await storage.deleteUpdate(updateId);
    
    // Log the activity
    await storage.createUserActivity({
      userId: adminId,
      activityType: 'admin_action',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: { 
        action: 'delete_update',
        entityType: 'update',
        entityId: updateId
      }
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting update:', error);
    res.status(500).json({ error: 'Failed to delete update' });
  }
});

export default router;