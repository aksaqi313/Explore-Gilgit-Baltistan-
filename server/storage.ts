import { 
  User, InsertUser, 
  Hotel, InsertHotel, 
  Restaurant, InsertRestaurant, 
  Car, InsertCar, 
  Guide, InsertGuide, 
  Booking, InsertBooking,
  Review, InsertReview,
  Notification, InsertNotification,
  Event, InsertEvent,
  Update, InsertUpdate,
  UserActivityLog, InsertUserActivityLog,
  TravelPackage, InsertTravelPackage,
  users,
  hotels,
  restaurants,
  cars,
  guides,
  bookings,
  reviews,
  notifications,
  events,
  updates,
  userActivityLogs,
  travelPackages,
  otpVerifications
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";
import connectPg from "connect-pg-simple";
import { eq, and, count, desc, not, lte, gte, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import dotenv from 'dotenv';

dotenv.config();

const MemoryStore = createMemoryStore(session);
const PostgresSessionStore = connectPg(session);

// modify the interface with any CRUD methods
// you might need
export interface IStorage {
  // Session
  sessionStore: session.Store;
  
  // User management methods required by admin routes
  deleteUser(userId: number): Promise<void>;
  resetUserPassword(userId: number, newPassword: string): Promise<void>;
  
  // Room availability methods
  checkRoomAvailability(hotelId: number, roomIndex: number, startDate: Date, endDate: Date): Promise<boolean>;
  
  // Payment methods
  updateBookingPaymentStatus(bookingId: number, status: string): Promise<Booking>;
  
  // Booking status methods
  updateBookingStatus(bookingId: number, status: string): Promise<Booking>;
  updateBookingStatusAdmin(bookingId: number, status: string, adminId: number): Promise<Booking>;
  
  // Service availability methods
  updateRoomAvailability(hotelId: number, roomIndex: number, available: boolean): Promise<Hotel>;
  updateCarAvailability(carId: number, isAvailable: boolean): Promise<Car>;
  updateGuideAvailability(guideId: number, isAvailable: boolean): Promise<Guide>;
  
  // Booking completion and service availability management
  getCompletedBookings(): Promise<Booking[]>;
  getActiveBookingsForService(serviceType: string, serviceId: number): Promise<Booking[]>;
  checkServiceAvailabilityForDates(serviceType: string, serviceId: number, startDate: Date, endDate: Date): Promise<boolean>;

  // OTP verification methods
  createOtp(userId: number, purpose: string): Promise<{ otp: string; expiresAt: Date }>;
  verifyOtp(userId: number, otp: string, purpose: string): Promise<boolean>;
  invalidateOtp(userId: number, purpose: string): Promise<void>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  checkOtpExists(userId: number, purpose: string): Promise<boolean>;
  getStoredOtp(userId: number, purpose: string): Promise<{ otp: string; expiresAt: Date } | null>;
  
  // User activity logging
  createUserActivity(log: any): Promise<any>;

  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, userData: Partial<User>): Promise<User>;
  updateUserPassword(id: number, hashedPassword: string): Promise<void>;

  // Hotels
  getHotelById(id: number): Promise<Hotel | undefined>;
  getHotelsByUserId(userId: number): Promise<Hotel[]>;
  getAllHotels(): Promise<Hotel[]>;
  createHotel(hotel: InsertHotel): Promise<Hotel>;
  updateHotel(id: number, hotel: Partial<Hotel>): Promise<Hotel>;
  deleteHotel(id: number): Promise<void>;

  // Restaurants
  getRestaurantById(id: number): Promise<Restaurant | undefined>;
  getRestaurantsByUserId(userId: number): Promise<Restaurant[]>;
  getAllRestaurants(): Promise<Restaurant[]>;
  createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant>;
  updateRestaurant(id: number, restaurant: Partial<Restaurant>): Promise<Restaurant>;
  deleteRestaurant(id: number): Promise<void>;

  // Cars
  getCarById(id: number): Promise<Car | undefined>;
  getCarsByUserId(userId: number): Promise<Car[]>;
  getAllCars(): Promise<Car[]>;
  createCar(car: InsertCar): Promise<Car>;
  updateCar(id: number, car: Partial<Car>): Promise<Car>;
  deleteCar(id: number): Promise<void>;

  // Tour Guides
  getGuideById(id: number): Promise<Guide | undefined>;
  getGuidesByUserId(userId: number): Promise<Guide[]>;
  getAllGuides(): Promise<Guide[]>;
  createGuide(guide: InsertGuide): Promise<Guide>;
  updateGuide(id: number, guide: Partial<Guide>): Promise<Guide>;
  deleteGuide(id: number): Promise<void>;

  // Bookings
  getBookingById(id: number): Promise<Booking | undefined>;
  getBookingsByUserId(userId: number): Promise<Booking[]>;
  getConfirmedBookingsByUserId(userId: number, startDate?: Date): Promise<Booking[]>;
  getBookingsByVendorId(vendorId: number): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: number, booking: Partial<Booking>): Promise<Booking>;
  deleteBooking(id: number): Promise<void>;
  deleteAllBookings(): Promise<void>;
  getUserBookedServices(userId: number): Promise<{
    hotels: any[],
    cars: any[],
    guides: any[],
    restaurants: any[],
    packages: any[]
  }>;

  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByServiceTypeAndId(serviceType: string, serviceId: number): Promise<Review[]>;
  getReviewsByUserId(userId: number): Promise<Review[]>;

  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByUserId(userId: number): Promise<Notification[]>;
  getNotificationById(id: number): Promise<Notification | undefined>;
  markNotificationAsRead(id: number): Promise<Notification>;
  markAllNotificationsAsRead(userId: number): Promise<void>;
  getUnreadNotificationCount(userId: number): Promise<number>;

  // Dashboard Stats (Admin)
  getDashboardStats(): Promise<any>;

  // Travel Packages
  createTravelPackage(travelPackage: InsertTravelPackage): Promise<TravelPackage>;
  getTravelPackageById(id: number): Promise<TravelPackage | undefined>;
  getTravelPackagesByUserId(userId: number): Promise<TravelPackage[]>;
  getAllTravelPackages(): Promise<TravelPackage[]>;
  updateTravelPackage(id: number, travelPackage: Partial<TravelPackage>): Promise<TravelPackage>;
  deleteTravelPackage(id: number): Promise<void>;
  
  // Events (within travel packages)
  createEvent(event: InsertEvent): Promise<Event>;
  getEventById(id: number): Promise<Event | undefined>;
  updateEvent(id: number, event: Partial<Event>): Promise<Event>;
  deleteEvent(id: number): Promise<void>;
  getEventsByPackageId(packageId: number): Promise<Event[]>;

  // Blog
  getAllBlogPosts(): Promise<BlogPost[]>;
  getBlogPostById(id: number): Promise<BlogPost | undefined>;
  createBlogPost(blogPost: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: number, blogPost: Partial<BlogPost>): Promise<BlogPost>;
  deleteBlogPost(id: number): Promise<void>;

  // Booking retrieval methods
  getBookingsByUserId(userId: number): Promise<Booking[]>;
  getConfirmedBookingsByUserId(userId: number, startDate?: Date): Promise<Booking[]>;
  getBookingsByVendorId(vendorId: number): Promise<Booking[]>;
  getConfirmedBookingsByVendorId(vendorId: number, startDate?: Date): Promise<Booking[]>;
}

