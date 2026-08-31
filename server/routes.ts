import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, hashPassword, comparePasswords } from "./auth";
import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { Car, Guide } from "@shared/schema";
import adminRoutes from "./admin-routes";
import blogRoutes from "./blog-routes";
import travelPackageRoutes from "./travel-package-routes";
import { setupChatbotRoutes } from "./chatbot-routes";
import { setupPaymentRoutes } from "./payment-routes";
import { sendOtpSms, formatPhoneNumber } from './services/twilio';
import { sendOtpEmail } from './services/email';
import { z } from 'zod';

// Configure multer for file uploads
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const userId = (req.user as any).id;
    const fileExtension = path.extname(file.originalname);
    const filename = `${userId}-${Date.now()}${fileExtension}`;
    cb(null, filename);
  }
});

const upload = multer({
  storage: multerStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);
  
  // Setup admin routes
  app.use('/api/admin', adminRoutes);
  
  // Setup blog routes
  app.use('/api', blogRoutes);
  
  // Setup travel package routes
  app.use('/api', travelPackageRoutes);
  
  // Setup chatbot routes
  app.use('/', setupChatbotRoutes(storage));
  
  // Setup payment routes
  app.use('/api/payment', setupPaymentRoutes(storage));

  // Define API routes
  // Hotels CRUD
  app.get("/api/hotels", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const hotels = await storage.getHotelsByUserId(userId);
    res.json(hotels);
  });

  app.get("/api/hotels/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const hotel = await storage.getHotelById(id);
    
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }
    
    if (hotel.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    res.json(hotel);
  });

  app.post("/api/hotels", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const hotel = await storage.createHotel({
      ...req.body,
      userId
    });
    
    res.status(201).json(hotel);
  });

  app.put("/api/hotels/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const hotel = await storage.getHotelById(id);
    
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }
    
    if (hotel.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const updatedHotel = await storage.updateHotel(id, req.body);
    res.json(updatedHotel);
  });

  app.delete("/api/hotels/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const hotel = await storage.getHotelById(id);
    
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }
    
    if (hotel.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    await storage.deleteHotel(id);
    res.status(204).send();
  });

  // Restaurants CRUD
  app.get("/api/restaurants", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const restaurants = await storage.getRestaurantsByUserId(userId);
    res.json(restaurants);
  });

  app.get("/api/restaurants/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const restaurant = await storage.getRestaurantById(id);
    
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }
    
    if (restaurant.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    res.json(restaurant);
  });

  app.post("/api/restaurants", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const restaurant = await storage.createRestaurant({
      ...req.body,
      userId
    });
    
    res.status(201).json(restaurant);
  });

  app.put("/api/restaurants/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const restaurant = await storage.getRestaurantById(id);
    
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }
    
    if (restaurant.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const updatedRestaurant = await storage.updateRestaurant(id, req.body);
    res.json(updatedRestaurant);
  });

  app.delete("/api/restaurants/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const restaurant = await storage.getRestaurantById(id);
    
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }
    
    if (restaurant.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    await storage.deleteRestaurant(id);
    res.status(204).send();
  });

  // Cars CRUD
  app.get("/api/cars", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const cars = await storage.getCarsByUserId(userId);
    res.json(cars);
  });

  app.get("/api/cars/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const car = await storage.getCarById(id);
    
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }
    
    if (car.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    res.json(car);
  });

  app.post("/api/cars", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      // Convert price to integer (schema expects integer for price)
      const pricePerDay = typeof req.body.pricePerDay === 'string' 
        ? Math.round(parseFloat(req.body.pricePerDay)) 
        : Math.round(req.body.pricePerDay || 0);
      
      // Ensure required fields have default values if not provided
      const carData = {
        ...req.body,
        userId,
        transmission: req.body.transmission || "Automatic",
        fuelType: req.body.fuelType || "Gasoline",
        seats: req.body.seats || 5,
        city: req.body.city || "",
        country: req.body.country || "",
        pricePerDay: pricePerDay
      };
      
      const car = await storage.createCar(carData);
      res.status(201).json(car);
    } catch (error) {
      console.error("Error creating car:", error);
      res.status(500).json({ message: "Failed to create car", error: error.message });
    }
  });

  app.put("/api/cars/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const car = await storage.getCarById(id);
    
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }
    
    if (car.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const updatedCar = await storage.updateCar(id, req.body);
    res.json(updatedCar);
  });

  app.delete("/api/cars/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const car = await storage.getCarById(id);
    
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }
    
    if (car.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    await storage.deleteCar(id);
    res.status(204).send();
  });

  // Tour Guides CRUD
  app.get("/api/guides", async (req, res) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      console.log(`Fetching guides for user ID: ${userId}`);
      const guides = await storage.getGuidesByUserId(userId);
      
      // Ensure we're returning an array even if the DB query failed
      if (!guides || !Array.isArray(guides)) {
        console.log("No guides found or invalid data format, returning empty array");
        return res.json([]);
      }
      
      console.log(`Successfully fetched ${guides.length} guides`);
      res.json(guides);
    } catch (error) {
      console.error("Error fetching guides:", error);
      // Return empty array instead of error status to prevent client-side crashes
      res.json([]);
    }
  });

  app.get("/api/guides/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const guide = await storage.getGuideById(id);
    
    if (!guide) {
      return res.status(404).json({ message: "Guide not found" });
    }
    
    if (guide.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    res.json(guide);
  });

  app.post("/api/guides", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      // Check if required fields are present
      if (!req.body.description) {
        return res.status(400).json({ 
          message: "Guide description is required" 
        });
      }
      
      // Convert price to integer (schema expects integer for price)
      const pricePerDay = typeof req.body.pricePerDay === 'string' 
        ? Math.round(parseFloat(req.body.pricePerDay)) 
        : Math.round(req.body.pricePerDay || 0);
      
      // Ensure required fields have default values if not provided
      const guideData = {
        ...req.body,
        userId,
        bio: req.body.bio || "", // Provide default empty string for bio field
        experience: req.body.experience || 1,
        city: req.body.city || "",
        country: req.body.country || "",
        languages: req.body.languages || [],
        specialties: req.body.specialties || [],
        pricePerDay: pricePerDay,
        description: req.body.description || "Expert tour guide" // Fallback description as last resort
      };
      
      const guide = await storage.createGuide(guideData);
      res.status(201).json(guide);
    } catch (error) {
      console.error("Error creating guide:", error);
      res.status(500).json({ message: "Failed to create guide", error: error.message });
    }
  });

  app.put("/api/guides/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const guide = await storage.getGuideById(id);
    
    if (!guide) {
      return res.status(404).json({ message: "Guide not found" });
    }
    
    if (guide.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const updatedGuide = await storage.updateGuide(id, req.body);
    res.json(updatedGuide);
  });

  app.delete("/api/guides/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const guide = await storage.getGuideById(id);
    
    if (!guide) {
      return res.status(404).json({ message: "Guide not found" });
    }
    
    if (guide.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    await storage.deleteGuide(id);
    res.status(204).send();
  });

  // Bookings
  app.get("/api/bookings", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const bookings = await storage.getBookingsByUserId(userId);
    res.json(bookings);
  });
  
  // Clear all bookings and reset service availability
  app.delete("/api/bookings/all", async (req, res) => {
    // This is a dangerous operation, so we require admin permissions
    const userId = req.user?.id;
    const userType = (req.user as any)?.user_type;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    if (userType !== 'admin') {
      return res.status(403).json({ message: "Forbidden - Admin access required" });
    }
    
    try {
      await storage.deleteAllBookings();
      res.json({ message: "All bookings have been deleted and service availability has been reset" });
    } catch (error) {
      console.error("Error deleting all bookings:", error);
      res.status(500).json({ message: "Error deleting bookings", error: error.message });
    }
  });
  
  // Get user's booked services
  app.get("/api/user/booked-services", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const bookedServices = await storage.getUserBookedServices(userId);
      res.json(bookedServices);
    } catch (error) {
      console.error("Error fetching user's booked services:", error);
      res.status(500).json({ message: "Error fetching booked services", error: error.message });
    }
  });
  
  app.get("/api/vendor-bookings", async (req, res) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      console.log(`Fetching vendor bookings for user ID: ${userId}`);
      const bookings = await storage.getBookingsByVendorId(userId);
      
      // Ensure we return an array even if there's an issue
      if (!bookings || !Array.isArray(bookings)) {
        console.log("No bookings found or invalid data format, returning empty array");
        return res.json([]);
      }
      
      console.log(`Successfully fetched ${bookings.length} vendor bookings before filtering`);
      
      // Log unique service types for debugging
      const serviceTypes = [...new Set(bookings.map(b => b.serviceType))];
      console.log(`Service types in bookings: ${serviceTypes.join(', ')}`);
      
      // Apply filters
      const statusFilter = req.query.status as string;
      const serviceTypeFilter = req.query.serviceType as string;
      
      // Get all vendor bookings
      let filteredBookings = bookings;
      
      // Apply filters
      if (statusFilter && statusFilter !== 'all') {
        const beforeCount = filteredBookings.length;
        filteredBookings = filteredBookings.filter(booking => booking.status === statusFilter);
        console.log(`Status filter applied: ${statusFilter}. Bookings reduced from ${beforeCount} to ${filteredBookings.length}`);
      }
      
      if (serviceTypeFilter && serviceTypeFilter !== 'all') {
        const beforeCount = filteredBookings.length;
        
        if (serviceTypeFilter === 'package') {
          // For package filtering, include all variants of package service types
          const packageBookings = filteredBookings.filter(booking => {
            const isPackage = booking.serviceType === 'package' || 
                             booking.serviceType === 'travelPackage' || 
                             booking.serviceType === 'travel_package' ||
                             booking.serviceType === 'travel package';
                             
            // Log each booking's type to help with debugging
            console.log(`Booking #${booking.id} has serviceType "${booking.serviceType}" - Included in package filter: ${isPackage}`);
            
            return isPackage;
          });
          
          console.log(`Found ${packageBookings.length} package bookings with variants: package, travelPackage, travel_package`);
          console.log(`Package types found: ${packageBookings.map(b => b.serviceType).join(', ') || 'none'}`);
          filteredBookings = packageBookings;
        } else {
          filteredBookings = filteredBookings.filter(booking => booking.serviceType === serviceTypeFilter);
          console.log(`Found ${filteredBookings.length} bookings for service type: ${serviceTypeFilter}`);
        }
        
        console.log(`Service type filter applied: ${serviceTypeFilter}. Bookings reduced from ${beforeCount} to ${filteredBookings.length}`);
      }
      
      // Return all filtered bookings without pagination
      console.log(`Returning ${filteredBookings.length} bookings after filtering`);
      res.json(filteredBookings);
    } catch (error) {
      console.error("Error fetching vendor bookings:", error);
      // Return empty array instead of error status to prevent client-side crashes
      res.json([]);
    }
  });
  // Bookings endpoint is defined later in the file

  // Dashboard stats
  app.get("/api/stats", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Use the vendorId from query params if provided, otherwise fall back to the logged-in user's ID
    // This ensures we only show stats for the current vendor
    const vendorIdParam = req.query.vendorId;
    console.log("Raw vendorId from request:", vendorIdParam);
    
    const vendorId = vendorIdParam ? parseInt(vendorIdParam as string) : userId;
    console.log("Parsed vendorId:", vendorId);
    console.log("Current userId:", userId);
    
    // Check if the user is authorized to view this vendor's stats
    // Only allow if the vendorId matches the logged-in user or the user is an admin
    if (vendorId !== userId && req.user?.role !== 'admin') {
      console.log("Authorization failed: vendorId != userId and user is not admin");
      return res.status(403).json({ message: "Forbidden: You can only view your own stats" });
    }

    const timeframe = req.query.timeframe || 'month';
    const confirmedOnly = req.query.confirmedOnly !== 'false'; // Default to true if not specified
    
    const hotels = await storage.getHotelsByUserId(vendorId);
    const restaurants = await storage.getRestaurantsByUserId(vendorId);
    const cars = await storage.getCarsByUserId(vendorId);
    const guides = await storage.getGuidesByUserId(vendorId);
    const travelPackages = await storage.getTravelPackagesByUserId(vendorId);
    
    // Get bookings directly from database based on the filter
    let bookings: any[] = [];
    let filteredBookings: any[] = [];
    let confirmedBookings: any[] = [];
    
    // Calculate start date based on timeframe
    const now = new Date();
    let startDate = new Date();
    
    if (timeframe === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (timeframe === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (timeframe === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    } else {
      // Default to month if invalid timeframe
      startDate.setMonth(now.getMonth() - 1);
    }
    
    try {
      // Get bookings directly from database based on the filter
      if (confirmedOnly) {
        // Get confirmed bookings directly from the database (payment status requirement removed)
        filteredBookings = await storage.getConfirmedBookingsByVendorId(vendorId, startDate);
        console.log(`Found ${filteredBookings.length} confirmed bookings from storage.getConfirmedBookingsByVendorId for vendor ${vendorId}`);
        
        // Also get all bookings for stats (not passing startDate filter)
        bookings = await storage.getBookingsByVendorId(vendorId);
        
        // Get all confirmed bookings regardless of timeframe for determining if any exist - include ALL statuses that indicate confirmation
        confirmedBookings = bookings.filter(b => 
          (b.status === 'confirmed' || b.status === 'completed' || b.status === 'paid' || 
           // Include any booking with confirmed status regardless of payment
           (b.status === 'pending' && b.paymentStatus === 'paid'))
        );
        
        // Debug log all the bookings status to help identify issue
        console.log(`All booking statuses for vendor ${vendorId}:`, bookings.map(b => `${b.id}: ${b.status} (payment: ${b.paymentStatus})`));
        console.log(`Found ${confirmedBookings.length} confirmed bookings after filtering for vendor ${vendorId}`);
      } else {
        // Get all bookings and filter them
        bookings = await storage.getBookingsByVendorId(vendorId);
        
        // Filter bookings for revenue calculation
        filteredBookings = bookings.filter(booking => {
          // Basic timeframe filter
          const isInTimeframe = new Date(booking.createdAt) >= startDate;
          
          // Status filter (exclude cancelled)
          const matchesStatus = booking.status !== 'cancelled';
            
          return isInTimeframe && matchesStatus;
        });
        
        // Get all confirmed bookings regardless of timeframe
        confirmedBookings = bookings.filter(b => 
          (b.status === 'confirmed' || b.status === 'completed' || b.status === 'paid' || 
           // Include any booking with confirmed status regardless of payment
           (b.status === 'pending' && b.paymentStatus === 'paid'))
        );
        
        // Debug log all the bookings status to help identify issue
        console.log(`All booking statuses (all mode) for vendor ${vendorId}:`, bookings.map(b => `${b.id}: ${b.status} (payment: ${b.paymentStatus})`));
        console.log(`Found ${confirmedBookings.length} confirmed bookings after all-mode filtering for vendor ${vendorId}`);
        
        // If no bookings found but there are bookings, log all booking statuses for debugging
        if (confirmedBookings.length === 0 && bookings.length > 0) {
          console.log(`⚠️ WARNING: No confirmed bookings found for vendor ${vendorId} despite having bookings in the database`);
          console.log(`All booking details for vendor ${vendorId}:`, bookings.map(b => JSON.stringify(b)));
        }
      }

      // Log booking counts for debugging
      console.log(`Total bookings: ${bookings.length}`);
      console.log(`Confirmed bookings: ${confirmedBookings.length}`);
      console.log(`Confirmed hotels: ${confirmedBookings.filter(b => b.serviceType === 'hotel').length}`);
      console.log(`Confirmed restaurants: ${confirmedBookings.filter(b => b.serviceType === 'restaurant').length}`);
      console.log(`Confirmed cars: ${confirmedBookings.filter(b => b.serviceType === 'car').length}`);
      console.log(`Confirmed guides: ${confirmedBookings.filter(b => b.serviceType === 'guide').length}`);
      console.log(`Confirmed packages: ${confirmedBookings.filter(b => 
        b.serviceType === 'package' || 
        b.serviceType === 'travelPackage' || 
        b.serviceType === 'travel_package' || 
        b.serviceType === 'travel package'
      ).length}`);

    } catch (error) {
      console.error(`Error fetching bookings for user ${userId}:`, error);
      bookings = [];
      filteredBookings = [];
      confirmedBookings = [];
    }
    
    // Check if there are any confirmed bookings at all
    const hasConfirmedBookings = confirmedBookings.length > 0;
    
    // Set all revenue values to zero if there are no confirmed bookings
    let hotelRevenue = 0;
    let restaurantRevenue = 0;
    let carRevenue = 0;
    let guideRevenue = 0;
    let packageRevenue = 0;
    
    // Calculate revenue regardless of whether we have confirmed bookings
    // For timeframe filtering, first check if there are bookings in the timeframe
    // If not, fall back to using all confirmed bookings for revenue display
    const bookingsForRevenue = filteredBookings.length > 0 ? filteredBookings : confirmedBookings;
    
    console.log(`Using ${bookingsForRevenue.length} bookings for revenue calculation for vendor ${vendorId}`);
    
    // Double-check that all bookings used for revenue are for this vendor only
    const nonVendorBookings = bookingsForRevenue.filter(b => b.vendorId !== vendorId);
    if (nonVendorBookings.length > 0) {
      console.error(`WARNING: Found ${nonVendorBookings.length} bookings that don't belong to vendor ${vendorId}`);
      console.error(`These bookings will be excluded from revenue calculation`);
    }
    
    // Ensure we ONLY use bookings that belong to this vendor
    const vendorOnlyBookings = bookingsForRevenue.filter(b => b.vendorId === vendorId);
    console.log(`After filtering, using ${vendorOnlyBookings.length} bookings that belong to vendor ${vendorId}`);
    
    // Only calculate revenue from confirmed bookings within the bookingsForRevenue
    const confirmedBookingsForRevenue = confirmedOnly ? 
      vendorOnlyBookings : 
      vendorOnlyBookings.filter(b => 
        (b.status === 'confirmed' || b.status === 'completed' || b.status === 'paid' || 
        (b.status === 'pending' && b.paymentStatus === 'paid'))
      );
      
    console.log(`Using ${confirmedBookingsForRevenue.length} confirmed bookings for revenue calculation`);
      
    // Calculate revenue by service type
    const hotelBookings = confirmedBookingsForRevenue.filter(b => b.serviceType === 'hotel');
    const restaurantBookings = confirmedBookingsForRevenue.filter(b => b.serviceType === 'restaurant');
    const carBookings = confirmedBookingsForRevenue.filter(b => b.serviceType === 'car');
    const guideBookings = confirmedBookingsForRevenue.filter(b => b.serviceType === 'guide');
    const packageBookings = confirmedBookingsForRevenue.filter(b => {
      return b.serviceType === 'package' || 
            b.serviceType === 'travelPackage' || 
            b.serviceType === 'travel_package' ||
            b.serviceType === 'travel package';
    });
    
    hotelRevenue = hotelBookings.reduce((sum, booking) => sum + (booking.amount || 0), 0);
    restaurantRevenue = restaurantBookings.reduce((sum, booking) => sum + (booking.amount || 0), 0);
    carRevenue = carBookings.reduce((sum, booking) => sum + (booking.amount || 0), 0);
    guideRevenue = guideBookings.reduce((sum, booking) => sum + (booking.amount || 0), 0);
    packageRevenue = packageBookings.reduce((sum, booking) => sum + (booking.amount || 0), 0);
    
    // Determine if there's actual revenue to display
    const hasRevenue = confirmedBookingsForRevenue.length > 0 && 
                       (hotelRevenue + restaurantRevenue + carRevenue + guideRevenue + packageRevenue) > 0;
    
    // Generate revenue chart data based on the filtered bookings
    const generateRevenueChartData = () => {
      // If no confirmed bookings for revenue, return null to indicate no chart data
      if (confirmedBookingsForRevenue.length === 0) {
        console.log(`No bookings for chart data for vendor ${vendorId}`);
        return null;
      }
      
      console.log(`Generating chart data with ${confirmedBookingsForRevenue.length} bookings for vendor ${vendorId}`);
      console.log(`Hotel revenue: ${hotelRevenue}, Restaurant revenue: ${restaurantRevenue}, Car revenue: ${carRevenue}, Guide revenue: ${guideRevenue}, Package revenue: ${packageRevenue}`);
      
      // For a simple approach, create a single data point with the total revenue per category
      // This ensures the chart values match exactly with the summary values
      const today = new Date();
      const dateStr = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;
      
      // Initialize revenue data with a single date point
      const revenueData = {
        labels: [dateStr],
        datasets: [
          {
            label: 'Hotels',
            data: [hotelRevenue],
            backgroundColor: 'rgba(59, 130, 246, 0.7)', // blue
          },
          {
            label: 'Restaurants',
            data: [restaurantRevenue],
            backgroundColor: 'rgba(34, 197, 94, 0.7)', // green
          },
          {
            label: 'Cars',
            data: [carRevenue],
            backgroundColor: 'rgba(234, 179, 8, 0.7)', // yellow
          },
          {
            label: 'Guides',
            data: [guideRevenue],
            backgroundColor: 'rgba(168, 85, 247, 0.7)', // purple
          },
          {
            label: 'Travel Packages',
            data: [packageRevenue],
            backgroundColor: 'rgba(236, 72, 153, 0.7)', // pink
          }
        ]
      };
      
      return revenueData;
    };

    const stats = {
      counts: {
        hotels: hotels.length,
        restaurants: restaurants.length,
        cars: cars.length,
        guides: guides.length,
        packages: travelPackages.length,
        total: hotels.length + restaurants.length + cars.length + guides.length + travelPackages.length
      },
      revenue: {
        hotels: hasRevenue ? hotelRevenue : 0,
        restaurants: hasRevenue ? restaurantRevenue : 0,
        cars: hasRevenue ? carRevenue : 0,
        guides: hasRevenue ? guideRevenue : 0,
        travelPackages: hasRevenue ? packageRevenue : 0,
        total: hasRevenue ? (hotelRevenue + restaurantRevenue + carRevenue + guideRevenue + packageRevenue) : 0
      },
      bookings: {
        hotels: bookings.filter(b => b.serviceType === 'hotel').length,
        restaurants: bookings.filter(b => b.serviceType === 'restaurant').length,
        cars: bookings.filter(b => b.serviceType === 'car').length,
        guides: bookings.filter(b => b.serviceType === 'guide').length,
        packages: bookings.filter(b => 
          b.serviceType === 'package' || 
          b.serviceType === 'travelPackage' || 
          b.serviceType === 'travel_package' || 
          b.serviceType === 'travel package'
        ).length,
        total: bookings.length
      },
      confirmedBookings: {
        hotels: confirmedBookings.filter(b => b.serviceType === 'hotel').length,
        restaurants: confirmedBookings.filter(b => b.serviceType === 'restaurant').length,
        cars: confirmedBookings.filter(b => b.serviceType === 'car').length,
        guides: confirmedBookings.filter(b => b.serviceType === 'guide').length,
        packages: confirmedBookings.filter(b => 
          b.serviceType === 'package' || 
          b.serviceType === 'travelPackage' || 
          b.serviceType === 'travel_package' || 
          b.serviceType === 'travel package'
        ).length,
        total: confirmedBookings.length
      },
      revenueChart: generateRevenueChartData(),
      hasBookings: bookings.length > 0,
      hasConfirmedBookings: hasConfirmedBookings,
      hasRevenue: hasRevenue,
      vendorId: vendorId  // Add vendorId to the response for debugging
    };
    
    res.json(stats);
  });

  // Image Upload
  app.post("/api/images", upload.single('image'), async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }
    
    const imageUrl = `/uploads/${req.file.filename}`;
    const entityType = req.body.entity_type;
    const entityId = req.body.entity_id;
    
    // Return the image URL
    res.json({
      id: uuidv4(),
      url: imageUrl,
      filename: req.file.filename
    });
  });

  // Reviews API
  app.get("/api/reviews/:serviceType/:serviceId", async (req, res) => {
    // Reviews are public data, no authentication required
    const serviceType = req.params.serviceType;
    const serviceId = parseInt(req.params.serviceId);
    
    try {
      const reviews = await storage.getReviewsByServiceTypeAndId(serviceType, serviceId);
      
      // Enhance reviews with user information
      const reviewsWithUserInfo = await Promise.all(
        reviews.map(async (review) => {
          try {
            const user = await storage.getUser(review.userId);
            if (user) {
              return {
                ...review,
                user: {
                  name: user.name || user.username,
                  username: user.username
                }
              };
            }
          } catch (error) {
            console.error(`Error fetching user for review ${review.id}:`, error);
          }
          return review;
        })
      );
      
      res.json(reviewsWithUserInfo);
    } catch (error) {
      console.error(`Error fetching reviews for ${serviceType} ${serviceId}:`, error);
      res.status(500).json({ message: "Error fetching reviews" });
    }
  });

  // Reviews POST endpoint is handled below at line ~861

  // Featured listings for customer-facing interface
  // Public endpoints for travelers
  app.get("/api/public/hotels", async (req, res) => {
    try {
      const hotels = await storage.getAllHotels();
      const filteredHotels = hotels.filter(hotel => hotel); // Ensure no null/undefined items
      res.json(filteredHotels);
    } catch (error) {
      console.error('Error fetching all hotels:', error);
      res.status(500).json({ message: 'Error fetching hotels' });
    }
  });

  app.get("/api/public/hotels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: 'Invalid hotel ID' });
      }
      
      const hotel = await storage.getHotelById(id);
      if (!hotel) {
        return res.status(404).json({ message: 'Hotel not found' });
      }
      
      // Check for date parameters to verify room availability
      const { startDate, endDate } = req.query;
      
      // If dates are provided, check real-time availability for each room
      if (startDate && endDate && hotel.rooms && Array.isArray(hotel.rooms)) {
        const start = new Date(startDate as string);
        const end = new Date(endDate as string);
        
        // Only perform check if dates are valid
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          // Update room availability based on existing bookings
          const updatedRooms = await Promise.all(hotel.rooms.map(async (room, index) => {
            const isAvailable = await storage.checkRoomAvailability(id, index, start, end);
            return {
              ...room,
              available: isAvailable
            };
          }));
          
          hotel.rooms = updatedRooms;
        }
      }
      
      res.json(hotel);
    } catch (error) {
      console.error(`Error fetching hotel with ID ${req.params.id}:`, error);
      res.status(500).json({ message: 'Error fetching hotel details' });
    }
  });
  
  app.get("/api/hotels/featured", async (req, res) => {
    try {
      const hotels = await storage.getAllHotels();
      
      if (!hotels || hotels.length === 0) {
        return res.json([]);
      }
      
      // Sort by rating and return top 8
      const featured = hotels
        .filter(hotel => hotel) // Ensure no null/undefined items
        .sort((a, b) => {
          const ratingA = typeof a.averageRating === 'number' ? a.averageRating : 0;
          const ratingB = typeof b.averageRating === 'number' ? b.averageRating : 0;
          return ratingB - ratingA;
        })
        .slice(0, 8);
      
      res.json(featured);
    } catch (error) {
      console.error('Error fetching featured hotels:', error);
      res.status(500).json({ message: 'Error fetching featured hotels' });
    }
  });
  
  app.get("/api/public/restaurants", async (req, res) => {
    try {
      const restaurants = await storage.getAllRestaurants();
      const filteredRestaurants = restaurants
        .filter(restaurant => restaurant) // Ensure no null/undefined items
        .map(restaurant => {
          // Transform cuisineType string to an array for the frontend
          return {
            ...restaurant,
            cuisine: restaurant.cuisineType ? restaurant.cuisineType.split(', ').filter(c => c.trim() !== '') : []
          };
        });
      res.json(filteredRestaurants);
    } catch (error) {
      console.error('Error fetching all restaurants:', error);
      res.status(500).json({ message: 'Error fetching restaurants' });
    }
  });
  
  app.get("/api/public/restaurants/:id", async (req, res) => {
    try {
      const restaurantId = parseInt(req.params.id);
      if (isNaN(restaurantId)) {
        return res.status(400).json({ message: 'Invalid restaurant ID' });
      }
      
      const restaurant = await storage.getRestaurantById(restaurantId);
      if (!restaurant) {
        return res.status(404).json({ message: 'Restaurant not found' });
      }
      
      // Transform cuisineType string to an array for the frontend
      const transformedRestaurant = {
        ...restaurant,
        cuisine: restaurant.cuisineType ? restaurant.cuisineType.split(', ').filter(c => c.trim() !== '') : []
      };
      
      res.json(transformedRestaurant);
    } catch (error) {
      console.error(`Error fetching restaurant details for ID ${req.params.id}:`, error);
      res.status(500).json({ message: 'Error fetching restaurant details' });
    }
  });
  
  app.get("/api/restaurants/featured", async (req, res) => {
    try {
      const restaurants = await storage.getAllRestaurants();
      
      if (!restaurants || restaurants.length === 0) {
        return res.json([]);
      }
      
      // Sort by rating and return top 8
      const featured = restaurants
        .filter(restaurant => restaurant) // Ensure no null/undefined items
        .sort((a, b) => {
          const ratingA = typeof a.averageRating === 'number' ? a.averageRating : 0;
          const ratingB = typeof b.averageRating === 'number' ? b.averageRating : 0;
          return ratingB - ratingA;
        })
        .slice(0, 8)
        .map(restaurant => {
          // Transform cuisineType string to an array for the frontend
          return {
            ...restaurant,
            cuisine: restaurant.cuisineType ? restaurant.cuisineType.split(', ').filter(c => c.trim() !== '') : []
          };
        });
      
      res.json(featured);
    } catch (error) {
      console.error('Error fetching featured restaurants:', error);
      res.status(500).json({ message: 'Error fetching featured restaurants' });
    }
  });
  
  app.get("/api/public/cars", async (req, res) => {
    try {
      const cars = await storage.getAllCars();
      const filteredCars = cars.filter(car => car); // Ensure no null/undefined items
      res.json(filteredCars);
    } catch (error) {
      console.error('Error fetching all cars:', error);
      res.status(500).json({ message: 'Error fetching cars' });
    }
  });
  
  app.get("/api/public/cars/:id", async (req, res) => {
    try {
      const carId = parseInt(req.params.id);
      if (isNaN(carId)) {
        return res.status(400).json({ message: 'Invalid car ID' });
      }
      
      const car = await storage.getCarById(carId);
      if (!car) {
        return res.status(404).json({ message: 'Car not found' });
      }
      
      res.json(car);
    } catch (error) {
      console.error(`Error fetching car details for ID ${req.params.id}:`, error);
      res.status(500).json({ message: 'Error fetching car details' });
    }
  });
  
  app.get("/api/cars/featured", async (req, res) => {
    try {
      const cars = await storage.getAllCars();
      
      if (!cars || cars.length === 0) {
        return res.json([]);
      }
      
      // Sort by rating and return top 8
      const featured = cars
        .filter(car => car) // Ensure no null/undefined items
        .sort((a, b) => {
          const ratingA = typeof a.averageRating === 'number' ? a.averageRating : 0;
          const ratingB = typeof b.averageRating === 'number' ? b.averageRating : 0;
          return ratingB - ratingA;
        })
        .slice(0, 8);
      
      res.json(featured);
    } catch (error) {
      console.error('Error fetching featured cars:', error);
      res.status(500).json({ message: 'Error fetching featured cars' });
    }
  });
  
  app.get("/api/public/guides", async (req, res) => {
    try {
      const guides = await storage.getAllGuides();
      const filteredGuides = guides.filter(guide => guide); // Ensure no null/undefined items
      res.json(filteredGuides);
    } catch (error) {
      console.error('Error fetching all guides:', error);
      res.status(500).json({ message: 'Error fetching guides' });
    }
  });
  
  app.get("/api/public/guides/:id", async (req, res) => {
    try {
      const guideId = parseInt(req.params.id);
      if (isNaN(guideId)) {
        return res.status(400).json({ message: 'Invalid guide ID' });
      }
      
      const guide = await storage.getGuideById(guideId);
      if (!guide) {
        return res.status(404).json({ message: 'Guide not found' });
      }
      
      res.json(guide);
    } catch (error) {
      console.error(`Error fetching guide details for ID ${req.params.id}:`, error);
      res.status(500).json({ message: 'Error fetching guide details' });
    }
  });
  
  app.get("/api/guides/featured", async (req, res) => {
    try {
      const guides = await storage.getAllGuides();
      
      if (!guides || guides.length === 0) {
        return res.json([]);
      }
      
      // Sort by rating and return top 8
      const featured = guides
        .filter(guide => guide) // Ensure no null/undefined items
        .sort((a, b) => {
          const ratingA = typeof a.averageRating === 'number' ? a.averageRating : 0;
          const ratingB = typeof b.averageRating === 'number' ? b.averageRating : 0;
          return ratingB - ratingA;
        })
        .slice(0, 8);
      
      res.json(featured);
    } catch (error) {
      console.error('Error fetching featured guides:', error);
      res.status(500).json({ message: 'Error fetching featured guides' });
    }
  });

  // Reviews API
  app.get("/api/public/reviews/:serviceType/:serviceId", async (req, res) => {
    try {
      const serviceType = req.params.serviceType;
      const serviceId = parseInt(req.params.serviceId);
      
      if (isNaN(serviceId)) {
        return res.status(400).json({ message: 'Invalid service ID' });
      }
      
      if (!['hotel', 'restaurant', 'car', 'guide', 'travel_package'].includes(serviceType)) {
        return res.status(400).json({ message: 'Invalid service type' });
      }
      
      const reviews = await storage.getReviewsByServiceTypeAndId(serviceType, serviceId);
      
      // Enhance reviews with user information for public display (limited info)
      const reviewsWithUserInfo = await Promise.all(
        reviews.map(async (review) => {
          try {
            const user = await storage.getUser(review.userId);
            if (user) {
              return {
                ...review,
                user: {
                  // Only expose public user information
                  name: user.name || user.username,
                  username: user.username
                }
              };
            }
          } catch (error) {
            console.error(`Error fetching user for review ${review.id}:`, error);
          }
          return review;
        })
      );
      
      res.json(reviewsWithUserInfo);
    } catch (error) {
      console.error(`Error fetching reviews for ${req.params.serviceType} ID ${req.params.serviceId}:`, error);
      res.status(500).json({ message: 'Error fetching reviews' });
    }
  });
  
  app.post("/api/reviews", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const { serviceType, serviceId, rating, comment } = req.body;
      
      if (!serviceType || !serviceId || !rating) {
        return res.status(400).json({ message: 'Missing required fields' });
      }
      
      if (!['hotel', 'restaurant', 'car', 'guide', 'travel_package'].includes(serviceType)) {
        return res.status(400).json({ message: 'Invalid service type' });
      }
      
      // Check if the service exists
      let serviceExists = false;
      switch (serviceType) {
        case 'hotel':
          serviceExists = !!(await storage.getHotelById(serviceId));
          break;
        case 'restaurant':
          serviceExists = !!(await storage.getRestaurantById(serviceId));
          break;
        case 'car':
          serviceExists = !!(await storage.getCarById(serviceId));
          break;
        case 'guide':
          serviceExists = !!(await storage.getGuideById(serviceId));
          break;
        case 'travel_package':
          serviceExists = !!(await storage.getTravelPackageById(serviceId));
          break;
      }
      
      if (!serviceExists) {
        return res.status(404).json({ message: `${serviceType} not found` });
      }
      
      const newReview = await storage.createReview({
        userId,
        serviceType,
        serviceId,
        rating,
        comment: comment || '',
      });
      
      // Update average rating and review count for the service
      try {
        // Get all reviews for this service to calculate the new average
        const allReviews = await storage.getReviewsByServiceTypeAndId(serviceType, serviceId);
        const reviewCount = allReviews.length;
        
        // Calculate average rating
        const totalRating = allReviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = reviewCount > 0 ? totalRating / reviewCount : 0;
        
        // Update the service with new rating data
        switch (serviceType) {
          case 'hotel':
            await storage.updateHotel(serviceId, { 
              averageRating, 
              reviewCount 
            });
            break;
          case 'restaurant':
            await storage.updateRestaurant(serviceId, { 
              averageRating, 
              reviewCount 
            });
            break;
          case 'car':
            // Use a type assertion since these fields are added at runtime
            await storage.updateCar(serviceId, { 
              averageRating, 
              reviewCount 
            } as Partial<Car>);
            break;
          case 'guide':
            // Use a type assertion since these fields are added at runtime  
            await storage.updateGuide(serviceId, { 
              averageRating, 
              reviewCount 
            } as Partial<Guide>);
            break;
        }
        
        // Create a notification for the service owner
        let serviceOwnerId = 0;
        
        // Get the service owner's ID
        switch (serviceType) {
          case 'hotel': {
            const hotel = await storage.getHotelById(serviceId);
            if (hotel) serviceOwnerId = hotel.userId;
            break;
          }
          case 'restaurant': {
            const restaurant = await storage.getRestaurantById(serviceId);
            if (restaurant) serviceOwnerId = restaurant.userId;
            break;
          }
          case 'car': {
            const car = await storage.getCarById(serviceId);
            if (car) serviceOwnerId = car.userId;
            break;
          }
          case 'guide': {
            const guide = await storage.getGuideById(serviceId);
            if (guide) serviceOwnerId = guide.userId;
            break;
          }
          case 'travel_package': {
            const travelPackage = await storage.getTravelPackageById(serviceId);
            if (travelPackage) serviceOwnerId = travelPackage.userId;
            break;
          }
        }
        
        // Create notification for the service owner if it's not the same user
        if (serviceOwnerId && serviceOwnerId !== userId) {
          await storage.createNotification({
            userId: serviceOwnerId,
            title: "New Review",
            message: `A new ${rating}-star review has been posted for your ${serviceType}`,
            type: "review",
            relatedId: newReview.id,
            isRead: false
          });
        }
      } catch (error) {
        console.error('Error updating service ratings:', error);
        // Don't fail the request if rating update fails
      }
      
      res.status(201).json(newReview);
    } catch (error) {
      console.error('Error creating review:', error);
      res.status(500).json({ message: 'Error creating review' });
    }
  });
  
  // Bookings API
  app.post("/api/bookings", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      // Destructure to get the basic booking info plus our new fields
      const { 
        serviceType, 
        serviceId, 
        startDate, 
        endDate, 
        guestCount, 
        amount, 
        specialRequests,
        room_No,  // New field for physical room number
        menu      // New field for menu items
      } = req.body;
      
      if (!serviceType || !serviceId || !startDate || !endDate) {
        return res.status(400).json({ message: "Missing required booking information" });
      }
      
      // Validate room number format if provided for hotel booking
      if (serviceType === 'hotel' && room_No && typeof room_No !== 'string') {
        return res.status(400).json({ message: "Room number must be a string" });
      }
      
      // Validate menu format if provided for restaurant booking
      if (serviceType === 'restaurant' && menu && typeof menu !== 'object') {
        return res.status(400).json({ message: "Menu must be an object containing ordered items" });
      }
      
      // Check if the service exists and get the vendor ID
      let serviceExists = false;
      let vendorId: number | undefined;
      let roomIndex: number | undefined;
      
      switch(serviceType) {
        case 'hotel':
          const hotel = await storage.getHotelById(serviceId);
          serviceExists = !!hotel;
          if (hotel) {
            vendorId = hotel.userId;
            // Extract room index if it was provided in the request
            if (req.body.roomIndex !== undefined) {
              roomIndex = req.body.roomIndex;
            }
          }
          break;
        case 'restaurant':
          const restaurant = await storage.getRestaurantById(serviceId);
          serviceExists = !!restaurant;
          if (restaurant) vendorId = restaurant.userId;
          break;
        case 'car':
          const car = await storage.getCarById(serviceId);
          serviceExists = !!car;
          if (car) vendorId = car.userId;
          break;
        case 'guide':
          const guide = await storage.getGuideById(serviceId);
          serviceExists = !!guide;
          if (guide) vendorId = guide.userId;
          break;
        case 'travel_package':
          const travelPackage = await storage.getTravelPackageById(serviceId);
          serviceExists = !!travelPackage;
          if (travelPackage) vendorId = travelPackage.userId;
          break;
      }
      
      if (!serviceExists) {
        return res.status(404).json({ message: `${serviceType} not found` });
      }
      
      const newBooking = await storage.createBooking({
        userId,
        vendorId,
        serviceType,
        serviceId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: 'pending',
        guestCount: guestCount || 1,
        amount: amount || 0, // Use provided amount if available
        specialRequests: specialRequests || '',
        hasReview: false,
        roomIndex, // Add room index if it was provided
        room_No: room_No || null, // Add room number if provided
        menu: menu || null // Add menu items if provided
      });
      
      // Create notification for the vendor
      if (vendorId) {
        await storage.createNotification({
          userId: vendorId,
          title: 'New Booking',
          message: `You have a new booking request for your ${serviceType}`,
          type: 'booking',
          relatedId: newBooking.id,
          isRead: false,
        });
      }
      
      res.status(201).json(newBooking);
    } catch (error) {
      console.error('Error creating booking:', error);
      res.status(500).json({ message: 'Error creating booking' });
    }
  });
  
  app.get("/api/bookings", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const bookings = await storage.getBookingsByUserId(userId);
      res.json(bookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      res.status(500).json({ message: 'Error fetching bookings' });
    }
  });
  
  app.get("/api/bookings/:id", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const bookingId = parseInt(req.params.id);
      if (isNaN(bookingId)) {
        return res.status(400).json({ message: 'Invalid booking ID' });
      }
      
      const booking = await storage.getBookingById(bookingId);
      
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      
      // Only the booking user or the vendor can view the booking
      if (booking.userId !== userId && booking.vendorId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      res.json(booking);
    } catch (error) {
      console.error(`Error fetching booking details for ID ${req.params.id}:`, error);
      res.status(500).json({ message: 'Error fetching booking details' });
    }
  });
  
  // Notifications API
  app.get("/api/notifications", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const notifications = await storage.getNotificationsByUserId(userId);
    res.json(notifications);
  });
  
  app.get("/api/notifications/unread-count", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const count = await storage.getUnreadNotificationCount(userId);
    res.json({ count });
  });
  
  app.post("/api/notifications/:id/read", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const notification = await storage.getNotificationById(id);
    
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    
    if (notification.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const updatedNotification = await storage.markNotificationAsRead(id);
    res.json(updatedNotification);
  });
  
  app.post("/api/notifications/read-all", async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    await storage.markAllNotificationsAsRead(userId);
    res.status(200).json({ message: "All notifications marked as read" });
  });

  // Get user profile endpoint
  app.get("/api/me", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.json(req.user);
  });

  // Get user by ID endpoint (for use in bookings, etc.)
  app.get("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        return res.status(400).json({ message: 'Invalid user ID' });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Return limited user information for privacy
      res.json({
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        user_type: user.user_type,
        phone: user.phone,
        city: user.city,
        country: user.country,
        avatar_url: user.avatar_url
      });
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ message: 'Error fetching user details' });
    }
  });

  // Profile update endpoint
  app.put("/api/profile", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const { name, phone, address, bio } = req.body;
    const userId = (req.user as any).id;
    
    // Only update fields that are allowed to be changed
    const updateData: any = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;
    if (bio) updateData.bio = bio;
    
    // For vendor users, allow additional fields
    if ((req.user as any).userType === 'vendor') {
      const { companyName, city, country } = req.body;
      if (companyName) updateData.companyName = companyName;
      if (city) updateData.city = city;
      if (country) updateData.country = country;
    }
    
    storage.updateUser(userId, updateData)
      .then(updatedUser => {
        res.json(updatedUser);
      })
      .catch(err => {
        console.error('Error updating user profile:', err);
        res.status(500).json({ message: "Failed to update profile" });
      });
  });

  // Avatar upload endpoint
  app.post("/api/upload-avatar", upload.single('avatar'), async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ message: "No avatar file uploaded" });
      }

      const userId = (req.user as any).id;
      const avatarUrl = `/uploads/${req.file.filename}`;
      
      // Update the user's avatar URL in the database
      await storage.updateUser(userId, { avatar_url: avatarUrl });
      
      res.json({ avatar_url: avatarUrl });
    } catch (err: unknown) {
      console.error('Error uploading avatar:', err);
      res.status(500).json({ message: "Failed to upload avatar" });
    }
  });

  // Change password endpoint
  app.put("/api/change-password", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const { currentPassword, newPassword } = req.body;
    const userId = (req.user as any).id;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }
    
    // Verify current password
    comparePasswords(currentPassword, (req.user as any).password)
      .then(isValid => {
        if (!isValid) {
          return res.status(401).json({ message: "Current password is incorrect" });
        }
        
        // Hash the new password
        return hashPassword(newPassword).then(hashedPassword => {
          return storage.updateUserPassword(userId, hashedPassword);
        });
      })
      .then(() => {
        res.json({ message: "Password updated successfully" });
      })
      .catch(err => {
        console.error('Error changing password:', err);
        res.status(500).json({ message: "Failed to change password" });
      });
  });

  // Password reset endpoints
  // Validation schemas
  const requestResetSchema = z.object({
    username: z.string().min(3)
  });

  const verifyOtpSchema = z.object({
    username: z.string().min(3),
    otp: z.string().length(6)
  });

  const resetPasswordSchema = z.object({
    username: z.string().min(3),
    token: z.string(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6)
  }).refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"]
  });

  // Step 1: Request password reset - send OTP
  app.post("/api/forgot-password", async (req, res) => {
    try {
      console.log("\n\n🔑 PASSWORD RESET REQUEST RECEIVED 🔑");
      console.log("Username:", req.body.username);
      
      // Validate request
      const validationResult = requestResetSchema.safeParse(req.body);
      if (!validationResult.success) {
        console.log("❌ Validation failed:", validationResult.error.errors);
        return res.status(400).json({ 
          message: "Invalid request",
          errors: validationResult.error.errors
        });
      }

      const { username } = validationResult.data;
      console.log("Looking up user:", username);
      
      // Find user by username
      const user = await storage.getUserByUsername(username);
      if (!user) {
        console.log("❌ User not found:", username);
        // For security reasons, we don't reveal if the username exists
        return res.status(200).json({ 
          message: "If an account with that username exists, we've sent a verification code to its registered phone number."
        });
      }

      console.log("✅ User found:", username);
      console.log("User ID:", user.id);
      
      // Check if user has a phone number
      if (!user.phone) {
        console.log("❌ No phone number found for user");
        return res.status(400).json({ 
          message: "No phone number registered with this account"
        });
      }

      console.log("✅ Phone number found:", user.phone);
      
      // Generate OTP
      const { otp, expiresAt } = await storage.createOtp(user.id, "password_reset");
      console.log("✅ OTP generated:", otp);
      console.log("Expires at:", expiresAt);
      
      // Send OTP via SMS
      console.log("Sending OTP via SMS...");
      const smsSent = await sendOtpSms(user.phone, otp);
      console.log("SMS sending result:", smsSent ? "✅ Success" : "❌ Failed");
      
      // Log the activity
      await storage.createUserActivity({
        userId: user.id,
        activityType: 'password_reset_request',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        details: { 
          success: smsSent,
          method: 'sms',
          expiresAt
        }
      });
      console.log("✅ User activity logged");
      
      // Display OTP once more in console for easy reference
      console.log("\n");
      console.log("🔑".repeat(20));
      console.log(`PASSWORD RESET CODE: ${otp} (for user: ${username}, phone: ${user.phone})`);
      console.log("🔑".repeat(20));
      console.log("\n");
      
      // In production, always return success even if SMS fails (for security)
      res.status(200).json({
        message: "If an account with that username exists, we've sent a verification code to its registered phone number.",
        phone: user.phone.replace(/(?<=\+\d{2})\d(?=\d{2}$)/g, '*')  // Mask phone number for security
      });
    } catch (error) {
      console.error("🔥 Error requesting password reset:", error);
      res.status(500).json({ message: "An error occurred while processing your request" });
    }
  });

  // Step 2: Verify OTP
  app.post("/api/verify-otp", async (req, res) => {
    try {
      console.log("\n\n🔐 OTP VERIFICATION ATTEMPT 🔐");
      console.log("Request:", req.body);
      
      // Validate request
      const validationResult = verifyOtpSchema.safeParse(req.body);
      if (!validationResult.success) {
        console.log("❌ Validation failed:", validationResult.error.errors);
        return res.status(400).json({ 
          message: "Invalid request format",
          errors: validationResult.error.errors
        });
      }

      const { username, otp } = validationResult.data;
      console.log("Username:", username);
      console.log("OTP provided:", otp);
      
      // Find user by username
      const user = await storage.getUserByUsername(username);
      if (!user) {
        console.log("❌ User not found:", username);
        return res.status(400).json({ message: "Invalid username or OTP" });
      }

      console.log("✅ User found:", username);
      console.log("User ID:", user.id);
      console.log("User phone:", user.phone || "No phone number");
      
      // Check if the OTP was actually created for this user
      console.log("Checking if OTP exists for user in database...");
      const otpExists = await storage.checkOtpExists(user.id, "password_reset");
      if (!otpExists) {
        console.log("❌ No OTP found in database for user:", username);
        return res.status(400).json({ 
          message: "No verification in progress for this account. Please request a new code.",
          code: "NO_OTP_FOUND"
        });
      }
      
      // Verify OTP
      console.log("Verifying OTP...");
      const isValid = await storage.verifyOtp(user.id, otp, "password_reset");
      console.log("OTP verification result:", isValid ? "✅ Valid" : "❌ Invalid");
      
      // For debugging purposes in development, show the actual OTP stored in the database
      if (process.env.NODE_ENV !== "production") {
        try {
          const storedOtp = await storage.getStoredOtp(user.id, "password_reset");
          if (storedOtp) {
            console.log("\n\n");
            console.log("🔍".repeat(30));
            console.log("OTP VERIFICATION DEBUG INFO:");
            console.log("User:", username);
            console.log("Input OTP:", otp);
            console.log("Stored OTP:", storedOtp.otp);
            console.log("OTP Match:", storedOtp.otp === otp ? "✅ YES" : "❌ NO");
            console.log("Expires at:", storedOtp.expiresAt);
            console.log("Current time:", new Date());
            console.log("Is expired:", new Date() > storedOtp.expiresAt ? "❌ Yes (Expired)" : "✅ No (Valid)");
            console.log("Verification result:", isValid ? "✅ Valid" : "❌ Invalid");
            console.log("🔍".repeat(30));
            console.log("\n\n");
          } else {
            console.log("❌ No OTP record found in database");
          }
        } catch (err) {
          console.log("❌ Couldn't retrieve stored OTP for debugging:", err);
        }
      }
      
      // Log the verification attempt
      await storage.createUserActivity({
        userId: user.id,
        activityType: 'otp_verification',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        details: { success: isValid }
      });
      console.log("✅ User activity logged");
      
      if (!isValid) {
        // Display detailed error for debugging
        console.log("❌ OTP verification failed for user:", username);
        console.log("❌ Returning INVALID_OTP error to client");
        
        return res.status(400).json({ 
          message: "The verification code you entered is incorrect or has expired. Please check and try again.",
          code: "INVALID_OTP"
        });
      }
      
      console.log("✅ Verification successful for user:", username);
      
      // Generate a new temporary token to be used for the reset step
      const tempToken = Math.random().toString(36).substring(2, 15);
      
      // Save the token in session
      if (!req.session.resetTokens) {
        req.session.resetTokens = {};
      }
      req.session.resetTokens[username] = {
        token: tempToken,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes expiry
      };
      
      console.log("Generated temp token for reset step");
      
      res.status(200).json({ 
        message: "OTP verified successfully",
        verified: true,
        tempToken
      });
    } catch (error) {
      console.error("🔥 Error verifying OTP:", error);
      res.status(500).json({ message: "An error occurred while verifying the OTP" });
    }
  });

  // Step 3: Reset password
  app.post("/api/reset-password", async (req, res) => {
    try {
      console.log("\n\n🔒 PASSWORD RESET ATTEMPT 🔒");
      console.log("Request:", req.body.username);
      
      // Validate request
      const validationResult = resetPasswordSchema.safeParse(req.body);
      if (!validationResult.success) {
        console.log("❌ Validation failed:", validationResult.error.errors);
        return res.status(400).json({ 
          message: "Invalid request",
          errors: validationResult.error.errors
        });
      }

      const { username, token, password } = validationResult.data;
      console.log("Username:", username);
      
      // Find user by username
      const user = await storage.getUserByUsername(username);
      if (!user) {
        console.log("❌ User not found:", username);
        return res.status(400).json({ message: "Invalid username" });
      }

      console.log("✅ User found:", username);
      
      // Verify the reset token from session
      console.log("Verifying reset token...");
      if (!req.session.resetTokens || 
          !req.session.resetTokens[username] || 
          req.session.resetTokens[username].token !== token ||
          new Date() > req.session.resetTokens[username].expiresAt) {
        console.log("❌ Invalid or expired reset token");
        return res.status(400).json({ message: "Invalid or expired reset token. Please restart the reset process." });
      }
      
      console.log("✅ Reset token verified");
      
      // Clean up the token to prevent reuse
      delete req.session.resetTokens[username];
      
      // Hash new password
      const hashedPassword = await hashPassword(password);
      console.log("✅ Password hashed");
      
      // Update password
      await storage.updateUserPassword(user.id, hashedPassword);
      console.log("✅ Password updated");
      
      // Invalidate any existing OTP for this user
      await storage.invalidateOtp(user.id, "password_reset");
      console.log("✅ OTP invalidated");
      
      // Log the password reset
      await storage.createUserActivity({
        userId: user.id,
        activityType: 'password_reset',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        details: { success: true }
      });
      console.log("✅ User activity logged");
      
      res.status(200).json({ message: "Password reset successfully" });
    } catch (error) {
      console.error("🔥 Error resetting password:", error);
      res.status(500).json({ message: "An error occurred while resetting the password" });
    }
  });

  // API endpoint to verify mobile number during registration using Twilio
  app.post("/api/verify-mobile", async (req, res) => {
    try {
      const { countryCode, mobileNumber } = req.body;
      
      if (!countryCode || !mobileNumber) {
        return res.status(400).json({ message: "Country code and mobile number are required" });
      }
      
      // Format the phone number
      const formattedPhone = formatPhoneNumber(countryCode, mobileNumber);
      
      // Generate a 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Display very prominent message about the OTP in console
      console.log('\n\n');
      console.log('🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨');
      console.log('📱 MOBILE VERIFICATION REQUEST');
      console.log(`Phone: ${formattedPhone}`);
      console.log(`OTP CODE: ${otp} - USE THIS CODE FOR VERIFICATION`);
      console.log(`Expiry: ${new Date(Date.now() + 5 * 60 * 1000).toLocaleTimeString()}`);
      console.log('🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨');
      console.log('\n\n');
      
      // Send the OTP via Twilio
      const smsSent = await sendOtpSms(formattedPhone, otp);
      
      if (!smsSent) {
        console.error(`❌ Failed to send OTP to ${formattedPhone}`);
        return res.status(500).json({ message: "Failed to send verification code" });
      }
      
      // Store the OTP in the session for later verification
      if (!req.session.mobileVerification) {
        req.session.mobileVerification = {};
      }
      
      req.session.mobileVerification[formattedPhone] = {
        otp,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes expiry
      };
      
      console.log(`✅ OTP stored in session for ${formattedPhone}`);
      
      // Log the OTP code one more time with clear formatting to ensure visibility
      console.log('\n');
      console.log(`VERIFICATION CODE FOR ${formattedPhone}: ${otp}`);
      console.log('\n');
      
      res.status(200).json({ 
        message: "Verification code sent",
        phone: formattedPhone.replace(/(?<=\+\d{2})\d(?=\d{2}$)/g, '*') // Mask phone number
      });
    } catch (error) {
      console.error("Error sending mobile verification:", error);
      res.status(500).json({ message: "An error occurred while sending verification code" });
    }
  });

  // API endpoint to send email OTP for registration verification
  app.post("/api/send-email-otp", async (req, res) => {
    try {
      const { email, username } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      // Check if email is already registered
      const existingUserWithEmail = await storage.getUserByEmail(email);
      if (existingUserWithEmail) {
        return res.status(400).json({ message: "Email is already registered" });
      }
      
      // Generate a 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Send the OTP via Email using the email service
      const emailSent = await sendOtpEmail(email, otp, username);
      
      if (!emailSent) {
        console.error(`Failed to send verification code to ${email}`);
        return res.status(500).json({ message: "Failed to send verification code" });
      }
      
      // Store the OTP in the session for later verification
      if (!req.session.emailVerification) {
        req.session.emailVerification = {};
      }
      
      req.session.emailVerification[email] = {
        otp,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes expiry
      };
      
      console.log(`Email verification initiated for: ${email}`);
      
      // Mask email for response
      const maskedEmail = email.replace(/(.{2})(.*)(?=@)/,
        function(gp1, gp2, gp3) { return gp2 + "***"; });
      
      res.status(200).json({ 
        message: "Verification code sent",
        email: maskedEmail
      });
    } catch (error) {
      console.error("Error sending email verification:", error);
      res.status(500).json({ message: "An error occurred while sending verification code" });
    }
  });

  // API endpoint to verify email OTP
  app.post("/api/verify-email-otp", async (req, res) => {
    try {
      const { email, otp } = req.body;
      
      if (!email || !otp) {
        return res.status(400).json({ message: "Email and OTP are required" });
      }
      
      // Check if we have an OTP for this email
      if (!req.session.emailVerification || !req.session.emailVerification[email]) {
        return res.status(400).json({ 
          message: "No verification in progress for this email. Please request a new code.",
          code: "NO_OTP_FOUND"
        });
      }
      
      const storedOtp = req.session.emailVerification[email];
      
      // Check if OTP is expired
      if (new Date() > new Date(storedOtp.expiresAt)) {
        return res.status(400).json({ 
          message: "Verification code has expired. Please request a new one.",
          code: "OTP_EXPIRED"
        });
      }
      
      // Check if OTP matches
      if (storedOtp.otp !== otp) {
        return res.status(400).json({ 
          message: "Invalid verification code. Please try again.",
          code: "INVALID_OTP"
        });
      }
      
      // Mark email as verified in session
      if (!req.session.verifiedEmails) {
        req.session.verifiedEmails = [];
      }
      
      // Add email to verified emails list if not already verified
      if (!req.session.verifiedEmails.includes(email)) {
        req.session.verifiedEmails.push(email);
      }
      
      // Clear the OTP from session
      delete req.session.emailVerification[email];
      
      console.log(`Email verified successfully: ${email}`);
      
      res.status(200).json({ 
        message: "Email verified successfully",
        verified: true
      });
    } catch (error) {
      console.error("Error verifying email OTP:", error);
      res.status(500).json({ message: "An error occurred while verifying the code" });
    }
  });

  // Serve uploaded images
  app.use('/uploads', express.static(uploadsDir));

  // Register endpoint
  app.post('/api/register', async (req, res) => {
    try {
      console.log('\n🔐 REGISTRATION REQUEST');
      console.log('Request body:', req.body);

      // Validate required fields
      const requiredFields = ['username', 'email', 'password', 'userType', 'name'];
      const missingFields = requiredFields.filter((field) => !req.body[field]);
      
      if (missingFields.length > 0) {
        return res.status(400).json({ message: `Missing required fields: ${missingFields.join(', ')}` });
      }
      
      // Get user data from request
      const { username, email, password, userType, name, companyName = null } = req.body;
      
      // Check if the email is verified (required for registration)
      if (!req.session.verifiedEmails || !req.session.verifiedEmails.includes(email)) {
        console.log(`❌ Email ${email} not verified for registration`);
        return res.status(403).json({ message: "Email verification required before registration", code: "EMAIL_NOT_VERIFIED" });
      }
      
      console.log(`✅ Email ${email} verified in session`);

      // Check if username already exists
      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: 'Username already exists' });
      }

      // Check if email already exists
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }

      // Additional validation for vendor users
      if (userType === 'vendor' && !companyName) {
        return res.status(400).json({ message: 'Company name is required for vendor accounts' });
      }

      // Create user
      const user = await storage.createUser({
        username,
        email,
        password, // Will be hashed in the storage layer
        userType,
        name,
        companyName,
      });

      // Log user creation
      await storage.createUserActivity({
        userId: user.id,
        activityType: 'user_created',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        details: { userType }
      });
      
      // Remove the verified email from session once used
      if (req.session.verifiedEmails) {
        req.session.verifiedEmails = req.session.verifiedEmails.filter(e => e !== email);
      }

      // Login the user immediately after registration
      req.login(user, (err) => {
        if (err) {
          console.error("Login after registration failed:", err);
          return res.status(200).json({ ...user, message: 'User registered successfully, but auto-login failed' });
        }

        console.log(`✅ User registered and logged in: ${username} (${userType})`);
        return res.status(200).json(user);
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'An error occurred during registration' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