// In-memory storage implementation
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private hotels: Map<number, Hotel>;
  private restaurants: Map<number, Restaurant>;
  private cars: Map<number, Car>;
  private guides: Map<number, Guide>;
  private travelPackages: Map<number, TravelPackage>;
  private bookings: Map<number, Booking>;
  private reviews: Map<number, Review>;
  private notifications: Map<number, Notification>;
  private events: Map<number, Event>;
  private updates: Map<number, Update>;
  private userActivityLogs: Map<number, UserActivityLog>;
  sessionStore: session.Store;
  
  // Room availability check implementation
  async checkRoomAvailability(hotelId: number, roomIndex: number, startDate: Date, endDate: Date): Promise<boolean> {
    const hotel = this.hotels.get(hotelId);
    if (!hotel || !hotel.rooms || !Array.isArray(hotel.rooms)) {
      return false;
    }
    
    const room = hotel.rooms[roomIndex];
    if (!room) {
      return false;
    }
    
    // Check if room is generally available
    if (room.available === false) {
      return false;
    }
    
    // Check for booking conflicts in the requested date range
    // Only consider bookings with 'confirmed' status or with 'paid' payment status
    // This ensures that rooms in a 'processing_payment' state are still available for others
    // if the original user abandons the checkout process
    const conflictingBookings = Array.from(this.bookings.values()).filter(booking => {
      return booking.serviceType === 'hotel' && 
             booking.serviceId === hotelId && 
             booking.roomId === String(room.id) &&
             // Only consider bookings with 'confirmed' status or 'paid' payment status
             (booking.status === 'confirmed' || booking.paymentStatus === 'paid') &&
             // Check for date overlap
             ((new Date(booking.startDate) <= endDate && new Date(booking.endDate) >= startDate));
    });
    
    return conflictingBookings.length === 0;
  }
  
  // Update room availability status
  async updateRoomAvailability(hotelId: number, roomIndex: number, isAvailable: boolean): Promise<Hotel> {
    const hotel = this.hotels.get(hotelId);
    if (!hotel || !hotel.rooms || !Array.isArray(hotel.rooms)) {
      throw new Error('Hotel or room not found');
    }
    
    const room = hotel.rooms[roomIndex];
    if (!room) {
      throw new Error('Room not found');
    }
    
    // Update room availability
    room.available = isAvailable;
    
    // Update the hotel with the modified room
    this.hotels.set(hotelId, hotel);
    
    return hotel;
  }
  
  // Car availability update
  async updateCarAvailability(carId: number, isAvailable: boolean): Promise<Car> {
    const car = this.cars.get(carId);
    if (!car) {
      throw new Error('Car not found');
    }
    
    car.isAvailable = isAvailable;
    this.cars.set(carId, car);
    
    return car;
  }
  
  // Guide availability update
  async updateGuideAvailability(guideId: number, isAvailable: boolean): Promise<Guide> {
    const guide = this.guides.get(guideId);
    if (!guide) {
      throw new Error('Guide not found');
    }
    
    guide.isAvailable = isAvailable;
    this.guides.set(guideId, guide);
    
    return guide;
  }
  
  // Get bookings that have ended but are still marked as confirmed
  async getCompletedBookings(): Promise<Booking[]> {
    const now = new Date();
    
    return Array.from(this.bookings.values()).filter(booking => 
      booking.status === 'confirmed' && 
      booking.paymentStatus === 'paid' && 
      new Date(booking.endDate) < now
    );
  }
  
  // Get active bookings for a specific service
  async getActiveBookingsForService(serviceType: string, serviceId: number): Promise<Booking[]> {
    const now = new Date();
    
    return Array.from(this.bookings.values()).filter(booking => 
      booking.serviceType === serviceType && 
      booking.serviceId === serviceId &&
      booking.status === 'confirmed' &&
      booking.paymentStatus === 'paid' &&
      new Date(booking.startDate) <= now &&
      new Date(booking.endDate) >= now
    );
  }
  
  // Check if a service is available for a specific date range
  async checkServiceAvailabilityForDates(serviceType: string, serviceId: number, startDate: Date, endDate: Date): Promise<boolean> {
    // For hotel rooms, we have a separate checkRoomAvailability method
    if (serviceType === 'hotel') {
      return false; // Use checkRoomAvailability instead for hotels
    }
    
    // Check if the service exists and is generally available
    let isServiceAvailable = false;
    
    if (serviceType === 'car') {
      const car = this.cars.get(serviceId);
      isServiceAvailable = car ? car.isAvailable : false;
    } else if (serviceType === 'guide') {
      const guide = this.guides.get(serviceId);
      isServiceAvailable = guide ? guide.isAvailable : false;
    } else {
      return false; // Unsupported service type
    }
    
    // If the service is generally unavailable, no need to check for bookings
    if (!isServiceAvailable) {
      return false;
    }
    
    // Check for any overlapping bookings for this service
    const overlappingBookings = Array.from(this.bookings.values()).filter(booking => 
      booking.serviceType === serviceType && 
      booking.serviceId === serviceId && 
      booking.status === 'confirmed' &&
      booking.paymentStatus === 'paid' &&
      // Check for date overlap
      (new Date(booking.startDate) <= endDate && new Date(booking.endDate) >= startDate)
    );
    
    // If there are overlapping bookings, the service is not available
    return overlappingBookings.length === 0;
  }
  
  private userIdCounter: number;
  private hotelIdCounter: number;
  private restaurantIdCounter: number;
  private carIdCounter: number;
  private guideIdCounter: number;
  private travelPackageIdCounter: number;
  private bookingIdCounter: number;
  private reviewIdCounter: number;
  private notificationIdCounter: number;
  private eventIdCounter: number;
  private updateIdCounter: number;
  private userActivityLogIdCounter: number;

  constructor() {
    this.users = new Map();
    this.hotels = new Map();
    this.restaurants = new Map();
    this.cars = new Map();
    this.guides = new Map();
    this.travelPackages = new Map();
    this.bookings = new Map();
    this.reviews = new Map();
    this.notifications = new Map();
    this.events = new Map();
    this.updates = new Map();
    this.userActivityLogs = new Map();
    
    this.userIdCounter = 1;
    this.hotelIdCounter = 1;
    this.restaurantIdCounter = 1;
    this.carIdCounter = 1;
    this.guideIdCounter = 1;
    this.travelPackageIdCounter = 1;
    this.bookingIdCounter = 1;
    this.reviewIdCounter = 1;
    this.notificationIdCounter = 1;
    this.eventIdCounter = 1;
    this.updateIdCounter = 1;
    this.userActivityLogIdCounter = 1;

    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    
    // Create a new user with proper field names
    const now = new Date();
    const user: User = { 
      ...insertUser, 
      id,
      user_type: insertUser.user_type || 'vendor',
      company_name: insertUser.company_name || null,
      phone: insertUser.phone || null,
      address: insertUser.address || null,
      city: insertUser.city || null,
      country: insertUser.country || null,
      created_at: now,
      is_approved: true,
      is_active: true,
      avatar_url: null,
      login_count: 0,
      last_login: null,
      status: 'offline'
    };
    this.users.set(id, user);
    return user;
  }
  
  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    const user = this.users.get(id);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = { ...user, ...userData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  async updateUserPassword(id: number, hashedPassword: string): Promise<void> {
    const user = this.users.get(id);
    if (!user) {
      throw new Error('User not found');
    }
    
    user.password = hashedPassword;
    this.users.set(id, user);
  }

  async activateUser(userId: number, adminId: number): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = {
      ...user,
      is_active: true
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async suspendUser(userId: number, adminId: number): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = {
      ...user,
      is_active: false,
      status: 'offline'
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async approveUser(userId: number, adminId: number): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = {
      ...user,
      is_approved: true
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async rejectUser(userId: number, adminId: number): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = {
      ...user,
      is_approved: false
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async deleteUser(userId: number): Promise<void> {
    if (!this.users.has(userId)) {
      throw new Error('User not found');
    }
    
    this.users.delete(userId);
  }
  
  async resetUserPassword(userId: number, newPassword: string): Promise<void> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = {
      ...user,
      password: newPassword
    };
    
    this.users.set(userId, updatedUser);
  }

  // Hotel methods
  async getHotelById(id: number): Promise<Hotel | undefined> {
    return this.hotels.get(id);
  }

  async getHotelsByUserId(userId: number): Promise<Hotel[]> {
    return Array.from(this.hotels.values()).filter(
      (hotel) => hotel.userId === userId
    );
  }

  async createHotel(hotel: InsertHotel): Promise<Hotel> {
    const id = this.hotelIdCounter++;
    const now = new Date();
    const newHotel: Hotel = { 
      ...hotel, 
      id, 
      createdAt: now,
      amenities: hotel.amenities || [],
      images: hotel.images || [],
      contactPhone: hotel.contactPhone || null,
      contactEmail: hotel.contactEmail || null,
      rooms: hotel.rooms || [],
      averageRating: null,
      reviewCount: null,
      pricePerNight: hotel.pricePerNight || 0
    };
    this.hotels.set(id, newHotel);
    return newHotel;
  }

  async updateHotel(id: number, hotelData: Partial<InsertHotel>): Promise<Hotel> {
    const hotel = this.hotels.get(id);
    if (!hotel) {
      throw new Error('Hotel not found');
    }
    
    const updatedHotel = { ...hotel, ...hotelData };
    this.hotels.set(id, updatedHotel);
    return updatedHotel;
  }

  async deleteHotel(id: number): Promise<void> {
    this.hotels.delete(id);
  }
  
  async getAllHotels(): Promise<Hotel[]> {
    return Array.from(this.hotels.values());
  }

  // Restaurant methods
  async getRestaurantById(id: number): Promise<Restaurant | undefined> {
    return this.restaurants.get(id);
  }

  async getRestaurantsByUserId(userId: number): Promise<Restaurant[]> {
    return Array.from(this.restaurants.values()).filter(
      (restaurant) => restaurant.userId === userId
    );
  }

  async createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant> {
    const id = this.restaurantIdCounter++;
    const now = new Date();
    const newRestaurant: Restaurant = { 
      ...restaurant, 
      id, 
      createdAt: now,
      images: restaurant.images || [],
      menuItems: restaurant.menuItems || [],
      openingHours: restaurant.openingHours || [],
      contactPhone: restaurant.contactPhone || null,
      contactEmail: restaurant.contactEmail || null,
      averageRating: null,
      reviewCount: null
    };
    this.restaurants.set(id, newRestaurant);
    return newRestaurant;
  }

  async updateRestaurant(id: number, restaurantData: Partial<InsertRestaurant>): Promise<Restaurant> {
    const restaurant = this.restaurants.get(id);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }
    
    const updatedRestaurant = { ...restaurant, ...restaurantData };
    this.restaurants.set(id, updatedRestaurant);
    return updatedRestaurant;
  }

  async deleteRestaurant(id: number): Promise<void> {
    this.restaurants.delete(id);
  }
  
  async getAllRestaurants(): Promise<Restaurant[]> {
    return Array.from(this.restaurants.values());
  }

  // Car methods
  async getCarById(id: number): Promise<Car | undefined> {
    return this.cars.get(id);
  }

  async getCarsByUserId(userId: number): Promise<Car[]> {
    return Array.from(this.cars.values()).filter(
      (car) => car.userId === userId
    );
  }

  async createCar(car: InsertCar): Promise<Car> {
    const id = this.carIdCounter++;
    const now = new Date();
    const newCar: Car = { 
      ...car, 
      id, 
      createdAt: now,
      images: car.images || [],
      features: car.features || [],
      availability: car.availability || [],
      contactPhone: car.contactPhone || null,
      contactEmail: car.contactEmail || null,
      averageRating: null,
      reviewCount: null
    };
    this.cars.set(id, newCar);
    return newCar;
  }

  async updateCar(id: number, carData: Partial<InsertCar>): Promise<Car> {
    const car = this.cars.get(id);
    if (!car) {
      throw new Error('Car not found');
    }
    
    const updatedCar = { ...car, ...carData };
    this.cars.set(id, updatedCar);
    return updatedCar;
  }

  async deleteCar(id: number): Promise<void> {
    this.cars.delete(id);
  }
  
  async getAllCars(): Promise<Car[]> {
    return Array.from(this.cars.values());
  }

  // Guide methods
  async getGuideById(id: number): Promise<Guide | undefined> {
    return this.guides.get(id);
  }

  async getGuidesByUserId(userId: number): Promise<Guide[]> {
    return Array.from(this.guides.values()).filter(
      (guide) => guide.userId === userId
    );
  }

  async createGuide(guide: InsertGuide): Promise<Guide> {
    const id = this.guideIdCounter++;
    const now = new Date();
    const newGuide: Guide = { 
      ...guide, 
      id, 
      createdAt: now,
      images: guide.images || [],
      languages: guide.languages || [],
      expertise: guide.expertise || [],
      availability: guide.availability || [],
      contactPhone: guide.contactPhone || null,
      contactEmail: guide.contactEmail || null,
      averageRating: null,
      reviewCount: null
    };
    this.guides.set(id, newGuide);
    return newGuide;
  }

  async updateGuide(id: number, guideData: Partial<InsertGuide>): Promise<Guide> {
    const guide = this.guides.get(id);
    if (!guide) {
      throw new Error('Guide not found');
    }
    
    const updatedGuide = { ...guide, ...guideData };
    this.guides.set(id, updatedGuide);
    return updatedGuide;
  }

  async deleteGuide(id: number): Promise<void> {
    this.guides.delete(id);
  }
  
  async getAllGuides(): Promise<Guide[]> {
    return Array.from(this.guides.values());
  }
  
  // Travel Package methods
  async getTravelPackageById(id: number): Promise<TravelPackage | undefined> {
    return this.travelPackages.get(id);
  }

  async getTravelPackagesByUserId(userId: number): Promise<TravelPackage[]> {
    return Array.from(this.travelPackages.values()).filter(
      (travelPackage) => travelPackage.userId === userId
    );
  }

  async getAllTravelPackages(): Promise<TravelPackage[]> {
    return Array.from(this.travelPackages.values());
  }

  async createTravelPackage(travelPackage: InsertTravelPackage): Promise<TravelPackage> {
    const id = this.travelPackageIdCounter++;
    const now = new Date();
    const newTravelPackage: TravelPackage = { 
      ...travelPackage, 
      id, 
      createdAt: now,
      images: travelPackage.images || [],
      included: travelPackage.included || null,
      excluded: travelPackage.excluded || null,
      itinerary: travelPackage.itinerary || [],
      contactPhone: travelPackage.contactPhone || null,
      contactEmail: travelPackage.contactEmail || null,
      averageRating: 0,
      reviewCount: 0
    };
    this.travelPackages.set(id, newTravelPackage);
    return newTravelPackage;
  }

  async updateTravelPackage(id: number, travelPackageData: Partial<InsertTravelPackage>): Promise<TravelPackage> {
    const travelPackage = this.travelPackages.get(id);
    if (!travelPackage) {
      throw new Error('Travel package not found');
    }
    
    const updatedTravelPackage = { ...travelPackage, ...travelPackageData };
    this.travelPackages.set(id, updatedTravelPackage);
    return updatedTravelPackage;
  }

  async deleteTravelPackage(id: number): Promise<void> {
    this.travelPackages.delete(id);
  }

  // Booking methods
  async getBookingById(id: number): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getBookingsByUserId(userId: number): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(
      (booking) => booking.userId === userId
    );
  }

  async getConfirmedBookingsByUserId(userId: number, startDate?: Date): Promise<Booking[]> {
    let bookings = Array.from(this.bookings.values()).filter(booking => 
      booking.userId === userId &&
      booking.status === 'confirmed'
      // Removed payment status requirement to show all confirmed bookings
    );
    
    // Apply date filter if provided
    if (startDate) {
      bookings = bookings.filter(booking => new Date(booking.createdAt) >= startDate);
    }
    
    return bookings;
  }

  async getBookingsByVendorId(vendorId: number): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(
      (booking) => booking.vendorId === vendorId
    );
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const id = this.bookingIdCounter++;
    const now = new Date();
    const newBooking: Booking = { 
      ...booking, 
      id, 
      createdAt: now,
      status: booking.status || 'pending',
      guestCount: booking.guestCount || null,
      specialRequests: booking.specialRequests || null,
      hasReview: booking.hasReview || false
    };
    this.bookings.set(id, newBooking);
    return newBooking;
  }

  async updateBooking(id: number, bookingData: Partial<InsertBooking>): Promise<Booking> {
    const booking = this.bookings.get(id);
    if (!booking) {
      throw new Error('Booking not found');
    }
    
    const updatedBooking = { ...booking, ...bookingData };
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  async deleteBooking(id: number): Promise<void> {
    this.bookings.delete(id);
  }
  
  async deleteAllBookings(): Promise<void> {
    try {
      console.log('Deleting all bookings from in-memory storage');
      this.bookings.clear();
      console.log('All bookings have been deleted successfully');
      
      // Reset available status for all services
      console.log('Resetting availability for all services');
      
      // Reset room availability in hotels
      for (const [hotelId, hotel] of this.hotels.entries()) {
        if (hotel.rooms && Array.isArray(hotel.rooms)) {
          const updatedRooms = hotel.rooms.map((room: any) => {
            return { ...room, available: true };
          });
          
          hotel.rooms = updatedRooms;
          this.hotels.set(hotelId, hotel);
        }
      }
      
      // Reset car availability
      for (const [carId, car] of this.cars.entries()) {
        car.isAvailable = true;
        if (car.availability) {
          car.availability = [];
        }
        this.cars.set(carId, car);
      }
      
      // Reset guide availability
      for (const [guideId, guide] of this.guides.entries()) {
        guide.isAvailable = true;
        if (guide.availability) {
          guide.availability = [];
        }
        this.guides.set(guideId, guide);
      }
      
      console.log('All service availabilities have been reset');
    } catch (error) {
      console.error('Error deleting all bookings:', error);
      throw error;
    }
  }
  
  async getUserBookedServices(userId: number): Promise<{
    hotels: any[],
    cars: any[],
    guides: any[],
    restaurants: any[],
    packages: any[]
  }> {
    try {
      console.log(`Getting booked services for user ID: ${userId}`);
      
      // Get all user's bookings with status 'confirmed' (removed payment status requirement)
      const userBookings = Array.from(this.bookings.values()).filter(booking => 
        booking.userId === userId && 
        booking.status === 'confirmed'
        // Removed payment status requirement to show all confirmed bookings
      );
      
      const hotelBookings = userBookings.filter(booking => booking.serviceType === 'hotel');
      const carBookings = userBookings.filter(booking => booking.serviceType === 'car');
      const guideBookings = userBookings.filter(booking => booking.serviceType === 'guide');
      const restaurantBookings = userBookings.filter(booking => booking.serviceType === 'restaurant');
      const packageBookings = userBookings.filter(booking => {
        return booking.serviceType === 'package' || 
               booking.serviceType === 'travelPackage' || 
               booking.serviceType === 'travel_package' ||
               booking.serviceType === 'travel package';
      });
      
      // Fetch the actual service details for each booking
      const hotelDetails = hotelBookings.map(booking => {
        const hotel = this.hotels.get(booking.serviceId);
        if (hotel) {
          return {
            ...hotel,
            bookingId: booking.id,
            startDate: booking.startDate,
            endDate: booking.endDate,
            amount: booking.amount,
            status: booking.status,
            paymentStatus: booking.paymentStatus
          };
        }
        return null;
      }).filter(Boolean);
      
      const carDetails = carBookings.map(booking => {
        const car = this.cars.get(booking.serviceId);
        if (car) {
          return {
            ...car,
            bookingId: booking.id,
            startDate: booking.startDate,
            endDate: booking.endDate,
            amount: booking.amount,
            status: booking.status,
            paymentStatus: booking.paymentStatus
          };
        }
        return null;
      }).filter(Boolean);
      
      const guideDetails = guideBookings.map(booking => {
        const guide = this.guides.get(booking.serviceId);
        if (guide) {
          return {
            ...guide,
            bookingId: booking.id,
            startDate: booking.startDate,
            endDate: booking.endDate,
            amount: booking.amount,
            status: booking.status,
            paymentStatus: booking.paymentStatus
          };
        }
        return null;
      }).filter(Boolean);
      
      const restaurantDetails = restaurantBookings.map(booking => {
        const restaurant = this.restaurants.get(booking.serviceId);
        if (restaurant) {
          return {
            ...restaurant,
            bookingId: booking.id,
            startDate: booking.startDate,
            endDate: booking.endDate,
            amount: booking.amount,
            status: booking.status,
            paymentStatus: booking.paymentStatus
          };
        }
        return null;
      }).filter(Boolean);
      
      const packageDetails = packageBookings.map(booking => {
        const travelPackage = this.travelPackages.get(booking.serviceId);
        if (travelPackage) {
          return {
            ...travelPackage,
            bookingId: booking.id,
            startDate: booking.startDate,
            endDate: booking.endDate,
            amount: booking.amount,
            status: booking.status,
            paymentStatus: booking.paymentStatus
          };
        }
        return null;
      }).filter(Boolean);
      
      return {
        hotels: hotelDetails,
        cars: carDetails,
        guides: guideDetails,
        restaurants: restaurantDetails,
        packages: packageDetails
      };
    } catch (error) {
      console.error('Error fetching user booked services:', error);
      return {
        hotels: [],
        cars: [],
        guides: [],
        restaurants: [],
        packages: []
      };
    }
  }
  
  async getBookingsByVendorId(vendorId: number): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(
      (booking) => booking.vendorId === vendorId
    );
  }
  
  // Review methods
  async getReviewById(id: number): Promise<Review | undefined> {
    return this.reviews.get(id);
  }
  
  async getReviewsByUserId(userId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(
      (review) => review.userId === userId
    );
  }
  
  async getReviewsByServiceTypeAndId(serviceType: string, serviceId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(
      (review) => review.serviceType === serviceType && review.serviceId === serviceId
    );
  }
  
  async createReview(review: InsertReview): Promise<Review> {
    const id = this.reviewIdCounter++;
    const now = new Date();
    const newReview: Review = {
      ...review,
      id,
      createdAt: now,
      comment: review.comment || null
    };
    this.reviews.set(id, newReview);
    return newReview;
  }
  
  async updateReview(id: number, reviewData: Partial<InsertReview>): Promise<Review> {
    const review = this.reviews.get(id);
    if (!review) {
      throw new Error('Review not found');
    }
    
    const updatedReview = { ...review, ...reviewData };
    this.reviews.set(id, updatedReview);
    return updatedReview;
  }
  
  async deleteReview(id: number): Promise<void> {
    this.reviews.delete(id);
  }
  
  // Notification methods
  async getNotificationById(id: number): Promise<Notification | undefined> {
    return this.notifications.get(id);
  }
  
  async getNotificationsByUserId(userId: number): Promise<Notification[]> {
    return Array.from(this.notifications.values()).filter(
      (notification) => notification.userId === userId
    );
  }
  
  async getUnreadNotificationCount(userId: number): Promise<number> {
    return Array.from(this.notifications.values()).filter(
      (notification) => notification.userId === userId && !notification.isRead
    ).length;
  }
  
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const id = this.notificationIdCounter++;
    const now = new Date();
    const newNotification: Notification = {
      ...notification,
      id,
      createdAt: now,
      isRead: notification.isRead ?? false,
      relatedId: notification.relatedId ?? null
    };
    this.notifications.set(id, newNotification);
    return newNotification;
  }
  
  async markNotificationAsRead(id: number): Promise<Notification> {
    const notification = this.notifications.get(id);
    if (!notification) {
      throw new Error('Notification not found');
    }
    
    notification.isRead = true;
    this.notifications.set(id, notification);
    return notification;
  }
  
  async markAllNotificationsAsRead(userId: number): Promise<void> {
    Array.from(this.notifications.values())
      .filter(notification => notification.userId === userId)
      .forEach(notification => {
        notification.isRead = true;
        this.notifications.set(notification.id, notification);
      });
  }
  
  async deleteNotification(id: number): Promise<void> {
    this.notifications.delete(id);
  }
  
  // Event methods
  async getEventById(id: number): Promise<Event | undefined> {
    return this.events.get(id);
  }
  
  async getAllEvents(): Promise<Event[]> {
    return Array.from(this.events.values());
  }
  
  async getPublishedEvents(): Promise<Event[]> {
    return Array.from(this.events.values()).filter(
      event => event.isPublished
    );
  }
  
  async getEventsByLocation(city: string, country: string): Promise<Event[]> {
    return Array.from(this.events.values()).filter(
      event => event.city.toLowerCase() === city.toLowerCase() && 
               event.country.toLowerCase() === country.toLowerCase()
    );
  }
  
  async createEvent(event: InsertEvent): Promise<Event> {
    const id = this.eventIdCounter++;
    const now = new Date();
    const newEvent: Event = {
      ...event,
      id,
      createdAt: now,
      updatedAt: now,
      images: event.images || [],
      isPublished: event.isPublished ?? false
    };
    this.events.set(id, newEvent);
    return newEvent;
  }
  
  async updateEvent(id: number, eventData: Partial<Event>): Promise<Event> {
    const event = this.events.get(id);
    if (!event) {
      throw new Error('Event not found');
    }
    
    const updatedEvent = { 
      ...event, 
      ...eventData,
      updatedAt: new Date()
    };
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }
  
  async deleteEvent(id: number): Promise<void> {
    this.events.delete(id);
  }
  
  // Update methods
  async getUpdateById(id: number): Promise<Update | undefined> {
    return this.updates.get(id);
  }
  
  async getAllUpdates(): Promise<Update[]> {
    return Array.from(this.updates.values());
  }
  
  async getPublishedUpdates(): Promise<Update[]> {
    return Array.from(this.updates.values()).filter(
      update => update.isPublished
    );
  }
  
  async createUpdate(update: InsertUpdate): Promise<Update> {
    const id = this.updateIdCounter++;
    const now = new Date();
    const newUpdate: Update = {
      ...update,
      id,
      createdAt: now,
      updatedAt: now,
      isPublished: update.isPublished ?? false
    };
    this.updates.set(id, newUpdate);
    return newUpdate;
  }
  
  async updateUpdate(id: number, updateData: Partial<Update>): Promise<Update> {
    const update = this.updates.get(id);
    if (!update) {
      throw new Error('Update not found');
    }
    
    const updatedUpdate = { 
      ...update, 
      ...updateData,
      updatedAt: new Date()
    };
    this.updates.set(id, updatedUpdate);
    return updatedUpdate;
  }
  
  async deleteUpdate(id: number): Promise<void> {
    this.updates.delete(id);
  }
  
  // User Activity Logs
  async createUserActivity(log: InsertUserActivityLog): Promise<UserActivityLog> {
    const id = this.userActivityLogIdCounter++;
    const now = new Date();
    const newLog: UserActivityLog = {
      ...log,
      id,
      createdAt: now,
      ipAddress: log.ipAddress || null,
      userAgent: log.userAgent || null,
      deviceType: log.deviceType || null,
      browserInfo: log.browserInfo || null,
      sessionId: log.sessionId || null,
      loginStatus: log.loginStatus || null,
      locationInfo: log.locationInfo || null,
      details: log.details || null
    };
    this.userActivityLogs.set(id, newLog);
    return newLog;
  }
  
  async getUserActivity(userId: number, limit?: number): Promise<UserActivityLog[]> {
    const logs = Array.from(this.userActivityLogs.values())
      .filter(log => log.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    return limit ? logs.slice(0, limit) : logs;
  }
  
  async getRecentUserActivity(limit?: number): Promise<UserActivityLog[]> {
    const logs = Array.from(this.userActivityLogs.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    return limit ? logs.slice(0, limit) : logs;
  }
  
  async getUsersByLastLogin(days: number): Promise<User[]> {
    const now = new Date();
    const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    
    // Find the last login for each user
    const userMap = new Map<number, Date>();
    
    Array.from(this.userActivityLogs.values())
      .filter(log => log.activityType === 'login')
      .forEach(log => {
        const currentLastLogin = userMap.get(log.userId);
        if (!currentLastLogin || log.createdAt > currentLastLogin) {
          userMap.set(log.userId, log.createdAt);
        }
      });
    
    // Filter users who have logged in within the specified period
    const recentUserIds = Array.from(userMap.entries())
      .filter(([_, lastLogin]) => lastLogin >= cutoffDate)
      .map(([userId, _]) => userId);
    
    return Array.from(this.users.values())
      .filter(user => recentUserIds.includes(user.id));
  }
  
  async getActiveUsers(): Promise<User[]> {
    // Get users with status 'online'
    return Array.from(this.users.values())
      .filter(user => user.status === 'online' || user.is_active === true);
  }
  
  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }
  
  async getUsersByType(userType: string): Promise<User[]> {
    return Array.from(this.users.values())
      .filter(user => user.user_type === userType);
  }
  
  async approveUser(userId: number, adminId: number): Promise<User> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = {
      ...user,
      is_approved: true
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async suspendUser(userId: number, adminId: number): Promise<User> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = {
      ...user,
      is_active: false,
      status: 'offline'
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async deleteUser(userId: number): Promise<void> {
    if (!this.users.has(userId)) {
      throw new Error('User not found');
    }
    
    this.users.delete(userId);
  }
  
  async resetUserPassword(userId: number, newPassword: string): Promise<void> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = {
      ...user,
      password: newPassword
    };
    
    this.users.set(userId, updatedUser);
  }

  // Events
  async getEventById(id: number): Promise<Event | undefined> {
    return this.events.get(id);
  }
  
  async getAllEvents(): Promise<Event[]> {
    return Array.from(this.events.values());
  }
  
  async getPublishedEvents(): Promise<Event[]> {
    return Array.from(this.events.values())
      .filter(event => event.isPublished === true);
  }
  
  async getEventsByLocation(city: string, country: string): Promise<Event[]> {
    return Array.from(this.events.values())
      .filter(event => 
        event.city === city && 
        event.country === country && 
        event.isPublished === true
      );
  }
  
  async createEvent(event: InsertEvent): Promise<Event> {
    const id = ++this.eventIdCounter;
    const now = new Date();
    
    const newEvent: Event = {
      ...event,
      id,
      createdAt: now
    };
    
    this.events.set(id, newEvent);
    return newEvent;
  }
  
  async updateEvent(id: number, eventData: Partial<Event>): Promise<Event> {
    const event = await this.getEventById(id);
    if (!event) {
      throw new Error('Event not found');
    }
    
    const updatedEvent = {
      ...event,
      ...eventData
    };
    
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }
  
  async deleteEvent(id: number): Promise<void> {
    if (!this.events.has(id)) {
      throw new Error('Event not found');
    }
    
    this.events.delete(id);
  }
  
  // Updates
  async getUpdateById(id: number): Promise<Update | undefined> {
    return this.updates.get(id);
  }
  
  async getAllUpdates(): Promise<Update[]> {
    return Array.from(this.updates.values());
  }
  
  async getPublishedUpdates(): Promise<Update[]> {
    return Array.from(this.updates.values())
      .filter(update => update.isPublished === true);
  }
  
  async createUpdate(update: InsertUpdate): Promise<Update> {
    const id = ++this.updateIdCounter;
    const now = new Date();
    
    const newUpdate: Update = {
      ...update,
      id,
      createdAt: now
    };
    
    this.updates.set(id, newUpdate);
    return newUpdate;
  }
  
  async updateUpdate(id: number, updateData: Partial<Update>): Promise<Update> {
    const update = await this.getUpdateById(id);
    if (!update) {
      throw new Error('Update not found');
    }
    
    const updatedUpdate = {
      ...update,
      ...updateData
    };
    
    this.updates.set(id, updatedUpdate);
    return updatedUpdate;
  }
  
  async deleteUpdate(id: number): Promise<void> {
    if (!this.updates.has(id)) {
      throw new Error('Update not found');
    }
    
    this.updates.delete(id);
  }
  
  // Admin methods for pending services approval
  async getPendingServices(): Promise<{ hotels: Hotel[], restaurants: Restaurant[], cars: Car[], guides: Guide[] }> {
    const hotels = Array.from(this.hotels.values())
      .filter(hotel => hotel.isApproved === false);
      
    const restaurants = Array.from(this.restaurants.values())
      .filter(restaurant => restaurant.isApproved === false);
      
    const cars = Array.from(this.cars.values())
      .filter(car => car.isApproved === false);
      
    const guides = Array.from(this.guides.values())
      .filter(guide => guide.isApproved === false);
      
    return { hotels, restaurants, cars, guides };
  }
  
  async approveService(serviceType: string, serviceId: number, adminId: number): Promise<any> {
    const now = new Date();
    
    switch (serviceType) {
      case 'hotel': {
        const hotel = await this.getHotelById(serviceId);
        if (!hotel) {
          throw new Error('Hotel not found');
        }
        
        const updatedHotel = {
          ...hotel,
          isApproved: true,
          approvedBy: adminId,
          approvedAt: now
        };
        
        this.hotels.set(serviceId, updatedHotel);
        return updatedHotel;
      }
      case 'restaurant': {
        const restaurant = await this.getRestaurantById(serviceId);
        if (!restaurant) {
          throw new Error('Restaurant not found');
        }
        
        const updatedRestaurant = {
          ...restaurant,
          isApproved: true,
          approvedBy: adminId,
          approvedAt: now
        };
        
        this.restaurants.set(serviceId, updatedRestaurant);
        return updatedRestaurant;
      }
      case 'car': {
        const car = await this.getCarById(serviceId);
        if (!car) {
          throw new Error('Car not found');
        }
        
        const updatedCar = {
          ...car,
          isApproved: true,
          approvedBy: adminId,
          approvedAt: now
        };
        
        this.cars.set(serviceId, updatedCar);
        return updatedCar;
      }
      case 'guide': {
        const guide = await this.getGuideById(serviceId);
        if (!guide) {
          throw new Error('Guide not found');
        }
        
        const updatedGuide = {
          ...guide,
          isApproved: true,
          approvedBy: adminId,
          approvedAt: now
        };
        
        this.guides.set(serviceId, updatedGuide);
        return updatedGuide;
      }
      default:
        throw new Error(`Unknown service type: ${serviceType}`);
    }
  }
  
  async rejectService(serviceType: string, serviceId: number, adminId: number): Promise<void> {
    switch (serviceType) {
      case 'hotel': {
        await this.deleteHotel(serviceId);
        break;
      }
      case 'restaurant': {
        await this.deleteRestaurant(serviceId);
        break;
      }
      case 'car': {
        await this.deleteCar(serviceId);
        break;
      }
      case 'guide': {
        await this.deleteGuide(serviceId);
        break;
      }
      default:
        throw new Error(`Unknown service type: ${serviceType}`);
    }
  }
  
  // Admin booking management
  async getAllBookings(): Promise<Booking[]> {
    return Array.from(this.bookings.values());
  }
  
  async getBookingsByStatus(status: string): Promise<Booking[]> {
    return Array.from(this.bookings.values())
      .filter(booking => booking.status === status);
  }

  async getBookingsByPaymentStatus(paymentStatus: string): Promise<Booking[]> {
    return Array.from(this.bookings.values())
      .filter(booking => booking.paymentStatus === paymentStatus);
  }
  
  async updateBookingPaymentStatus(id: number, paymentStatus: string): Promise<Booking> {
    const booking = await this.getBookingById(id);
    if (!booking) {
      throw new Error('Booking not found');
    }
    
    const now = new Date();
    const updatedBooking = {
      ...booking,
      paymentStatus,
      updatedAt: now
    };
    
    this.bookings.set(id, updatedBooking);
    
    // Create a notification for the user
    await this.createNotification({
      userId: booking.userId,
      type: 'payment_update',
      message: `Your payment for booking #${id} has been ${paymentStatus}`,
      relatedId: id,
      title: 'Payment Update',
      isRead: false
    });
    
    // Create a notification for the vendor
    await this.createNotification({
      userId: booking.vendorId,
      type: 'payment_update',
      message: `Payment for booking #${id} has been ${paymentStatus}`,
      relatedId: id,
      title: 'Payment Update',
      isRead: false
    });
    
    return updatedBooking;
  }
  
  // Method to update booking status after payment is processed
  async updateBookingStatus(id: number, status: string): Promise<Booking> {
    const booking = await this.getBookingById(id);
    if (!booking) {
      throw new Error('Booking not found');
    }
    
    const now = new Date();
    const updatedBooking = {
      ...booking,
      status,
      updatedAt: now
    };
    
    this.bookings.set(id, updatedBooking);
    
    // Create a notification for the user based on service type
    let notificationTitle = 'Booking Confirmed';
    let notificationMessage = `Your booking #${id} has been ${status}`;
    
    try {
      if (booking.serviceType === 'hotel') {
        const hotel = await this.getHotelById(booking.serviceId);
        if (hotel) {
          notificationTitle = 'Room Booked';
          notificationMessage = `Your room booking at ${hotel.name} has been ${status}`;
        }
      } else if (booking.serviceType === 'restaurant') {
        const restaurant = await this.getRestaurantById(booking.serviceId);
        if (restaurant) {
          notificationTitle = 'Table Reserved';
          notificationMessage = `Your table reservation at ${restaurant.name} has been ${status}`;
        }
      } else if (booking.serviceType === 'car') {
        const car = await this.getCarById(booking.serviceId);
        if (car) {
          notificationTitle = 'Car Rented';
          notificationMessage = `Your car rental for ${car.make} ${car.model} has been ${status}`;
        }
      } else if (booking.serviceType === 'guide') {
        const guide = await this.getGuideById(booking.serviceId);
        if (guide) {
          notificationTitle = 'Guide Booked';
          notificationMessage = `Your booking for guide ${guide.name} has been ${status}`;
        }
      } else if (booking.serviceType === 'package') {
        const travelPackage = await this.getTravelPackageById(booking.serviceId);
        if (travelPackage) {
          notificationTitle = 'Package Booked';
          notificationMessage = `Your travel package ${travelPackage.name} has been ${status}`;
        }
      }
    } catch (err) {
      console.error('Error getting service details for notification:', err);
    }
    
    // Create a notification for the user
    await this.createNotification({
      userId: booking.userId,
      type: 'booking_update',
      message: notificationMessage,
      relatedId: id,
      title: notificationTitle,
      isRead: false
    });
    
    // Create a notification for the vendor
    await this.createNotification({
      userId: booking.vendorId,
      type: 'booking_update',
      message: `Booking #${id} has been ${status}`,
      relatedId: id,
      title: 'Booking Status Updated',
      isRead: false
    });
    
    return updatedBooking;
  }
  
  async updateBookingStatusAdmin(id: number, status: string, adminId: number): Promise<Booking> {
    const booking = await this.getBookingById(id);
    if (!booking) {
      throw new Error('Booking not found');
    }
    
    const updatedBooking = {
      ...booking,
      status
    };
    
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }
  
  // Room availability updates - for use after successful payment
  async checkRoomAvailability(hotelId: number, roomIndex: number, startDate: Date, endDate: Date): Promise<boolean> {
    try {
      const hotel = await this.getHotelById(hotelId);
      if (!hotel) {
        throw new Error(`Hotel with id ${hotelId} not found`);
      }
      
      // Extract rooms from JSON field and convert to array if needed
      const rooms = Array.isArray(hotel.rooms) ? [...hotel.rooms] : [];
      
      if (roomIndex < 0 || roomIndex >= rooms.length) {
        throw new Error(`Room with index ${roomIndex} not found in hotel ${hotelId}`);
      }
      
      // First, check if the room is generally available
      if (!rooms[roomIndex].available) {
        console.log(`Room ${roomIndex} in hotel ${hotelId} is not available`);
        return false;
      }
      
      // Check for any overlapping bookings for this specific room
      const existingBookings = await this.db.select()
        .from(bookings)
        .where(
          and(
            eq(bookings.serviceId, hotelId),
            eq(bookings.serviceType, 'hotel'),
            // Filter out cancelled bookings
            eq(bookings.status, 'confirmed'),
            // Add filter for bookings with this specific room
            // This assumes the roomIndex is stored with the booking
          )
        );
      
      // Filter bookings for this specific room index and check date overlaps
      const overlappingBookings = existingBookings.filter(booking => {
        // Only check bookings for this specific room
        if (booking.roomIndex !== roomIndex) {
          return false;
        }
        
        // Convert dates for comparison
        const bookingStart = new Date(booking.startDate);
        const bookingEnd = new Date(booking.endDate);
        
        // Check for date overlap: 
        // New booking starts before existing booking ends AND
        // New booking ends after existing booking starts
        return startDate < bookingEnd && endDate > bookingStart;
      });
      
      // If there are overlapping bookings, the room is not available
      if (overlappingBookings.length > 0) {
        console.log(`Room ${roomIndex} in hotel ${hotelId} has overlapping bookings for the requested dates`);
        return false;
      }
      
      // Room is available for the requested dates
      return true;
    } catch (error) {
      console.error("Error checking room availability:", error);
      // If there's an error, assume the room is not available to be safe
      return false;
    }
  }
  
  async updateRoomAvailability(hotelId: number, roomIndex: number, available: boolean): Promise<Hotel> {
    const hotel = await this.getHotelById(hotelId);
    if (!hotel) {
      throw new Error(`Hotel with id ${hotelId} not found`);
    }
    
    // Extract rooms from JSON field and convert to array if needed
    const rooms = Array.isArray(hotel.rooms) ? [...hotel.rooms] : [];
    
    if (roomIndex < 0 || roomIndex >= rooms.length) {
      throw new Error(`Room with index ${roomIndex} not found in hotel ${hotelId}`);
    }
    
    // Update the specific room's availability
    rooms[roomIndex] = {
      ...rooms[roomIndex],
      available
    };
    
    // Update the hotel with the modified rooms array
    const updatedHotel = await this.updateHotel(hotelId, { rooms });
    return updatedHotel;
  }
  
  // Car availability updates - for use after successful payment
  async updateCarAvailability(carId: number, isAvailable: boolean): Promise<Car> {
    const car = await this.getCarById(carId);
    if (!car) {
      throw new Error(`Car with id ${carId} not found`);
    }
    
    // Update the car's availability status
    const updatedCar = await this.updateCar(carId, { isAvailable });
    return updatedCar;
  }
  
  // Guide availability updates - for use after successful payment
  async updateGuideAvailability(guideId: number, isAvailable: boolean): Promise<Guide> {
    const guide = await this.getGuideById(guideId);
    if (!guide) {
      throw new Error(`Guide with id ${guideId} not found`);
    }
    
    // Update the guide's availability status
    const updatedGuide = await this.updateGuide(guideId, { isAvailable });
    return updatedGuide;
  }
  
  async getDashboardStats(): Promise<{
    totalUsers: number;
    totalVendors: number;
    totalBookings: number;
    totalRevenue: number;
    totalListings: number;
    pendingApprovals: number;
    recentUsers: User[];
    recentBookings: Booking[];
  }> {
    // Get total users
    const allUsers = Array.from(this.users.values());
    const totalUsers = allUsers.length;
    
    // Get total vendors
    const vendors = allUsers.filter(user => user.user_type === 'vendor');
    const totalVendors = vendors.length;
    
    // Get total bookings
    const allBookings = Array.from(this.bookings.values());
    const totalBookings = allBookings.length;
    
    // Calculate the total number of listings
    const totalHotels = this.hotels.size;
    const totalRestaurants = this.restaurants.size;
    const totalCars = this.cars.size;
    const totalGuides = this.guides.size;
    const totalListings = totalHotels + totalRestaurants + totalCars + totalGuides;
    
    // Calculate pending approvals
    const pendingHotels = Array.from(this.hotels.values()).filter(hotel => !hotel.isApproved).length;
    const pendingRestaurants = Array.from(this.restaurants.values()).filter(restaurant => !restaurant.isApproved).length;
    const pendingCars = Array.from(this.cars.values()).filter(car => !car.isApproved).length;
    const pendingGuides = Array.from(this.guides.values()).filter(guide => !guide.isApproved).length;
    const pendingApprovals = pendingHotels + pendingRestaurants + pendingCars + pendingGuides;
    
    // Calculate total revenue from confirmed and paid bookings
    const confirmedBookings = allBookings.filter(booking => 
      booking.status === 'confirmed' && booking.paymentStatus === 'paid'
    );
    const totalRevenue = confirmedBookings.reduce((sum, booking) => sum + booking.amount, 0);
    
    // Get recent users (sorted by creation date)
    const recentUsers = [...allUsers]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);
    
    // Get recent bookings (sorted by creation date)
    const recentBookings = [...allBookings]
      .sort((a, b) => {
        const dateA = a.createdAt || new Date(0);
        const dateB = b.createdAt || new Date(0);
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      })
      .slice(0, 5);
    
    return {
      totalUsers,
      totalVendors,
      totalBookings,
      totalRevenue,
      totalListings,
      pendingApprovals,
      recentUsers,
      recentBookings
    };
  }
  
  async runMigrations(): Promise<void> {
    console.log("No migrations needed for in-memory storage");
  }

  // Add this to the MemStorage class after the OTP verification section
  async checkOtpExists(userId: number, purpose: string = "password_reset"): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user) {
      return false;
    }
    
    return user.otpData?.[purpose]?.otp !== undefined;
  }

  async getStoredOtp(userId: number, purpose: string = "password_reset"): Promise<{ otp: string; expiresAt: Date } | null> {
    const user = this.users.get(userId);
    if (!user || !user.otpData || !user.otpData[purpose]) {
      return null;
    }
    
    return {
      otp: user.otpData[purpose].otp,
      expiresAt: user.otpData[purpose].expiresAt
    };
  }

  async getConfirmedBookingsByVendorId(vendorId: number, startDate?: Date): Promise<Booking[]> {
    let bookings = Array.from(this.bookings.values()).filter(booking => 
      booking.vendorId === vendorId &&
      booking.status === 'confirmed'
      // Removed payment status requirement to show all confirmed bookings
    );
    
    // Apply date filter if provided
    if (startDate) {
      bookings = bookings.filter(booking => new Date(booking.createdAt) >= startDate);
    }
    
    return bookings;
  }
}

// PostgreSQL storage implementation
export class PostgresStorage implements IStorage {
  private client: postgres.Sql;
  private db: ReturnType<typeof drizzle>;
  sessionStore: session.Store;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is not set");
    }
    
    const connectionString = process.env.DATABASE_URL;
    this.client = postgres(connectionString, { max: 10 });
    this.db = drizzle(this.client);
    
    this.sessionStore = new PostgresSessionStore({
      conObject: {
        connectionString,
      },
      createTableIfMissing: true,
    });
  }
  
  // Room availability check implementation
  async checkRoomAvailability(hotelId: number, roomIndex: number, startDate: Date, endDate: Date): Promise<boolean> {
    try {
      // First get the hotel to find the room
      const hotel = await this.getHotelById(hotelId);
      if (!hotel || !hotel.rooms || !Array.isArray(hotel.rooms)) {
        return false;
      }
      
      const room = hotel.rooms[roomIndex];
      if (!room) {
        return false;
      }
      
      // Check if room is generally available
      if (room.available === false) {
        return false;
      }
      
      // Check for existing bookings that overlap with requested dates
      // Only consider bookings with 'confirmed' status or with 'paid' payment status
      // This ensures that rooms in a 'processing_payment' state are still available for others
      // if the original user abandons the checkout process
      const conflictingBookings = await this.db.select()
        .from(bookings)
        .where(
          and(
            eq(bookings.serviceType, 'hotel'),
            eq(bookings.serviceId, hotelId),
            eq(bookings.roomId, String(room.id)),
            // Only consider bookings with 'confirmed' status or 'paid' payment status
            // This ensures that rooms in 'processing_payment' state or 'pending' state
            // are still available if the original user abandons the checkout process
            or(
              eq(bookings.status, 'confirmed'),
              eq(bookings.paymentStatus, 'paid')
            ),
            // Check for date overlap using proper SQL comparison operators
            and(
              lte(bookings.startDate, endDate),
              gte(bookings.endDate, startDate)
            )
          )
        );
      
      return conflictingBookings.length === 0;
    } catch (error) {
      console.error("Error checking room availability:", error);
      return false;
    }
  }
  
  // Update room availability status
  async updateRoomAvailability(hotelId: number, roomIndex: number, isAvailable: boolean): Promise<Hotel> {
    try {
      // First get the hotel to find the room
      const hotel = await this.getHotelById(hotelId);
      if (!hotel || !hotel.rooms || !Array.isArray(hotel.rooms)) {
        throw new Error('Hotel or room not found');
      }
      
      const room = hotel.rooms[roomIndex];
      if (!room) {
        throw new Error('Room not found');
      }
      
      // Update room availability
      room.available = isAvailable;
      
      // Update the hotel with the modified room
      const updatedHotel = await this.updateHotel(hotelId, { rooms: hotel.rooms });
      return updatedHotel;
    } catch (error) {
      console.error("Error updating room availability:", error);
      throw error;
    }
  }
  
  // Car availability update
  async updateCarAvailability(carId: number, isAvailable: boolean): Promise<Car> {
    try {
      const car = await this.getCarById(carId);
      if (!car) {
        throw new Error('Car not found');
      }
      
      const updatedCar = await this.updateCar(carId, { isAvailable });
      return updatedCar;
    } catch (error) {
      console.error("Error updating car availability:", error);
      throw error;
    }
  }
  
  // Guide availability update
  async updateGuideAvailability(guideId: number, isAvailable: boolean): Promise<Guide> {
    try {
      const guide = await this.getGuideById(guideId);
      if (!guide) {
        throw new Error('Guide not found');
      }
      
      const updatedGuide = await this.updateGuide(guideId, { isAvailable });
      return updatedGuide;
    } catch (error) {
      console.error("Error updating guide availability:", error);
      throw error;
    }
  }
  
  // Get bookings that have ended but are still marked as confirmed
  async getCompletedBookings(): Promise<Booking[]> {
    try {
      const now = new Date();
      
      // Find all confirmed bookings with endDate in the past
      const completedBookings = await this.db.select()
        .from(bookings)
        .where(
          and(
            eq(bookings.status, 'confirmed'),
            eq(bookings.paymentStatus, 'paid'),
            lte(bookings.endDate, now)
          )
        );
      
      return completedBookings;
    } catch (error) {
      console.error('Error getting completed bookings:', error);
      return [];
    }
  }
  
  // Get active bookings for a specific service
  async getActiveBookingsForService(serviceType: string, serviceId: number): Promise<Booking[]> {
    try {
      const now = new Date();
      
      // Find all bookings for this service that are active now (between start and end dates)
      const activeBookings = await this.db.select()
        .from(bookings)
        .where(
          and(
            eq(bookings.serviceType, serviceType),
            eq(bookings.serviceId, serviceId),
            eq(bookings.status, 'confirmed'),
            eq(bookings.paymentStatus, 'paid'),
            lte(bookings.startDate, now),
            gte(bookings.endDate, now)
          )
        );
      
      return activeBookings;
    } catch (error) {
      console.error(`Error getting active bookings for ${serviceType} #${serviceId}:`, error);
      return [];
    }
  }
  
  // Check if a service is available for a specific date range
  async checkServiceAvailabilityForDates(serviceType: string, serviceId: number, startDate: Date, endDate: Date): Promise<boolean> {
    try {
      // For hotel rooms, we have a separate checkRoomAvailability method
      if (serviceType === 'hotel') {
        return false; // Use checkRoomAvailability instead for hotels
      }
      
      // First check if the service exists and is generally available
      let service: Car | Guide | null = null;
      
      if (serviceType === 'car') {
        service = await this.getCarById(serviceId);
      } else if (serviceType === 'guide') {
        service = await this.getGuideById(serviceId);
      } else {
        return false; // Unsupported service type
      }
      
      if (!service || !service.isAvailable) {
        // Service doesn't exist or is generally marked as unavailable
        return false;
      }
      
      // Check for any overlapping bookings for this service in the requested date range
      const conflictingBookings = await this.db.select()
        .from(bookings)
        .where(
          and(
            eq(bookings.serviceType, serviceType),
            eq(bookings.serviceId, serviceId),
            eq(bookings.status, 'confirmed'),
            eq(bookings.paymentStatus, 'paid'),
            // Check for date overlap
            lte(bookings.startDate, endDate),
            gte(bookings.endDate, startDate)
          )
        );
      
      // Service is available if there are no conflicting bookings
      return conflictingBookings.length === 0;
    } catch (error) {
      console.error(`Error checking ${serviceType} availability for dates:`, error);
      return false; // Assume unavailable in case of error
    }
  }

  async runMigrations(): Promise<void> {
    try {
      console.log("Running database migrations...");
      
      // Create tables if they don't exist
      // This is a simple approach - in production you would use a proper migration tool
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS session (
          sid VARCHAR NOT NULL PRIMARY KEY,
          sess JSON NOT NULL,
          expire TIMESTAMP(6) NOT NULL
        )
      `);

      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          username TEXT NOT NULL UNIQUE,
          password TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          user_type TEXT NOT NULL DEFAULT 'vendor',
          phone TEXT,
          address TEXT,
          bio TEXT,
          company_name TEXT,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      
      // Add columns to users if they don't exist
      try {
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT true`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS city TEXT`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS country TEXT`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS login_count INTEGER DEFAULT 0`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'offline'`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP WITH TIME ZONE`);
      } catch (error) {
        console.error("Error updating users table:", error);
      }

      // Create user activity logs table if it doesn't exist
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS user_activity_logs (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          activity_type TEXT NOT NULL,
          ip_address TEXT,
          user_agent TEXT,
          device_type TEXT,
          browser_info TEXT,
          session_id TEXT,
          login_status TEXT,
          location_info TEXT,
          details JSONB,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      
      // Create events table if it doesn't exist
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS events (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          location TEXT NOT NULL,
          type TEXT NOT NULL,
          start_date TIMESTAMP WITH TIME ZONE NOT NULL,
          end_date TIMESTAMP WITH TIME ZONE NOT NULL,
          images JSONB,
          contact_phone TEXT,
          contact_email TEXT,
          price NUMERIC,
          is_published BOOLEAN DEFAULT FALSE,
          created_by INTEGER NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      
      // Create reviews table if it doesn't exist
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS reviews (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          service_type TEXT NOT NULL,
          service_id INTEGER NOT NULL,
          rating INTEGER NOT NULL,
          comment TEXT,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      
      // Create notifications table if it doesn't exist
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS notifications (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          type TEXT NOT NULL,
          related_id INTEGER,
          is_read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      
      // Create updates table if it doesn't exist
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS updates (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          type TEXT NOT NULL,
          importance TEXT NOT NULL,
          is_published BOOLEAN DEFAULT FALSE,
          published_at TIMESTAMP WITH TIME ZONE,
          created_by INTEGER NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      
      // Add user status columns if they don't exist
      try {
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'offline'`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE`);
        await this.db.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP WITH TIME ZONE`);
      } catch (error) {
        console.error("Error updating users table with status columns:", error);
      }
      
      // Create initial tables if they don't exist
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS hotels (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          description TEXT NOT NULL,
          address TEXT NOT NULL,
          city TEXT NOT NULL,
          country TEXT NOT NULL,
          amenities JSONB,
          images JSONB,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);

      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS restaurants (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          description TEXT NOT NULL,
          address TEXT NOT NULL,
          city TEXT NOT NULL,
          country TEXT NOT NULL,
          cuisine_type TEXT NOT NULL,
          price_range TEXT NOT NULL,
          images JSONB,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);

      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS cars (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          make TEXT NOT NULL,
          model TEXT NOT NULL,
          year INTEGER NOT NULL,
          description TEXT NOT NULL,
          price_per_day INTEGER NOT NULL,
          features JSONB,
          images JSONB,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);

      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS guides (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          bio TEXT NOT NULL,
          languages JSONB,
          expertise JSONB,
          price_per_day INTEGER NOT NULL,
          images JSONB,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      
      // Add new columns to hotels if they don't exist
      try {
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS contact_phone TEXT`);
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS contact_email TEXT`);
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS rooms JSONB`);
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS reviews JSONB`);
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS average_rating NUMERIC DEFAULT NULL`);
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT NULL`);
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS price_per_night INTEGER NOT NULL DEFAULT 0`);
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT false`);
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS approved_by INTEGER`);
        await this.db.execute(`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE`);
      } catch (error) {
        console.error("Error updating hotels table:", error);
      }
      
      // Add new columns to restaurants if they don't exist
      try {
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS opening_hours JSONB`);
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS contact_phone TEXT`);
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS contact_email TEXT`);
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS menu_items JSONB`);
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS reviews JSONB`);
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS average_rating NUMERIC DEFAULT NULL`);
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT NULL`);
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT false`);
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS approved_by INTEGER`);
        await this.db.execute(`ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE`);
      } catch (error) {
        console.error("Error updating restaurants table:", error);
      }
      
      // Add new columns to cars if they don't exist
      try {
        await this.db.execute(`ALTER TABLE cars ADD COLUMN IF NOT EXISTS availability JSONB`);
        await this.db.execute(`ALTER TABLE cars ADD COLUMN IF NOT EXISTS contact_phone TEXT`);
        await this.db.execute(`ALTER TABLE cars ADD COLUMN IF NOT EXISTS contact_email TEXT`);
        await this.db.execute(`ALTER TABLE cars ADD COLUMN IF NOT EXISTS reviews JSONB`);
        await this.db.execute(`ALTER TABLE cars ADD COLUMN IF NOT EXISTS average_rating NUMERIC DEFAULT NULL`);
        await this.db.execute(`ALTER TABLE cars ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT NULL`);
        await this.db.execute(`ALTER TABLE cars ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT false`);
        await this.db.execute(`ALTER TABLE cars ADD COLUMN IF NOT EXISTS approved_by INTEGER`);
        await this.db.execute(`ALTER TABLE cars ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE`);
      } catch (error) {
        console.error("Error updating cars table:", error);
      }
      
      // Add new columns to guides if they don't exist
      try {
        await this.db.execute(`ALTER TABLE guides ADD COLUMN IF NOT EXISTS availability JSONB`);
        await this.db.execute(`ALTER TABLE guides ADD COLUMN IF NOT EXISTS contact_phone TEXT`);
        await this.db.execute(`ALTER TABLE guides ADD COLUMN IF NOT EXISTS contact_email TEXT`);
        await this.db.execute(`ALTER TABLE guides ADD COLUMN IF NOT EXISTS reviews JSONB`);
        await this.db.execute(`ALTER TABLE guides ADD COLUMN IF NOT EXISTS average_rating NUMERIC DEFAULT NULL`);
        await this.db.execute(`ALTER TABLE guides ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT NULL`);
        await this.db.execute(`ALTER TABLE guides ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT false`);
        await this.db.execute(`ALTER TABLE guides ADD COLUMN IF NOT EXISTS approved_by INTEGER`);
        await this.db.execute(`ALTER TABLE guides ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE`);
      } catch (error) {
        console.error("Error updating guides table:", error);
      }

      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS bookings (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          service_type TEXT NOT NULL,
          service_id INTEGER NOT NULL,
          vendor_id INTEGER NOT NULL,
          start_date TIMESTAMP WITH TIME ZONE NOT NULL,
          end_date TIMESTAMP WITH TIME ZONE NOT NULL,
          amount REAL NOT NULL,
          customer_name TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          guest_count INTEGER,
          special_requests TEXT,
          has_review BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      
      // Add missing columns to bookings if they don't exist
      try {
        await this.db.execute(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS vendor_id INTEGER NOT NULL DEFAULT 1`);
        await this.db.execute(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS guest_count INTEGER`);
        await this.db.execute(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS special_requests TEXT`);
        await this.db.execute(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS has_review BOOLEAN DEFAULT FALSE`);
        await this.db.execute(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE`);
        await this.db.execute(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS event_id INTEGER`);
        await this.db.execute(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'unpaid'`);
      } catch (error) {
        console.error("Error updating bookings table:", error);
      }

      console.log("Migrations completed successfully");
      
      // Debug: Verify user table schema
      try {
        const userTableInfo = await this.db.execute(`
          SELECT column_name, data_type 
          FROM information_schema.columns 
          WHERE table_name = 'users'
        `);
        console.log("User table schema:", userTableInfo.rows);
      } catch (error) {
        console.error("Error verifying user table schema:", error);
      }
    } catch (error) {
      console.error("Migration error:", error);
      throw error;
    }
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid user ID: ${id}`);
      return undefined; // Return undefined if id is not a valid integer
    }
    const results = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return results[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const results = await this.db.select().from(users).where(eq(users.username, username)).limit(1);
    return results[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const results = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    return results[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    try {
      // Map field names correctly to match the database schema
      const userData = {
        username: user.username,
        password: user.password,
        email: user.email,
        name: user.name,
        user_type: user.user_type || 'vendor',
        company_name: user.company_name || null,
        phone: user.phone || null,
        address: user.address || null,
        bio: user.bio || null,
        city: user.city || null,
        country: user.country || null,
        login_count: 0,
        is_approved: true,
        is_active: true,
        status: 'offline',
        created_at: new Date(),
        avatar_url: null
      };

      const [createdUser] = await this.db.insert(users).values(userData).returning();
      return createdUser;
    } catch (error) {
      console.error("Error in createUser:", error);
      throw error;
    }
  }
  
  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    // Remove id from the update data if it's included
    const { id: _, ...updateData } = userData;
    
    const results = await this.db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
      
    if (!results.length) {
      throw new Error('User not found');
    }
      
    return results[0];
  }
  
  async updateUserPassword(id: number, hashedPassword: string): Promise<void> {
    await this.db
      .update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, id));
  }

  // Helper function to transform room data from database format to frontend format
  private transformRooms(hotel: Hotel): Hotel {
    if (hotel && hotel.rooms) {
      try {
        // If rooms is a string (can happen with some PG drivers), parse it
        const roomsData = typeof hotel.rooms === 'string' ? JSON.parse(hotel.rooms as any) : hotel.rooms;
        
        if (Array.isArray(roomsData)) {
          // Transform each room to match the frontend expected format while preserving all properties
          const transformedRooms = roomsData.map(room => ({
            id: room.id?.toString() || room.type?.replace(/\s+/g, '_').toLowerCase() || String(Math.random()),
            name: room.type || 'Room',
            type: room.type || 'Room', // Preserve original type field
            description: room.description || '',
            capacity: room.capacity || 1,
            price: room.price || 0, // Keep original price field
            pricePerNight: room.price || 0, // Frontend expects pricePerNight
            roomNumber: room.roomNumber || '', // Preserve roomNumber
            available: typeof room.available === 'boolean' ? room.available : true, // Preserve availability status
            // Ensure images is always an array, use empty array if not present
            images: room.images || []
          }));
          
          hotel.rooms = transformedRooms;
          console.log('Transformed hotel rooms:', JSON.stringify(hotel.rooms).substring(0, 200) + '...');
        }
      } catch (error) {
        console.error('Error transforming hotel rooms:', error);
        hotel.rooms = [];
      }
    } else {
      hotel.rooms = [];
    }
    return hotel;
  }

  // Hotel methods
  async getHotelById(id: number): Promise<Hotel | undefined> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid hotel ID: ${id}`);
      return undefined;
    }
    const results = await this.db.select().from(hotels).where(eq(hotels.id, id)).limit(1);
    if (results.length === 0) return undefined;
    
    return this.transformRooms(results[0]);
  }

  async getHotelsByUserId(userId: number): Promise<Hotel[]> {
    if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
      console.error(`Invalid user ID for hotels: ${userId}`);
      return [];
    }
    const results = await this.db.select().from(hotels).where(eq(hotels.userId, userId));
    return results.map(hotel => this.transformRooms(hotel));
  }

  async createHotel(hotel: InsertHotel): Promise<Hotel> {
    const results = await this.db.insert(hotels).values(hotel).returning();
    return results[0];
  }

  async updateHotel(id: number, hotelData: Partial<InsertHotel>): Promise<Hotel> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid hotel ID for update: ${id}`);
      throw new Error('Invalid hotel ID');
    }
    
    const results = await this.db.update(hotels)
      .set(hotelData)
      .where(eq(hotels.id, id))
      .returning();
    
    if (results.length === 0) {
      throw new Error('Hotel not found');
    }
    
    return results[0];
  }

  async deleteHotel(id: number): Promise<void> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid hotel ID for delete: ${id}`);
      return; // Silently fail for delete operations
    }
    
    await this.db.delete(hotels).where(eq(hotels.id, id));
  }

  // Restaurant methods
  async getRestaurantById(id: number): Promise<Restaurant | undefined> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid restaurant ID: ${id}`);
      return undefined;
    }
    const results = await this.db.select().from(restaurants).where(eq(restaurants.id, id)).limit(1);
    return results[0];
  }

  async getRestaurantsByUserId(userId: number): Promise<Restaurant[]> {
    if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
      console.error(`Invalid user ID for restaurants: ${userId}`);
      return [];
    }
    return await this.db.select().from(restaurants).where(eq(restaurants.userId, userId));
  }

  async createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant> {
    const results = await this.db.insert(restaurants).values(restaurant).returning();
    return results[0];
  }

  async updateRestaurant(id: number, restaurantData: Partial<InsertRestaurant>): Promise<Restaurant> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid restaurant ID for update: ${id}`);
      throw new Error('Invalid restaurant ID');
    }
    
    const results = await this.db.update(restaurants)
      .set(restaurantData)
      .where(eq(restaurants.id, id))
      .returning();
    
    if (results.length === 0) {
      throw new Error('Restaurant not found');
    }
    
    return results[0];
  }

  async deleteRestaurant(id: number): Promise<void> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid restaurant ID for delete: ${id}`);
      return; // Silently fail for delete operations
    }
    
    await this.db.delete(restaurants).where(eq(restaurants.id, id));
  }

  // Car methods
  async getCarById(id: number): Promise<Car | undefined> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid car ID: ${id}`);
      return undefined;
    }
    
    try {
      const results = await this.db.select().from(cars).where(eq(cars.id, id)).limit(1);
      return results[0];
    } catch (error) {
      console.error(`Error fetching car with ID ${id}:`, error);
      
      // Select only the fields we know exist for sure
      const safeFields = {
        id: cars.id,
        userId: cars.userId,
        make: cars.make,
        model: cars.model, 
        year: cars.year,
        description: cars.description,
        pricePerDay: cars.pricePerDay,
        features: cars.features,
        images: cars.images,
        averageRating: cars.averageRating,
        reviewCount: cars.reviewCount,
        createdAt: cars.createdAt,
        contactPhone: cars.contactPhone,
        contactEmail: cars.contactEmail,
        transmission: cars.transmission,
        fuelType: cars.fuelType,
        seats: cars.seats,
        isAvailable: cars.isAvailable,
      };
      
      try {
        const results = await this.db.select(safeFields).from(cars).where(eq(cars.id, id)).limit(1);
        if (results.length > 0) {
          return {
            ...results[0],
            city: '',
            country: '',
            location: null,
            availability: []
          } as Car;
        }
        return undefined;
      } catch (err) {
        console.error(`Fallback query failed for car with ID ${id}:`, err);
        return undefined;
      }
    }
  }

  async getCarsByUserId(userId: number): Promise<Car[]> {
    if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
      console.error(`Invalid user ID for cars: ${userId}`);
      return [];
    }
    
    try {
      return await this.db.select().from(cars).where(eq(cars.userId, userId));
    } catch (error) {
      console.error(`Error fetching cars for user ID ${userId}:`, error);
      
      // Select only the fields we know exist for sure
      const safeFields = {
        id: cars.id,
        userId: cars.userId,
        make: cars.make,
        model: cars.model, 
        year: cars.year,
        description: cars.description,
        pricePerDay: cars.pricePerDay,
        features: cars.features,
        images: cars.images,
        averageRating: cars.averageRating,
        reviewCount: cars.reviewCount,
        createdAt: cars.createdAt,
        contactPhone: cars.contactPhone,
        contactEmail: cars.contactEmail,
        transmission: cars.transmission,
        fuelType: cars.fuelType,
        seats: cars.seats,
        isAvailable: cars.isAvailable,
      };
      
      try {
        const results = await this.db.select(safeFields).from(cars).where(eq(cars.userId, userId));
        return results.map(car => ({
          ...car,
          city: '',
          country: '',
          location: null,
          availability: []
        } as Car));
      } catch (err) {
        console.error(`Fallback query failed for cars with user ID ${userId}:`, err);
        return [];
      }
    }
  }

  async createCar(car: InsertCar): Promise<Car> {
    const results = await this.db.insert(cars).values(car).returning();
    return results[0];
  }

  async updateCar(id: number, carData: Partial<InsertCar>): Promise<Car> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid car ID for update: ${id}`);
      throw new Error('Invalid car ID');
    }
    
    const results = await this.db.update(cars)
      .set(carData)
      .where(eq(cars.id, id))
      .returning();
    
    if (results.length === 0) {
      throw new Error('Car not found');
    }
    
    return results[0];
  }

  async deleteCar(id: number): Promise<void> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid car ID for delete: ${id}`);
      return; // Silently fail for delete operations
    }
    
    await this.db.delete(cars).where(eq(cars.id, id));
  }

  // Guide methods
  async getGuideById(id: number): Promise<Guide | undefined> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid guide ID: ${id}`);
      return undefined;
    }
    
    try {
      const results = await this.db.select().from(guides).where(eq(guides.id, id)).limit(1);
      return results[0];
    } catch (error) {
      console.error(`Error fetching guide with ID ${id}:`, error);
      
      // Select only the fields we know exist for sure
      const safeFields = {
        id: guides.id,
        userId: guides.userId,
        name: guides.name, 
        description: guides.description,
        languages: guides.languages,
        pricePerDay: guides.pricePerDay,
        images: guides.images,
        averageRating: guides.averageRating,
        reviewCount: guides.reviewCount,
        createdAt: guides.createdAt,
        contactPhone: guides.contactPhone,
        contactEmail: guides.contactEmail,
        specialties: guides.specialties,
        experience: guides.experience,
        isAvailable: guides.isAvailable,
      };
      
      try {
        const results = await this.db.select(safeFields).from(guides).where(eq(guides.id, id)).limit(1);
        if (results.length > 0) {
          return {
            ...results[0],
            city: '',
            country: '',
            availability: null
          } as Guide;
        }
        return undefined;
      } catch (err) {
        console.error(`Fallback query failed for guide with ID ${id}:`, err);
        return undefined;
      }
    }
  }

  async getGuidesByUserId(userId: number): Promise<Guide[]> {
    if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
      console.error(`Invalid user ID for guides: ${userId}`);
      return [];
    }
    
    try {
      return await this.db.select().from(guides).where(eq(guides.userId, userId));
    } catch (error) {
      console.error(`Error fetching guides for user ID ${userId}:`, error);
      
      // Select only the fields we know exist for sure
      const safeFields = {
        id: guides.id,
        userId: guides.userId,
        name: guides.name, 
        description: guides.description,
        languages: guides.languages,
        pricePerDay: guides.pricePerDay,
        images: guides.images,
        averageRating: guides.averageRating,
        reviewCount: guides.reviewCount,
        createdAt: guides.createdAt,
        contactPhone: guides.contactPhone,
        contactEmail: guides.contactEmail,
        specialties: guides.specialties,
        experience: guides.experience,
        isAvailable: guides.isAvailable,
      };
      
      try {
        const results = await this.db.select(safeFields).from(guides).where(eq(guides.userId, userId));
        return results.map(guide => ({
          ...guide,
          city: '',
          country: '',
          availability: null
        } as Guide));
      } catch (err) {
        console.error(`Fallback query failed for guides with user ID ${userId}:`, err);
        return [];
      }
    }
  }

  async createGuide(guide: InsertGuide): Promise<Guide> {
    const results = await this.db.insert(guides).values(guide).returning();
    return results[0];
  }

  async updateGuide(id: number, guideData: Partial<InsertGuide>): Promise<Guide> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid guide ID for update: ${id}`);
      throw new Error('Invalid guide ID');
    }
    
    const results = await this.db.update(guides)
      .set(guideData)
      .where(eq(guides.id, id))
      .returning();
    
    if (results.length === 0) {
      throw new Error('Guide not found');
    }
    
    return results[0];
  }

  async deleteGuide(id: number): Promise<void> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid guide ID for delete: ${id}`);
      return; // Silently fail for delete operations
    }
    
    await this.db.delete(guides).where(eq(guides.id, id));
  }

  // Travel Package methods
  async getTravelPackageById(id: number): Promise<TravelPackage | undefined> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid travel package ID: ${id}`);
      return undefined;
    }
    
    try {
      const results = await this.db.select().from(travelPackages).where(eq(travelPackages.id, id)).limit(1);
      return results[0];
    } catch (error) {
      console.error(`Error fetching travel package with ID ${id}:`, error);
      
      // Select only the fields we know exist for sure
      const safeFields = {
        id: travelPackages.id,
        userId: travelPackages.userId,
        name: travelPackages.name, 
        description: travelPackages.description,
        location: travelPackages.location,
        city: travelPackages.city,
        country: travelPackages.country,
        pricePerPerson: travelPackages.pricePerPerson,
        duration: travelPackages.duration,
        maxGroupSize: travelPackages.maxGroupSize,
        included: travelPackages.included,
        excluded: travelPackages.excluded,
        itinerary: travelPackages.itinerary,
        images: travelPackages.images,
        startDates: travelPackages.startDates,
        isAvailable: travelPackages.isAvailable,
        difficulty: travelPackages.difficulty,
        specialOffers: travelPackages.specialOffers,
        contactPhone: travelPackages.contactPhone,
        contactEmail: travelPackages.contactEmail,
        averageRating: travelPackages.averageRating,
        reviewCount: travelPackages.reviewCount,
        isApproved: travelPackages.isApproved,
        approvedBy: travelPackages.approvedBy,
        approvedAt: travelPackages.approvedAt,
        createdAt: travelPackages.createdAt
      };
      
      try {
        const results = await this.db.select(safeFields).from(travelPackages).where(eq(travelPackages.id, id)).limit(1);
        return results[0];
      } catch (err) {
        console.error(`Fallback query failed for travel package with ID ${id}:`, err);
        return undefined;
      }
    }
  }

  async getTravelPackagesByUserId(userId: number): Promise<TravelPackage[]> {
    if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
      console.error(`Invalid user ID for travel packages: ${userId}`);
      return [];
    }
    
    try {
      return await this.db.select().from(travelPackages).where(eq(travelPackages.userId, userId));
    } catch (error) {
      console.error(`Error fetching travel packages for user ID ${userId}:`, error);
      
      // Select only the fields we know exist for sure
      const safeFields = {
        id: travelPackages.id,
        userId: travelPackages.userId,
        name: travelPackages.name, 
        description: travelPackages.description,
        location: travelPackages.location,
        city: travelPackages.city,
        country: travelPackages.country,
        pricePerPerson: travelPackages.pricePerPerson,
        duration: travelPackages.duration,
        maxGroupSize: travelPackages.maxGroupSize,
        included: travelPackages.included,
        excluded: travelPackages.excluded,
        itinerary: travelPackages.itinerary,
        images: travelPackages.images,
        startDates: travelPackages.startDates,
        isAvailable: travelPackages.isAvailable,
        difficulty: travelPackages.difficulty,
        specialOffers: travelPackages.specialOffers,
        contactPhone: travelPackages.contactPhone,
        contactEmail: travelPackages.contactEmail,
        averageRating: travelPackages.averageRating,
        reviewCount: travelPackages.reviewCount,
        isApproved: travelPackages.isApproved,
        approvedBy: travelPackages.approvedBy,
        approvedAt: travelPackages.approvedAt,
        createdAt: travelPackages.createdAt
      };
      
      try {
        return await this.db.select(safeFields).from(travelPackages).where(eq(travelPackages.userId, userId));
      } catch (err) {
        console.error(`Fallback query failed for travel packages with user ID ${userId}:`, err);
        return [];
      }
    }
  }

  async getAllTravelPackages(): Promise<TravelPackage[]> {
    try {
      return await this.db.select().from(travelPackages);
    } catch (error) {
      console.error('Error fetching all travel packages:', error);
      
      // Select only the fields we know exist for sure
      const safeFields = {
        id: travelPackages.id,
        userId: travelPackages.userId,
        name: travelPackages.name, 
        description: travelPackages.description,
        location: travelPackages.location,
        city: travelPackages.city,
        country: travelPackages.country,
        pricePerPerson: travelPackages.pricePerPerson,
        duration: travelPackages.duration,
        maxGroupSize: travelPackages.maxGroupSize,
        included: travelPackages.included,
        excluded: travelPackages.excluded,
        itinerary: travelPackages.itinerary,
        images: travelPackages.images,
        startDates: travelPackages.startDates,
        isAvailable: travelPackages.isAvailable,
        difficulty: travelPackages.difficulty,
        specialOffers: travelPackages.specialOffers,
        contactPhone: travelPackages.contactPhone,
        contactEmail: travelPackages.contactEmail,
        averageRating: travelPackages.averageRating,
        reviewCount: travelPackages.reviewCount,
        isApproved: travelPackages.isApproved,
        approvedBy: travelPackages.approvedBy,
        approvedAt: travelPackages.approvedAt,
        createdAt: travelPackages.createdAt
      };
      
      try {
        return await this.db.select(safeFields).from(travelPackages);
      } catch (err) {
        console.error('Fallback query failed for all travel packages:', err);
        return [];
      }
    }
  }

  async createTravelPackage(travelPackage: InsertTravelPackage): Promise<TravelPackage> {
    const results = await this.db.insert(travelPackages).values(travelPackage).returning();
    return results[0];
  }

  async updateTravelPackage(id: number, travelPackageData: Partial<InsertTravelPackage>): Promise<TravelPackage> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid travel package ID for update: ${id}`);
      throw new Error('Invalid travel package ID');
    }
    
    const results = await this.db.update(travelPackages)
      .set(travelPackageData)
      .where(eq(travelPackages.id, id))
      .returning();
    
    if (results.length === 0) {
      throw new Error('Travel package not found');
    }
    
    return results[0];
  }

  async deleteTravelPackage(id: number): Promise<void> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid travel package ID for delete: ${id}`);
      return; // Silently fail for delete operations
    }
    
    await this.db.delete(travelPackages).where(eq(travelPackages.id, id));
  }

  // Booking methods
  async getBookingById(id: number): Promise<Booking | undefined> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid booking ID: ${id}`);
      return undefined;
    }
    const results = await this.db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    return results[0];
  }

  async getBookingsByUserId(userId: number): Promise<Booking[]> {
    if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
      console.error(`Invalid user ID for bookings: ${userId}`);
      return [];
    }
    return await this.db.select().from(bookings).where(eq(bookings.userId, userId));
  }

  async getConfirmedBookingsByUserId(userId: number, startDate?: Date): Promise<Booking[]> {
    if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
      console.error(`Invalid user ID for confirmed bookings: ${userId}`);
      return [];
    }
    
    // Base query filters by confirmed status and user ID (removed payment status requirement)
    let query = this.db.select()
      .from(bookings)
      .where(
        and(
          eq(bookings.userId, userId),
          eq(bookings.status, 'confirmed')
          // Removed payment status requirement to show all confirmed bookings
        )
      );
      
    // Apply date filter if provided
    if (startDate) {
      query = query.where(gte(bookings.createdAt, startDate));
    }
    
    const result = await query;
    
    // Log info about travel package bookings for debugging
    const travelPackageBookings = result.filter(b => 
      b.serviceType === 'package' || 
      b.serviceType === 'travelPackage' || 
      b.serviceType === 'travel_package' || 
      b.serviceType === 'travel package'
    );
    
    console.log(`Found ${travelPackageBookings.length} travel package bookings in database`);
    if (travelPackageBookings.length > 0) {
      console.log(`Service types: ${travelPackageBookings.map(b => b.serviceType).join(', ')}`);
    }
    
    return result;
  }

  async getBookingsByVendorId(vendorId: number): Promise<Booking[]> {
    if (typeof vendorId !== 'number' || isNaN(vendorId) || !Number.isInteger(vendorId)) {
      console.error(`Invalid vendor ID for bookings: ${vendorId}`);
      return [];
    }
    
    try {
      const bookingsResult = await this.db.select().from(bookings).where(eq(bookings.vendorId, vendorId));
      
      // Double-check that all bookings are actually for this vendor
      const validBookings = bookingsResult.filter(b => b.vendorId === vendorId);
      
      if (validBookings.length !== bookingsResult.length) {
        console.error(`WARNING: Filtered out ${bookingsResult.length - validBookings.length} bookings that didn't match vendor ${vendorId}`);
      }
      
      console.log(`Retrieved ${validBookings.length} bookings for vendor ${vendorId}`);
      return validBookings;
    } catch (error) {
      console.error(`Error fetching bookings for vendor ${vendorId}:`, error);
      return [];
    }
  }

  async getConfirmedBookingsByVendorId(vendorId: number, startDate?: Date): Promise<Booking[]> {
    if (typeof vendorId !== 'number' || isNaN(vendorId) || !Number.isInteger(vendorId)) {
      console.error(`Invalid vendor ID for confirmed bookings: ${vendorId}`);
      return [];
    }
    
    try {
      // Base query filters by confirmed status and vendor ID (removed payment status requirement)
      let query = this.db.select()
        .from(bookings)
        .where(
          and(
            eq(bookings.vendorId, vendorId),
            eq(bookings.status, 'confirmed')
            // Removed payment status requirement to show all confirmed bookings
          )
        );
        
      // Apply date filter if provided
      if (startDate) {
        query = query.where(gte(bookings.createdAt, startDate));
      }
      
      const bookingsResult = await query;
      
      // Double-check that all bookings are actually for this vendor
      const validBookings = bookingsResult.filter(b => b.vendorId === vendorId);
      
      if (validBookings.length !== bookingsResult.length) {
        console.error(`WARNING: Filtered out ${bookingsResult.length - validBookings.length} confirmed bookings that didn't match vendor ${vendorId}`);
      }
      
      // Log info about travel package bookings for debugging
      const travelPackageBookings = validBookings.filter(b => 
        b.serviceType === 'package' || 
        b.serviceType === 'travelPackage' || 
        b.serviceType === 'travel_package' || 
        b.serviceType === 'travel package'
      );
      
      console.log(`Found ${travelPackageBookings.length} travel package bookings for vendor ${vendorId} in database`);
      if (travelPackageBookings.length > 0) {
        console.log(`Service types: ${travelPackageBookings.map(b => b.serviceType).join(', ')}`);
      }
      
      console.log(`Retrieved ${validBookings.length} confirmed bookings for vendor ${vendorId}`);
      return validBookings;
    } catch (error) {
      console.error(`Error fetching confirmed bookings for vendor ${vendorId}:`, error);
      return [];
    }
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const results = await this.db.insert(bookings).values(booking).returning();
    return results[0];
  }

  async updateBooking(id: number, bookingData: Partial<InsertBooking>): Promise<Booking> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid booking ID for update: ${id}`);
      throw new Error('Invalid booking ID');
    }
    
    const results = await this.db.update(bookings)
      .set(bookingData)
      .where(eq(bookings.id, id))
      .returning();
    
    if (results.length === 0) {
      throw new Error('Booking not found');
    }
    
    return results[0];
  }

  async deleteBooking(id: number): Promise<void> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid booking ID for delete: ${id}`);
      return; // Silently fail for delete operations
    }
    
    await this.db.delete(bookings).where(eq(bookings.id, id));
  }
  
  async deleteAllBookings(): Promise<void> {
    try {
      console.log('Deleting all bookings from the database');
      await this.db.delete(bookings);
      console.log('All bookings have been deleted successfully');
      
      // Reset available status for all services
      console.log('Resetting availability for all services');
      
      // Reset room availability in hotels
      const allHotels = await this.db.select().from(hotels);
      for (const hotel of allHotels) {
        if (hotel.rooms && Array.isArray(hotel.rooms)) {
          const updatedRooms = hotel.rooms.map((room: any) => {
            return { ...room, available: true };
          });
          
          await this.db.update(hotels)
            .set({ rooms: updatedRooms })
            .where(eq(hotels.id, hotel.id));
        }
      }
      
      // Reset car availability
      await this.db.execute(`
        UPDATE cars SET is_available = true, availability = jsonb_set(
          COALESCE(availability, '[]'::jsonb),
          '{}'::text[],
          '[]'::jsonb
        )
      `);
      
      // Reset guide availability
      await this.db.execute(`
        UPDATE guides SET is_available = true, availability = jsonb_set(
          COALESCE(availability, '[]'::jsonb),
          '{}'::text[],
          '[]'::jsonb
        )
      `);
      
      console.log('All service availabilities have been reset');
    } catch (error) {
      console.error('Error deleting all bookings:', error);
      throw error;
    }
  }
  
  async getUserBookedServices(userId: number): Promise<{
    hotels: any[],
    cars: any[],
    guides: any[],
    restaurants: any[],
    packages: any[]
  }> {
    if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
      console.error(`Invalid user ID for booked services: ${userId}`);
      return {
        hotels: [],
        cars: [],
        guides: [],
        restaurants: [],
        packages: []
      };
    }
    
    try {
      console.log(`Getting booked services for user ID: ${userId}`);
      
      // Get all user's bookings with status 'confirmed' and payment status 'paid'
      const userBookings = await this.db.select()
        .from(bookings)
        .where(and(
          eq(bookings.userId, userId),
          eq(bookings.status, 'confirmed'),
          eq(bookings.paymentStatus, 'paid')
        ));
      
      const hotelBookings = userBookings.filter(booking => booking.serviceType === 'hotel');
      const carBookings = userBookings.filter(booking => booking.serviceType === 'car');
      const guideBookings = userBookings.filter(booking => booking.serviceType === 'guide');
      const restaurantBookings = userBookings.filter(booking => booking.serviceType === 'restaurant');
      const packageBookings = userBookings.filter(booking => {
        return booking.serviceType === 'package' || 
               booking.serviceType === 'travelPackage' || 
               booking.serviceType === 'travel_package' ||
               booking.serviceType === 'travel package';
      });
      
      // Fetch the actual service details for each booking
      const hotelDetails = await Promise.all(
        hotelBookings.map(async booking => {
          const hotel = await this.getHotelById(booking.serviceId);
          if (hotel) {
            // Get the booked room details
            let roomDescription = "";
            let roomType = "";
            let roomCapacity = 0;
            let roomPrice = 0;
            
            // Try to get room details both ways: from room_no and from roomIndex if available
            if (booking.roomIndex !== null && typeof hotel.rooms === 'object' && Array.isArray(hotel.rooms)) {
              const rooms = hotel.rooms;
              if (rooms.length > booking.roomIndex) {
                const room = rooms[booking.roomIndex];
                roomDescription = room.description || "";
                roomType = room.type || "";
                roomCapacity = room.capacity || 2;
                roomPrice = room.price || room.pricePerNight || 0;
              }
            }
            
            // Get the vendor details
            let vendor = null;
            try {
              vendor = await this.getUser(hotel.userId);
            } catch (err) {
              console.error(`Error fetching vendor for hotel ${hotel.id}:`, err);
            }
            
            return {
              ...hotel,
              bookingId: booking.id,
              startDate: booking.startDate,
              endDate: booking.endDate,
              amount: booking.amount,
              status: booking.status,
              paymentStatus: booking.paymentStatus,
              // Add room details - use room_no directly for room name
              roomDetails: {
                name: booking.room_No || "Room", // Use room_no directly as room name
                description: roomDescription,
                type: roomType,
                capacity: roomCapacity,
                price: roomPrice
              },
              // Add vendor details
              vendorName: vendor ? (vendor.name || vendor.company_name || vendor.username) : "Unknown Vendor"
            };
          }
          return null;
        })
      );
      
      const carDetails = await Promise.all(
        carBookings.map(async booking => {
          const car = await this.getCarById(booking.serviceId);
          if (car) {
            // Get the vendor details
            let vendor = null;
            try {
              vendor = await this.getUser(car.userId);
            } catch (err) {
              console.error(`Error fetching vendor for car ${car.id}:`, err);
            }
            
            return {
              ...car,
              bookingId: booking.id,
              startDate: booking.startDate,
              endDate: booking.endDate,
              amount: booking.amount,
              status: booking.status,
              paymentStatus: booking.paymentStatus,
              // Add vendor details
              vendorName: vendor ? (vendor.name || vendor.company_name || vendor.username) : "Unknown Vendor",
              // Display car details in a better format
              displayName: `${car.make} ${car.model} (${car.year})`,
              locationDescription: car.location || `${car.city || ''}, ${car.country || ''}`.trim() || 'Location not available'
            };
          }
          return null;
        })
      );
      
      const guideDetails = await Promise.all(
        guideBookings.map(async booking => {
          const guide = await this.getGuideById(booking.serviceId);
          if (guide) {
            // Get the vendor details
            let vendor = null;
            try {
              vendor = await this.getUser(guide.userId);
            } catch (err) {
              console.error(`Error fetching vendor for guide ${guide.id}:`, err);
            }
            
            // Format languages and expertise for better display
            let languagesFormatted = "Not specified";
            let expertiseFormatted = "Not specified";
            
            if (guide.languages && typeof guide.languages === 'object') {
              try {
                if (Array.isArray(guide.languages)) {
                  languagesFormatted = guide.languages.join(", ");
                } else {
                  languagesFormatted = JSON.stringify(guide.languages);
                }
              } catch (err) {
                console.error("Error formatting languages:", err);
              }
            }
            
            if (guide.expertise && typeof guide.expertise === 'object') {
              try {
                if (Array.isArray(guide.expertise)) {
                  expertiseFormatted = guide.expertise.join(", ");
                } else {
                  expertiseFormatted = JSON.stringify(guide.expertise);
                }
              } catch (err) {
                console.error("Error formatting expertise:", err);
              }
            }
            
            return {
              ...guide,
              bookingId: booking.id,
              startDate: booking.startDate,
              endDate: booking.endDate,
              amount: booking.amount,
              status: booking.status,
              paymentStatus: booking.paymentStatus,
              // Add vendor details
              vendorName: vendor ? (vendor.name || vendor.company_name || vendor.username) : "Unknown Vendor",
              // More readable formatting
              languagesFormatted,
              expertiseFormatted,
              experienceFormatted: guide.experience ? `${guide.experience} years` : "Experience not specified"
            };
          }
          return null;
        })
      );
      
      const restaurantDetails = await Promise.all(
        restaurantBookings.map(async booking => {
          const restaurant = await this.getRestaurantById(booking.serviceId);
          if (restaurant) {
            // Get the vendor details
            let vendor = null;
            try {
              vendor = await this.getUser(restaurant.userId);
            } catch (err) {
              console.error(`Error fetching vendor for restaurant ${restaurant.id}:`, err);
            }
            
            // Format menu items for better display
            let menuItemsFormatted = "Menu not available";
            let openingHoursFormatted = "Hours not specified";
            
            if (restaurant.menuItems && typeof restaurant.menuItems === 'object') {
              try {
                if (Array.isArray(restaurant.menuItems)) {
                  menuItemsFormatted = restaurant.menuItems.map(item => 
                    typeof item === 'object' ? `${item.name}: ${item.price}` : item
                  ).join(", ");
                } else {
                  menuItemsFormatted = JSON.stringify(restaurant.menuItems);
                }
              } catch (err) {
                console.error("Error formatting menu items:", err);
              }
            }
            
            if (restaurant.openingHours && typeof restaurant.openingHours === 'object') {
              try {
                if (Array.isArray(restaurant.openingHours)) {
                  openingHoursFormatted = restaurant.openingHours.join(", ");
                } else if (typeof restaurant.openingHours === 'object') {
                  openingHoursFormatted = Object.entries(restaurant.openingHours)
                    .map(([day, hours]) => `${day}: ${hours}`)
                    .join(", ");
                } else {
                  openingHoursFormatted = JSON.stringify(restaurant.openingHours);
                }
              } catch (err) {
                console.error("Error formatting opening hours:", err);
              }
            }
            
            // Format the booked menu items from the booking.menu field
            let bookedMenuItems = [];
            let menuDataParsed = null;
            if (booking.menu) {
              try {
                // Parse the menu data if it's a string
                let menuData = booking.menu;
                if (typeof menuData === 'string') {
                  try {
                    menuData = JSON.parse(menuData);
                  } catch (err) {
                    console.error("Error parsing menu string:", err);
                  }
                }
                
                // Save parsed menu data for later use
                menuDataParsed = menuData;
                
                // Handle the specific menu data format
                // Menu has format: { items: [{itemId: string, quantity: number}], estimatedTotal: number }
                if (menuData.items && Array.isArray(menuData.items)) {
                  bookedMenuItems = menuData.items.map(item => {
                    return {
                      name: item.itemId || "Unknown Item",
                      quantity: item.quantity || 1
                    };
                  });
                } else if (Array.isArray(menuData)) {
                  // Fallback for array format
                  bookedMenuItems = menuData.map(item => {
                    if (typeof item === 'string') {
                      return { name: item, quantity: 1 };
                    }
                    return {
                      name: item.name || item.itemName || item.itemId || "Unknown Item",
                      quantity: item.quantity || item.qty || 1
                    };
                  });
                } else if (typeof menuData === 'object' && menuData !== null) {
                  // Fallback for other formats
                  bookedMenuItems = Object.entries(menuData)
                    .filter(([key]) => key !== 'estimatedTotal')
                    .map(([key, value]) => {
                      if (key === 'items') return null; // Skip items key as we've already processed it
                      return {
                        name: key,
                        quantity: typeof value === 'number' ? value : 1
                      };
                    })
                    .filter(Boolean);
                }
              } catch (err) {
                console.error("Error processing booked menu items:", err);
              }
            }
            
            return {
              ...restaurant,
              bookingId: booking.id,
              startDate: booking.startDate,
              endDate: booking.endDate,
              amount: booking.amount,
              status: booking.status,
              paymentStatus: booking.paymentStatus,
              // Add vendor details
              vendorName: vendor ? (vendor.name || vendor.company_name || vendor.username) : "Unknown Vendor",
              // More readable formatting
              menuItemsFormatted,
              openingHoursFormatted,
              cuisineFormatted: restaurant.cuisine ? 
                (Array.isArray(restaurant.cuisine) ? restaurant.cuisine.join(", ") : restaurant.cuisine) : 
                "Cuisine not specified",
              locationFormatted: `${restaurant.address || ''}, ${restaurant.city || ''}, ${restaurant.country || ''}`.replace(/^, |, $/g, ''),
              // Add booked menu items
              bookedMenu: bookedMenuItems,
              estimatedTotal: menuDataParsed?.estimatedTotal || null,
              hasBookedMenu: bookedMenuItems.length > 0
            };
          }
          return null;
        })
      );
      
      const packageDetails = await Promise.all(
        packageBookings.map(async booking => {
          const travelPackage = await this.getTravelPackageById(booking.serviceId);
          if (travelPackage) {
            // Get the vendor details
            let vendor = null;
            try {
              vendor = await this.getUser(travelPackage.userId);
            } catch (err) {
              console.error(`Error fetching vendor for travel package ${travelPackage.id}:`, err);
            }
            
            // Format included and excluded services for better display
            let includedFormatted = "No inclusions specified";
            let excludedFormatted = "No exclusions specified";
            let itineraryFormatted = "Itinerary not available";
            
            if (travelPackage.included && typeof travelPackage.included === 'object') {
              try {
                if (Array.isArray(travelPackage.included)) {
                  includedFormatted = travelPackage.included.join(", ");
                } else {
                  includedFormatted = JSON.stringify(travelPackage.included);
                }
              } catch (err) {
                console.error("Error formatting included services:", err);
              }
            }
            
            if (travelPackage.excluded && typeof travelPackage.excluded === 'object') {
              try {
                if (Array.isArray(travelPackage.excluded)) {
                  excludedFormatted = travelPackage.excluded.join(", ");
                } else {
                  excludedFormatted = JSON.stringify(travelPackage.excluded);
                }
              } catch (err) {
                console.error("Error formatting excluded services:", err);
              }
            }
            
            if (travelPackage.itinerary && typeof travelPackage.itinerary === 'object') {
              try {
                if (Array.isArray(travelPackage.itinerary)) {
                  itineraryFormatted = travelPackage.itinerary.map((day, index) => {
                    if (typeof day === 'object' && day !== null) {
                      return `Day ${index + 1}: ${day.title} - ${day.description}`;
                    } else {
                      return `Day ${index + 1}: ${day}`;
                    }
                  }).join("\n");
                } else {
                  itineraryFormatted = JSON.stringify(travelPackage.itinerary);
                }
              } catch (err) {
                console.error("Error formatting itinerary:", err);
              }
            }
            
            // Calculate duration from booking dates
            const startDate = new Date(booking.startDate);
            const endDate = new Date(booking.endDate);
            const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
            
            return {
              ...travelPackage,
              bookingId: booking.id,
              startDate: booking.startDate,
              endDate: booking.endDate,
              amount: booking.amount,
              status: booking.status,
              paymentStatus: booking.paymentStatus,
              // Add vendor details
              vendorName: vendor ? (vendor.name || vendor.company_name || vendor.username) : "Unknown Vendor",
              // More readable formatting
              includedFormatted,
              excludedFormatted,
              itineraryFormatted,
              durationDays: days,
              locationFormatted: `${travelPackage.city || ''}, ${travelPackage.country || ''}`.replace(/^, |, $/g, ''),
              priceFormatted: travelPackage.price ? `$${travelPackage.price}` : "Price not specified"
            };
          }
          return null;
        })
      );
      
      return {
        hotels: hotelDetails.filter(Boolean),
        cars: carDetails.filter(Boolean),
        guides: guideDetails.filter(Boolean),
        restaurants: restaurantDetails.filter(Boolean),
        packages: packageDetails.filter(Boolean)
      };
    } catch (error) {
      console.error('Error fetching user booked services:', error);
      return {
        hotels: [],
        cars: [],
        guides: [],
        restaurants: [],
        packages: []
      };
    }
  }
  
  async getBookingsByVendorId(vendorId: number): Promise<Booking[]> {
    if (typeof vendorId !== 'number' || isNaN(vendorId) || !Number.isInteger(vendorId)) {
      console.error(`Invalid vendor ID for bookings: ${vendorId}`);
      return [];
    }
    
    try {
      const bookingsResult = await this.db.select().from(bookings).where(eq(bookings.vendorId, vendorId));
      
      // Double-check that all bookings are actually for this vendor
      const validBookings = bookingsResult.filter(b => b.vendorId === vendorId);
      
      if (validBookings.length !== bookingsResult.length) {
        console.error(`WARNING: Filtered out ${bookingsResult.length - validBookings.length} bookings that didn't match vendor ${vendorId}`);
      }
      
      console.log(`Retrieved ${validBookings.length} bookings for vendor ${vendorId}`);
      return validBookings;
    } catch (error) {
      console.error(`Error fetching bookings for vendor ${vendorId}:`, error);
      return [];
    }
  }
  
  // Get all methods for service types
  async getAllHotels(): Promise<Hotel[]> {
    const results = await this.db.select().from(hotels);
    return results.map(hotel => this.transformRooms(hotel));
  }
  
  async getAllRestaurants(): Promise<Restaurant[]> {
    return await this.db.select().from(restaurants);
  }
  
  async getAllCars(): Promise<Car[]> {
    try {
      return await this.db.select().from(cars);
    } catch (error) {
      console.error('Error fetching all cars:', error);
      
      // Select only the fields we know exist for sure
      const safeFields = {
        id: cars.id,
        userId: cars.userId,
        make: cars.make,
        model: cars.model, 
        year: cars.year,
        description: cars.description,
        pricePerDay: cars.pricePerDay,
        features: cars.features,
        images: cars.images,
        averageRating: cars.averageRating,
        reviewCount: cars.reviewCount,
        createdAt: cars.createdAt,
        contactPhone: cars.contactPhone,
        contactEmail: cars.contactEmail,
        transmission: cars.transmission,
        fuelType: cars.fuelType,
        seats: cars.seats,
        isAvailable: cars.isAvailable,
        availability: cars.availability,
      };
      
      try {
        // Try with city, country, and location which were just added
        return await this.db.select({
          ...safeFields,
          city: cars.city,
          country: cars.country,
          location: cars.location,
        }).from(cars);
      } catch (err) {
        console.error('Fallback without location fields:', err);
        // Return without the newly added fields if they cause errors
        return await this.db.select(safeFields).from(cars)
          .then(results => results.map(car => ({
            ...car,
            city: '',
            country: '',
            location: null,
          } as Car)));
      }
    }
  }
  
  async getAllGuides(): Promise<Guide[]> {
    try {
      return await this.db.select().from(guides);
    } catch (error) {
      console.error('Error fetching all guides:', error);
      
      // Select only the fields we know exist for sure
      const safeFields = {
        id: guides.id,
        userId: guides.userId,
        name: guides.name, 
        description: guides.description,
        languages: guides.languages,
        pricePerDay: guides.pricePerDay,
        images: guides.images,
        averageRating: guides.averageRating,
        reviewCount: guides.reviewCount,
        createdAt: guides.createdAt,
        contactPhone: guides.contactPhone,
        contactEmail: guides.contactEmail,
        specialties: guides.specialties,
        experience: guides.experience,
        isAvailable: guides.isAvailable,
      };
      
      try {
        // Try with city, country, and other fields which were just added
        return await this.db.select({
          ...safeFields,
          city: guides.city,
          country: guides.country,
          availability: guides.availability,
        }).from(guides);
      } catch (err) {
        console.error('Fallback without location fields:', err);
        // Return without the newly added fields if they cause errors
        return await this.db.select(safeFields).from(guides)
          .then(results => results.map(guide => ({
            ...guide,
            city: '',
            country: '',
            availability: null,
          } as Guide)));
      }
    }
  }
  
  // Review methods
  async getReviewById(id: number): Promise<Review | undefined> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid review ID: ${id}`);
      return undefined;
    }
    const results = await this.db.select().from(reviews).where(eq(reviews.id, id)).limit(1);
    return results[0];
  }
  
  async getReviewsByUserId(userId: number): Promise<Review[]> {
    if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
      console.error(`Invalid user ID for reviews: ${userId}`);
      return [];
    }
    return await this.db.select().from(reviews).where(eq(reviews.userId, userId));
  }
  
  async getReviewsByServiceTypeAndId(serviceType: string, serviceId: number): Promise<Review[]> {
    if (typeof serviceId !== 'number' || isNaN(serviceId) || !Number.isInteger(serviceId)) {
      console.error(`Invalid service ID for reviews: ${serviceId}`);
      return [];
    }
    
    return await this.db.select().from(reviews)
      .where(and(
        eq(reviews.serviceType, serviceType),
        eq(reviews.serviceId, serviceId)
      ));
  }
  
  async createReview(review: InsertReview): Promise<Review> {
    // Validate service ID
    if (typeof review.serviceId !== 'number' || isNaN(review.serviceId) || !Number.isInteger(review.serviceId)) {
      console.error(`Invalid service ID in review: ${review.serviceId}`);
      throw new Error('Invalid service ID');
    }
    
    const results = await this.db.insert(reviews).values(review).returning();
    return results[0];
  }
  
  async updateReview(id: number, reviewData: Partial<InsertReview>): Promise<Review> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid review ID for update: ${id}`);
      throw new Error('Invalid review ID');
    }
    
    // Validate service ID if it's being updated
    if (reviewData.serviceId !== undefined && 
        (typeof reviewData.serviceId !== 'number' || isNaN(reviewData.serviceId) || !Number.isInteger(reviewData.serviceId))) {
      console.error(`Invalid service ID in review update: ${reviewData.serviceId}`);
      throw new Error('Invalid service ID');
    }
    
    const results = await this.db.update(reviews)
      .set(reviewData)
      .where(eq(reviews.id, id))
      .returning();
    
    if (results.length === 0) {
      throw new Error('Review not found');
    }
    
    return results[0];
  }
  
  async deleteReview(id: number): Promise<void> {
    if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
      console.error(`Invalid review ID for delete: ${id}`);
      return; // Silently fail for delete operations
    }
    
    await this.db.delete(reviews).where(eq(reviews.id, id));
  }
  
  // Notification methods
  async getNotificationById(id: number): Promise<Notification | undefined> {
    try {
      if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
        console.error(`Invalid notification ID: ${id}`);
        return undefined;
      }
      
      const results = await this.db.select().from(notifications).where(eq(notifications.id, id)).limit(1);
      return results[0];
    } catch (error) {
      console.error("Error getting notification by ID:", error);
      return undefined;
    }
  }
  
  async getNotificationsByUserId(userId: number): Promise<Notification[]> {
    try {
      if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
        console.error(`Invalid user ID for notifications: ${userId}`);
        return [];
      }
      
      return await this.db.select().from(notifications).where(eq(notifications.userId, userId));
    } catch (error) {
      console.error("Error getting notifications:", error);
      return [];
    }
  }
  
  async getUnreadNotificationCount(userId: number): Promise<number> {
    try {
      if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
        console.error(`Invalid user ID for notification count: ${userId}`);
        return 0;
      }
      
      const result = await this.db.select({ count: count() })
        .from(notifications)
        .where(and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        ));
      return result[0]?.count || 0;
    } catch (error) {
      console.error("Error getting unread notification count:", error);
      return 0;
    }
  }
  
  async createNotification(notification: InsertNotification): Promise<Notification> {
    try {
      const results = await this.db.insert(notifications).values(notification).returning();
      return results[0];
    } catch (error) {
      console.error("Error creating notification:", error);
      // Return a minimal notification object
      return {
        id: 0,
        userId: notification.userId,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        relatedId: notification.relatedId || 0,
        isRead: false,
        createdAt: new Date(),
      };
    }
  }
  
  async markNotificationAsRead(id: number): Promise<Notification> {
    try {
      if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
        console.error(`Invalid notification ID for marking as read: ${id}`);
        // Return a minimal notification object
        return {
          id: 0,
          userId: 0,
          title: "",
          message: "",
          type: "",
          relatedId: 0,
          isRead: true,
          createdAt: new Date(),
        };
      }
      
      const results = await this.db.update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.id, id))
        .returning();
      
      if (results.length === 0) {
        throw new Error('Notification not found');
      }
      
      return results[0];
    } catch (error) {
      console.error("Error marking notification as read:", error);
      // Return a minimal notification object
      return {
        id: id,
        userId: 0,
        title: "",
        message: "",
        type: "",
        relatedId: 0,
        isRead: true,
        createdAt: new Date(),
      };
    }
  }
  
  async markAllNotificationsAsRead(userId: number): Promise<void> {
    try {
      if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
        console.error(`Invalid user ID for marking all notifications as read: ${userId}`);
        return;
      }
      
      await this.db.update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.userId, userId));
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      // Silently fail - no need to throw an error
    }
  }
  
  async deleteNotification(id: number): Promise<void> {
    try {
      if (typeof id !== 'number' || isNaN(id) || !Number.isInteger(id)) {
        console.error(`Invalid notification ID for delete: ${id}`);
        return;
      }
      
      await this.db.delete(notifications).where(eq(notifications.id, id));
    } catch (error) {
      console.error("Error deleting notification:", error);
      // Silently fail - no need to throw an error
    }
  }

  // User Activity Log methods
  async createUserActivity(log: InsertUserActivityLog): Promise<UserActivityLog> {
    try {
      const result = await this.db.insert(userActivityLogs).values(log).returning();
      return result[0];
    } catch (error) {
      console.error("Error creating user activity log:", error);
      throw error;
    }
  }

  async getUserActivity(userId: number, limit?: number): Promise<UserActivityLog[]> {
    try {
      if (typeof userId !== 'number' || isNaN(userId) || !Number.isInteger(userId)) {
        console.error(`Invalid user ID for activity logs: ${userId}`);
        return [];
      }

      const query = this.db.select()
        .from(userActivityLogs)
        .where(eq(userActivityLogs.userId, userId))
        .orderBy(desc(userActivityLogs.createdAt));
      
      if (limit) {
        query.limit(limit);
      }
      
      return await query;
    } catch (error) {
      console.error("Error getting user activity:", error);
      return [];
    }
  }

  async getRecentUserActivity(limit?: number): Promise<UserActivityLog[]> {
    try {
      const query = this.db.select()
        .from(userActivityLogs)
        .orderBy(desc(userActivityLogs.createdAt));
      
      if (limit) {
        query.limit(limit);
      }
      
      return await query;
    } catch (error) {
      console.error("Error getting recent user activity:", error);
      return [];
    }
  }

  async getUsersByLastLogin(days: number): Promise<User[]> {
    try {
      const now = new Date();
      const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
      
      // Find users who have logged in within the specified days
      return await this.db.select()
        .from(users)
        .where(
          users.last_login >= cutoffDate
        );
    } catch (error) {
      console.error("Error getting users by last login:", error);
      return [];
    }
  }

  async getActiveUsers(): Promise<User[]> {
    try {
      // Get users with status 'online' or is_active=true
      return await this.db.select()
        .from(users)
        .where(
          eq(users.status, 'online') || eq(users.is_active, true)
        );
    } catch (error) {
      console.error("Error getting active users:", error);
      return [];
    }
  }
  
  async getAllUsers(): Promise<User[]> {
    try {
      const usersData = await this.db.select().from(users);
      return usersData;
    } catch (error) {
      console.error("Error getting all users:", error);
      return [];
    }
  }
  
  async getUsersByType(userType: string): Promise<User[]> {
    try {
      const usersData = await this.db.select().from(users)
        .where(eq(users.user_type, userType));
      return usersData;
    } catch (error) {
      console.error(`Error getting users by type ${userType}:`, error);
      return [];
    }
  }
  
  async approveUser(userId: number, adminId: number): Promise<User> {
    // Get the user first
    const userData = await this.getUser(userId);
    if (!userData) {
      throw new Error('User not found');
    }
    
    // Update the user
    await this.db.update(users)
      .set({ 
        is_approved: true
      })
      .where(eq(users.id, userId));
    
    // Return the updated user
    const updatedUser = await this.getUser(userId);
    if (!updatedUser) {
      throw new Error('Failed to fetch updated user');
    }
    
    return updatedUser;
  }
  
  async suspendUser(userId: number, adminId: number): Promise<User> {
    // Get the user first
    const userData = await this.getUser(userId);
    if (!userData) {
      throw new Error('User not found');
    }
    
    // Update the user
    await this.db.update(users)
      .set({ 
        is_active: false,
        status: 'offline'
      })
      .where(eq(users.id, userId));
    
    // Return the updated user
    const updatedUser = await this.getUser(userId);
    if (!updatedUser) {
      throw new Error('Failed to fetch updated user');
    }
    
    return updatedUser;
  }
  
  async deleteUser(userId: number): Promise<void> {
    // Check if user exists
    const userData = await this.getUser(userId);
    if (!userData) {
      throw new Error('User not found');
    }
    
    // Delete the user
    await this.db.delete(users)
      .where(eq(users.id, userId));
  }
  
  async resetUserPassword(userId: number, newPassword: string): Promise<void> {
    // Check if user exists
    const userData = await this.getUser(userId);
    if (!userData) {
      throw new Error('User not found');
    }
    
    // Update password
    await this.db.update(users)
      .set({ password: newPassword })
      .where(eq(users.id, userId));
  }

  async getAdminActivityLogs(limit?: number): Promise<any[]> {
    try {
      // Use user activity logs instead of a separate admin logs
      const query = this.db.select()
        .from(userActivityLogs)
        .orderBy(desc(userActivityLogs.createdAt));
      
      if (limit) {
        query.limit(limit);
      }
      
      return await query;
    } catch (error) {
      console.error("Error getting admin activity logs:", error);
      return [];
    }
  }

  async getEventById(id: number): Promise<Event | undefined> {
    try {
      const results = await this.db.select().from(events).where(eq(events.id, id)).limit(1);
      return results[0];
    } catch (error) {
      console.error("Error getting event by ID:", error);
      return undefined;
    }
  }
  
  async getAllEvents(): Promise<Event[]> {
    try {
      return await this.db.select().from(events);
    } catch (error) {
      console.error("Error getting all events:", error);
      return [];
    }
  }
  
  async getPublishedEvents(): Promise<Event[]> {
    try {
      return await this.db.select().from(events).where(eq(events.isPublished, true));
    } catch (error) {
      console.error("Error getting published events:", error);
      return [];
    }
  }
  
  async getEventsByLocation(city: string, country: string): Promise<Event[]> {
    try {
      return await this.db.select().from(events)
        .where(and(
          eq(events.city, city),
          eq(events.country, country),
          eq(events.isPublished, true)
        ));
    } catch (error) {
      console.error("Error getting events by location:", error);
      return [];
    }
  }
  
  async createEvent(event: InsertEvent): Promise<Event> {
    try {
      const [result] = await this.db.insert(events).values(event).returning();
      return result;
    } catch (error) {
      console.error("Error creating event:", error);
      throw error;
    }
  }
  
  async updateEvent(id: number, eventData: Partial<Event>): Promise<Event> {
    try {
      // Remove id from update data if it's included
      const { id: _, ...updateData } = eventData;
      
      const [result] = await this.db.update(events)
        .set(updateData)
        .where(eq(events.id, id))
        .returning();
        
      if (!result) {
        throw new Error('Event not found');
      }
      
      return result;
    } catch (error) {
      console.error("Error updating event:", error);
      throw error;
    }
  }
  
  async deleteEvent(id: number): Promise<void> {
    try {
      await this.db.delete(events).where(eq(events.id, id));
    } catch (error) {
      console.error("Error deleting event:", error);
      throw error;
    }
  }
  
  async getUpdateById(id: number): Promise<Update | undefined> {
    try {
      const results = await this.db.select().from(updates).where(eq(updates.id, id)).limit(1);
      return results[0];
    } catch (error) {
      console.error("Error getting update by ID:", error);
      return undefined;
    }
  }
  
  async getAllUpdates(): Promise<Update[]> {
    try {
      return await this.db.select().from(updates);
    } catch (error) {
      console.error("Error getting all updates:", error);
      return [];
    }
  }
  
  async getPublishedUpdates(): Promise<Update[]> {
    try {
      return await this.db.select().from(updates).where(eq(updates.isPublished, true));
    } catch (error) {
      console.error("Error getting published updates:", error);
      return [];
    }
  }
  
  async createUpdate(update: InsertUpdate): Promise<Update> {
    try {
      const [result] = await this.db.insert(updates).values(update).returning();
      return result;
    } catch (error) {
      console.error("Error creating update:", error);
      throw error;
    }
  }
  
  async updateUpdate(id: number, updateData: Partial<Update>): Promise<Update> {
    try {
      // Remove id from update data if it's included
      const { id: _, ...data } = updateData;
      
      const [result] = await this.db.update(updates)
        .set(data)
        .where(eq(updates.id, id))
        .returning();
        
      if (!result) {
        throw new Error('Update not found');
      }
      
      return result;
    } catch (error) {
      console.error("Error updating update record:", error);
      throw error;
    }
  }
  
  async deleteUpdate(id: number): Promise<void> {
    try {
      await this.db.delete(updates).where(eq(updates.id, id));
    } catch (error) {
      console.error("Error deleting update:", error);
      throw error;
    }
  }

  // Admin service management
  async getPendingServices(): Promise<{ hotels: Hotel[], restaurants: Restaurant[], cars: Car[], guides: Guide[] }> {
    try {
      // Get pending hotels
      const pendingHotels = await this.db.select()
        .from(hotels)
        .where(eq(hotels.isApproved, false));
      
      // Get pending restaurants
      const pendingRestaurants = await this.db.select()
        .from(restaurants)
        .where(eq(restaurants.isApproved, false));
      
      // Get pending cars
      const pendingCars = await this.db.select()
        .from(cars)
        .where(eq(cars.isApproved, false));
      
      // Get pending guides
      const pendingGuides = await this.db.select()
        .from(guides)
        .where(eq(guides.isApproved, false));
      
      return {
        hotels: pendingHotels,
        restaurants: pendingRestaurants,
        cars: pendingCars,
        guides: pendingGuides
      };
    } catch (error) {
      console.error("Error getting pending services:", error);
      return { hotels: [], restaurants: [], cars: [], guides: [] };
    }
  }
  
  async approveService(serviceType: string, serviceId: number, adminId: number): Promise<any> {
    try {
      const now = new Date();
      
      switch (serviceType) {
        case 'hotel': {
          const [hotel] = await this.db.update(hotels)
            .set({
              isApproved: true,
              approvedBy: adminId,
              approvedAt: now
            })
            .where(eq(hotels.id, serviceId))
            .returning();
          
          return hotel;
        }
        case 'restaurant': {
          const [restaurant] = await this.db.update(restaurants)
            .set({
              isApproved: true,
              approvedBy: adminId,
              approvedAt: now
            })
            .where(eq(restaurants.id, serviceId))
            .returning();
          
          return restaurant;
        }
        case 'car': {
          const [car] = await this.db.update(cars)
            .set({
              isApproved: true,
              approvedBy: adminId,
              approvedAt: now
            })
            .where(eq(cars.id, serviceId))
            .returning();
          
          return car;
        }
        case 'guide': {
          const [guide] = await this.db.update(guides)
            .set({
              isApproved: true,
              approvedBy: adminId,
              approvedAt: now
            })
            .where(eq(guides.id, serviceId))
            .returning();
          
          return guide;
        }
        default:
          throw new Error(`Unknown service type: ${serviceType}`);
      }
    } catch (error) {
      console.error(`Error approving ${serviceType} with ID ${serviceId}:`, error);
      throw error;
    }
  }
  
  async rejectService(serviceType: string, serviceId: number, adminId: number): Promise<void> {
    try {
      switch (serviceType) {
        case 'hotel':
          await this.deleteHotel(serviceId);
          break;
        case 'restaurant':
          await this.deleteRestaurant(serviceId);
          break;
        case 'car':
          await this.deleteCar(serviceId);
          break;
        case 'guide':
          await this.deleteGuide(serviceId);
          break;
        default:
          throw new Error(`Unknown service type: ${serviceType}`);
      }
    } catch (error) {
      console.error(`Error rejecting ${serviceType} with ID ${serviceId}:`, error);
      throw error;
    }
  }
  
  // Admin booking management
  async getAllBookings(): Promise<Booking[]> {
    try {
      return await this.db.select().from(bookings);
    } catch (error) {
      console.error("Error getting all bookings:", error);
      return [];
    }
  }
  
  async getBookingsByStatus(status: string): Promise<Booking[]> {
    try {
      return await this.db.select()
        .from(bookings)
        .where(eq(bookings.status, status));
    } catch (error) {
      console.error(`Error getting bookings with status ${status}:`, error);
      return [];
    }
  }
  
  async getBookingsByPaymentStatus(paymentStatus: string): Promise<Booking[]> {
    try {
      return await this.db.select()
        .from(bookings)
        .where(eq(bookings.paymentStatus, paymentStatus));
    } catch (error) {
      console.error('Error fetching bookings by payment status:', error);
      return [];
    }
  }
  
  async updateBookingPaymentStatus(id: number, paymentStatus: string): Promise<Booking> {
    try {
      const now = new Date();
      const [booking] = await this.db.update(bookings)
        .set({ 
          paymentStatus,
          updatedAt: now 
        })
        .where(eq(bookings.id, id))
        .returning();
      
      if (!booking) {
        throw new Error('Booking not found');
      }
      
      // Create a notification for the user
      await this.createNotification({
        userId: booking.userId,
        type: 'payment_update',
        message: `Your payment for booking #${id} has been ${paymentStatus}`,
        relatedId: id,
        title: 'Payment Update',
        isRead: false
      });
      
      // Create a notification for the vendor
      await this.createNotification({
        userId: booking.vendorId,
        type: 'payment_update',
        message: `Payment for booking #${id} has been ${paymentStatus}`,
        relatedId: id,
        title: 'Payment Update',
        isRead: false
      });
      
      return booking;
    } catch (error) {
      console.error('Error updating booking payment status:', error);
      throw error;
    }
  }
  
  async updateBookingStatus(id: number, status: string): Promise<Booking> {
    try {
      const booking = await this.getBookingById(id);
      if (!booking) {
        throw new Error('Booking not found');
      }
      
      const now = new Date();
      const [updatedBooking] = await this.db.update(bookings)
        .set({ 
          status,
          updatedAt: now
        })
        .where(eq(bookings.id, id))
        .returning();
      
      if (!updatedBooking) {
        throw new Error('Booking update failed');
      }
      
      // Create notification for user based on service type
      let notificationTitle = 'Booking Confirmed';
      let notificationMessage = `Your booking #${id} has been ${status}`;
      
      try {
        if (booking.serviceType === 'hotel') {
          const hotel = await this.getHotelById(booking.serviceId);
          if (hotel) {
            notificationTitle = 'Room Booked';
            notificationMessage = `Your room booking at ${hotel.name} has been ${status}`;
          }
        } else if (booking.serviceType === 'restaurant') {
          const restaurant = await this.getRestaurantById(booking.serviceId);
          if (restaurant) {
            notificationTitle = 'Table Reserved';
            notificationMessage = `Your table reservation at ${restaurant.name} has been ${status}`;
          }
        } else if (booking.serviceType === 'car') {
          const car = await this.getCarById(booking.serviceId);
          if (car) {
            notificationTitle = 'Car Rented';
            notificationMessage = `Your car rental for ${car.make} ${car.model} has been ${status}`;
          }
        } else if (booking.serviceType === 'guide') {
          const guide = await this.getGuideById(booking.serviceId);
          if (guide) {
            notificationTitle = 'Guide Booked';
            notificationMessage = `Your booking for guide ${guide.name} has been ${status}`;
          }
        } else if (booking.serviceType === 'package') {
          const travelPackage = await this.getTravelPackageById(booking.serviceId);
          if (travelPackage) {
            notificationTitle = 'Package Booked';
            notificationMessage = `Your travel package ${travelPackage.name} has been ${status}`;
          }
        }
      } catch (err) {
        console.error('Error getting service details for notification:', err);
      }
      
      // Create notification for the user
      await this.createNotification({
        userId: booking.userId,
        type: 'booking_update',
        message: notificationMessage,
        title: notificationTitle,
        relatedId: id,
        isRead: false
      });
      
      // Create notification for the vendor
      await this.createNotification({
        userId: booking.vendorId,
        type: 'booking_update',
        message: `Booking #${id} has been ${status}`,
        title: 'Booking Status Updated',
        relatedId: id,
        isRead: false
      });
      
      return updatedBooking;
    } catch (error) {
      console.error('Error updating booking status:', error);
      throw error;
    }
  }
  
  async updateBookingStatusAdmin(id: number, status: string, adminId: number): Promise<Booking> {
    try {
      const now = new Date();
      const [booking] = await this.db.update(bookings)
        .set({ 
          status,
          updatedAt: now
        })
        .where(eq(bookings.id, id))
        .returning();
        
      if (!booking) {
        throw new Error('Booking not found');
      }
      
      return booking;
    } catch (error) {
      console.error(`Error updating booking ${id} status to ${status}:`, error);
      throw error;
    }
  }

  async getDashboardStats(): Promise<{
    totalUsers: number;
    totalVendors: number;
    totalBookings: number;
    totalRevenue: number;
    totalListings: number;
    pendingApprovals: number;
    recentUsers: User[];
    recentBookings: Booking[];
  }> {
    try {
      // Get total users
      const totalUsersQuery = await this.db.select({ count: count() }).from(users);
      const totalUsers = totalUsersQuery[0].count || 0;

      // Get total vendors
      const totalVendorsQuery = await this.db.select({ count: count() })
        .from(users)
        .where(eq(users.user_type, 'vendor'));
      const totalVendors = totalVendorsQuery[0].count || 0;

      // Get total bookings
      const totalBookingsQuery = await this.db.select({ count: count() }).from(bookings);
      const totalBookings = totalBookingsQuery[0].count || 0;

      // Calculate the total number of listings (hotels + restaurants + cars + guides)
      const hotelsQuery = await this.db.select({ count: count() }).from(hotels);
      const restaurantsQuery = await this.db.select({ count: count() }).from(restaurants);
      const carsQuery = await this.db.select({ count: count() }).from(cars);
      const guidesQuery = await this.db.select({ count: count() }).from(guides);
      
      const totalListings = (
        (hotelsQuery[0].count || 0) + 
        (restaurantsQuery[0].count || 0) + 
        (carsQuery[0].count || 0) + 
        (guidesQuery[0].count || 0)
      );

      // Get pending approvals (services that need approval)
      const pendingHotelsQuery = await this.db.select({ count: count() })
        .from(hotels)
        .where(eq(hotels.isApproved, false));
      const pendingRestaurantsQuery = await this.db.select({ count: count() })
        .from(restaurants)
        .where(eq(restaurants.isApproved, false));
      const pendingCarsQuery = await this.db.select({ count: count() })
        .from(cars)
        .where(eq(cars.isApproved, false));
      const pendingGuidesQuery = await this.db.select({ count: count() })
        .from(guides)
        .where(eq(guides.isApproved, false));
      
      const pendingApprovals = (
        (pendingHotelsQuery[0].count || 0) + 
        (pendingRestaurantsQuery[0].count || 0) + 
        (pendingCarsQuery[0].count || 0) + 
        (pendingGuidesQuery[0].count || 0)
      );

      // Calculate total revenue from confirmed and paid bookings
      const confirmedBookingsQuery = await this.db.select({
          totalAmount: sql`sum(${bookings.amount})`
        })
        .from(bookings)
        .where(
          and(
            eq(bookings.status, 'confirmed'),
            eq(bookings.paymentStatus, 'paid')
          )
        );
      
      const totalRevenue = confirmedBookingsQuery[0].totalAmount || 0;
      
      // Get recent users
      const recentUsersResult = await this.db.select()
        .from(users)
        .orderBy(desc(users.created_at))
        .limit(5);
      
      // Get recent bookings
      const recentBookingsResult = await this.db.select()
        .from(bookings)
        .orderBy(desc(bookings.createdAt))
        .limit(5);
      
      return {
        totalUsers,
        totalVendors,
        totalBookings,
        totalRevenue,
        totalListings,
        pendingApprovals,
        recentUsers: recentUsersResult,
        recentBookings: recentBookingsResult
      };
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      return {
        totalUsers: 0,
        totalVendors: 0,
        totalBookings: 0,
        totalRevenue: 0,
        totalListings: 0,
        pendingApprovals: 0,
        recentUsers: [],
        recentBookings: []
      };
    }
  }

  // OTP verification methods
  async createOtp(userId: number, purpose: string = "password_reset"): Promise<{ otp: string; expiresAt: Date }> {
    try {
      // Generate a 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Set expiry time - 5 minutes from now
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 5);
      
      // First, invalidate any existing OTPs for this user and purpose
      await this.invalidateOtp(userId, purpose);
      
      // Create a new OTP entry
      await this.db.insert(otpVerifications).values({
        userId,
        otp,
        purpose,
        expiresAt,
        isVerified: false,
      });
      
      return { otp, expiresAt };
    } catch (error) {
      console.error("Error creating OTP:", error);
      throw error;
    }
  }
  
  async verifyOtp(userId: number, otp: string, purpose: string = "password_reset"): Promise<boolean> {
    try {
      // Find the latest OTP for this user and purpose
      const otpResult = await this.db
        .select()
        .from(otpVerifications)
        .where(
          and(
            eq(otpVerifications.userId, userId),
            eq(otpVerifications.purpose, purpose),
            eq(otpVerifications.isVerified, false)
          )
        )
        .orderBy(desc(otpVerifications.createdAt))
        .limit(1);
      
      if (otpResult.length === 0) {
        return false; // No OTP found
      }
      
      const otpRecord = otpResult[0];
      
      // Check if OTP is expired
      if (new Date() > otpRecord.expiresAt) {
        return false; // OTP expired
      }
      
      // Check if OTP matches
      if (otpRecord.otp !== otp) {
        return false; // Invalid OTP
      }
      
      // Mark OTP as verified
      await this.db
        .update(otpVerifications)
        .set({ 
          isVerified: true,
          verifiedAt: new Date()
        })
        .where(eq(otpVerifications.id, otpRecord.id));
      
      return true;
    } catch (error) {
      console.error("Error verifying OTP:", error);
      return false;
    }
  }
  
  async invalidateOtp(userId: number, purpose: string = "password_reset"): Promise<void> {
    try {
      // Mark all unverified OTPs for this user and purpose as verified
      // This effectively invalidates them
      await this.db
        .update(otpVerifications)
        .set({ isVerified: true })
        .where(
          and(
            eq(otpVerifications.userId, userId),
            eq(otpVerifications.purpose, purpose),
            eq(otpVerifications.isVerified, false)
          )
        );
    } catch (error) {
      console.error("Error invalidating OTP:", error);
      throw error;
    }
  }
  
  async getUserByPhone(phone: string): Promise<User | undefined> {
    const results = await this.db.select().from(users).where(eq(users.phone, phone)).limit(1);
    return results[0];
  }

  // Add these methods to the PostgresStorage class after the existing OTP methods
  async checkOtpExists(userId: number, purpose: string = "password_reset"): Promise<boolean> {
    try {
      const result = await this.db.select({
        id: otpVerifications.id
      })
      .from(otpVerifications)
      .where(
        and(
          eq(otpVerifications.userId, userId),
          eq(otpVerifications.purpose, purpose)
        )
      );
      
      return result.length > 0;
    } catch (error) {
      console.error("Error checking if OTP exists:", error);
      return false;
    }
  }

  async getStoredOtp(userId: number, purpose: string = "password_reset"): Promise<{ otp: string; expiresAt: Date } | null> {
    try {
      const result = await this.db.select({
        otp: otpVerifications.otp,
        expiresAt: otpVerifications.expiresAt
      })
      .from(otpVerifications)
      .where(
        and(
          eq(otpVerifications.userId, userId),
          eq(otpVerifications.purpose, purpose)
        )
      );
      
      if (result.length === 0) {
        return null;
      }
      
      return {
        otp: result[0].otp,
        expiresAt: new Date(result[0].expiresAt)
      };
    } catch (error) {
      console.error("Error getting stored OTP:", error);
      return null;
    }
  }

  async getConfirmedBookingsByVendorId(vendorId: number, startDate?: Date): Promise<Booking[]> {
    if (typeof vendorId !== 'number' || isNaN(vendorId) || !Number.isInteger(vendorId)) {
      console.error(`Invalid vendor ID for confirmed bookings: ${vendorId}`);
      return [];
    }
    
    // Base query filters by confirmed status and vendor ID (removed payment status requirement)
    let query = this.db.select()
      .from(bookings)
      .where(
        and(
          eq(bookings.vendorId, vendorId),
          eq(bookings.status, 'confirmed')
          // Removed payment status requirement to show all confirmed bookings
        )
      );
      
    // Apply date filter if provided
    if (startDate) {
      query = query.where(gte(bookings.createdAt, startDate));
    }
    
    const result = await query;
    
    // Log info about travel package bookings for debugging
    const travelPackageBookings = result.filter(b => 
      b.serviceType === 'package' || 
      b.serviceType === 'travelPackage' || 
      b.serviceType === 'travel_package' || 
      b.serviceType === 'travel package'
    );
    
    console.log(`Found ${travelPackageBookings.length} travel package bookings for vendor ${vendorId} in database`);
    if (travelPackageBookings.length > 0) {
      console.log(`Service types: ${travelPackageBookings.map(b => b.serviceType).join(', ')}`);
    }
    
    return result;
  }
}

// Choose the appropriate storage implementation
let storage: IStorage;

console.log("DATABASE_URL environment variable:", process.env.DATABASE_URL);

try {
  console.log("Using PostgreSQL database storage");
  // Replit handles DATABASE_URL automatically through environment variables
  // No need to set it manually as it's provided by the Replit PostgreSQL database
  storage = new PostgresStorage();
} catch (error) {
  console.error("Failed to initialize PostgreSQL storage:", error);
  console.error("Please make sure PostgreSQL is running and the database credentials are correct");
  throw new Error("Cannot start the application without database connection");
}

// Removing the MemStorage fallback as we want to use PostgreSQL only

// Create test data
async function createTestData() {
  // Import bcrypt for password hashing
  const bcrypt = await import('bcrypt');
  
  // Create admin user
  let adminUser;
  try {
    const adminUsername = 'admin';
    // Check if admin already exists
    adminUser = await storage.getUserByUsername(adminUsername);
    
    if (!adminUser) {
      console.log("Creating admin user...");
      // Hash the password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.default.hash('11223344', saltRounds);
      
      // Create the admin user
      adminUser = await storage.createUser({
        username: adminUsername,
        password: hashedPassword,
        email: "admin@travel.com",
        name: "Admin User",
        user_type: "admin",
        company_name: "Travel Admin",
      });
      console.log("Admin user created:", adminUser.username);
    } else {
      console.log("Admin user already exists:", adminUser.username);
    }
  } catch (error) {
    console.error("Error creating admin user:", error);
  }

  // Create vendor user
  let demoVendor;
  try {
    const vendorUsername = 'demo01';
    // Check if vendor already exists
    demoVendor = await storage.getUserByUsername(vendorUsername);
    
    if (!demoVendor) {
      console.log("Creating vendor user...");
      // Hash the password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.default.hash('11223344', saltRounds);
      
      // Create the vendor user
      demoVendor = await storage.createUser({
        username: vendorUsername,
        password: hashedPassword,
        email: "demo@gmail.com",
        name: "demo khan",
        user_type: "vendor",
        company_name: "king",
      });
      console.log("Vendor user created:", demoVendor.username);
    } else {
      console.log("Vendor user already exists:", demoVendor.username);
    }
  } catch (error) {
    console.error("Error creating vendor user:", error);
  }

  // If we couldn't create the vendor user, stop here
  if (!demoVendor) {
    console.error("Cannot continue creating test data without vendor user");
    return;
  }

  // Add a hotel
  try {
    const hotelName = "Mountain View Hotel";
    const existingHotels = await storage.getHotelsByUserId(demoVendor.id);
    const hotelExists = existingHotels.some(hotel => hotel.name === hotelName);
    
    if (!hotelExists) {
      console.log("Creating hotel...");
      await storage.createHotel({
        userId: demoVendor.id,
        name: hotelName,
        description: "Beautiful hotel with mountain views",
        address: "123 Mountain Road",
        city: "Gilgit",
        country: "Pakistan",
        pricePerNight: 100,
        amenities: ["WiFi", "Pool", "Restaurant"],
        images: ["/uploads/hotel1.jpg"],
        rooms: [{
          type: "Deluxe",
          price: 100,
          capacity: 2,
          description: "Luxury room with mountain view"
        }],
        isApproved: true
      });
      console.log("Hotel created");
    } else {
      console.log("Hotel already exists");
    }
  } catch (error) {
    console.error("Error creating hotel:", error);
  }

  // Add a restaurant
  try {
    const restaurantName = "Traditional Cuisine";
    const existingRestaurants = await storage.getRestaurantsByUserId(demoVendor.id);
    const restaurantExists = existingRestaurants.some(restaurant => restaurant.name === restaurantName);
    
    if (!restaurantExists) {
      console.log("Creating restaurant...");
      await storage.createRestaurant({
        userId: demoVendor.id,
        name: restaurantName,
        description: "Authentic local dishes",
        address: "456 Food Street",
        city: "Gilgit",
        country: "Pakistan",
        cuisineType: "Local",
        priceRange: "moderate",
        openingHours: ["9:00 AM - 10:00 PM"],
        menuItems: [{
          name: "Local Specialty",
          price: 15,
          description: "Traditional dish"
        }],
        images: ["/uploads/restaurant1.jpg"],
        isApproved: true
      });
      console.log("Restaurant created");
    } else {
      console.log("Restaurant already exists");
    }
  } catch (error) {
    console.error("Error creating restaurant:", error);
  }

  // Add a car
  try {
    const carModel = "Land Cruiser";
    const existingCars = await storage.getCarsByUserId(demoVendor.id);
    const carExists = existingCars.some(car => car.model === carModel);
    
    if (!carExists) {
      console.log("Creating car...");
      await storage.createCar({
        userId: demoVendor.id,
        make: "Toyota",
        model: carModel,
        year: 2020,
        description: "Perfect for mountain terrain",
        pricePerDay: 100,
        transmission: "Automatic",
        fuelType: "Diesel",
        seats: 7,
        city: "Gilgit",
        country: "Pakistan",
        features: ["4x4", "AC", "GPS"],
        images: ["/uploads/car1.jpg"],
        isApproved: true
      });
      console.log("Car created");
    } else {
      console.log("Car already exists");
    }
  } catch (error) {
    console.error("Error creating car:", error);
  }

  // Add a guide
  try {
    const guideName = "Mountain Expert";
    const existingGuides = await storage.getGuidesByUserId(demoVendor.id);
    const guideExists = existingGuides.some(guide => guide.name === guideName);
    
    if (!guideExists) {
      console.log("Creating guide...");
      await storage.createGuide({
        userId: demoVendor.id,
        name: guideName,
        description: "Experienced mountain guide",
        languages: ["English", "Urdu"],
        specialties: ["Mountain Climbing", "Trekking"],
        experience: 5,
        pricePerDay: 50,
        city: "Gilgit",
        country: "Pakistan",
        images: ["/uploads/guide1.jpg"],
        isApproved: true
      });
      console.log("Guide created");
    } else {
      console.log("Guide already exists");
    }
  } catch (error) {
    console.error("Error creating guide:", error);
  }
  
  console.log("Test data setup completed");
}

// Removing the automatic test data creation
// createTestData().catch(error => {
//   console.error("Error in createTestData:", error);
// });

export { storage };
