import { pgTable, text, serial, integer, boolean, timestamp, jsonb, foreignKey, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  user_type: text("user_type").notNull().default("vendor"), // vendor, customer, admin
  phone: text("phone"),
  address: text("address"),
  bio: text("bio"),
  company_name: text("company_name"),
  city: text("city"),
  country: text("country"),
  is_approved: boolean("is_approved").default(true),
  is_active: boolean("is_active").default(true),
  last_login: timestamp("last_login"),
  login_count: integer("login_count").default(0),
  status: text("status").default("offline"), // online, offline, away
  created_at: timestamp("created_at").notNull().defaultNow(),
  avatar_url: text("avatar_url"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  name: true,
  user_type: true,
  phone: true,
  address: true,
  bio: true,
  company_name: true,
  city: true,
  country: true,
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  serviceType: text("service_type").notNull(), // hotel, restaurant, car, guide
  serviceId: integer("service_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

// Hotels table
export const hotels = pgTable("hotels", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  pricePerNight: integer("price_per_night").notNull().default(0),
  amenities: jsonb("amenities"),
  images: jsonb("images"),
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  rooms: jsonb("rooms"), // Each room object should include: {type, price, capacity, roomNumber, available, description, images}
  averageRating: real("average_rating").default(0),
  reviewCount: integer("review_count").default(0),
  isApproved: boolean("is_approved").default(false),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertHotelSchema = createInsertSchema(hotels).omit({
  id: true,
  createdAt: true,
});

// Restaurants table
export const restaurants = pgTable("restaurants", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  cuisineType: text("cuisine_type").notNull(),
  priceRange: text("price_range").notNull(),
  openingHours: jsonb("opening_hours"), // Structure with days and hours
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  menuItems: jsonb("menu_items"), // Menu items with name, description, price, category, and images
  images: jsonb("images"),
  averageRating: real("average_rating").default(0),
  reviewCount: integer("review_count").default(0),
  isApproved: boolean("is_approved").default(false),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRestaurantSchema = createInsertSchema(restaurants).omit({
  id: true,
  createdAt: true,
});

// Cars table
export const cars = pgTable("cars", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  make: text("make").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  description: text("description").notNull(),
  pricePerDay: integer("price_per_day").notNull(),
  transmission: text("transmission").notNull().default("Automatic"),
  fuelType: text("fuel_type").notNull().default("Gasoline"),
  seats: integer("seats").notNull().default(5),
  location: text("location"),
  city: text("city"),
  country: text("country"),
  features: jsonb("features"),
  images: jsonb("images"),
  isAvailable: boolean("is_available").notNull().default(true),
  availability: jsonb("availability"), // Object with dates when the car is available or booked
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  reviews: jsonb("reviews"),
  averageRating: real("average_rating").default(0),
  reviewCount: integer("review_count").default(0),
  isApproved: boolean("is_approved").default(false),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCarSchema = createInsertSchema(cars).omit({
  id: true,
  createdAt: true,
  averageRating: true, 
  reviewCount: true
});

// Tour guides table
export const guides = pgTable("guides", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  bio: text("bio"),
  description: text("description").notNull(),
  languages: jsonb("languages"), // Array of languages spoken
  specialties: jsonb("specialties"), // Special areas of knowledge
  expertise: jsonb("expertise"), // Areas of expertise
  experience: integer("experience").notNull().default(1),
  pricePerDay: integer("price_per_day").notNull(),
  city: text("city").notNull().default(""),
  country: text("country").notNull().default(""),
  availability: jsonb("availability"), // Availability schedule
  isAvailable: boolean("is_available").notNull().default(true),
  images: jsonb("images"),
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  reviews: jsonb("reviews"),
  averageRating: real("average_rating").default(0),
  reviewCount: integer("review_count").default(0),
  isApproved: boolean("is_approved").default(false),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertGuideSchema = createInsertSchema(guides).omit({
  id: true,
  createdAt: true,
  averageRating: true,
  reviewCount: true
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // booking, review, system
  relatedId: integer("related_id"), // ID of the booking, review, etc.
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// Events table
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // conference, festival, workshop, concert, etc.
  location: text("location").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  price: real("price").default(0),
  capacity: integer("capacity"),
  availableSpots: integer("available_spots"),
  images: jsonb("images"),
  organizer: text("organizer").notNull(),
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  isPublished: boolean("is_published").default(false),
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

// Bookings table
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vendorId: integer("vendor_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  serviceType: text("service_type").notNull(), // hotel, restaurant, car, guide, event
  serviceId: integer("service_id").notNull(),
  roomId: text("room_id"), // For hotel bookings, store the room ID
  roomIndex: integer("room_index"), // For hotel bookings, store the room index
  room_No: text("room_no"), // Physical room number assigned during booking
  eventId: integer("event_id").references(() => events.id, { onDelete: "set null" }),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  amount: real("amount").notNull(),
  customerName: text("customer_name"),
  guestCount: integer("guest_count").default(1),
  specialRequests: text("special_requests"),
  menu: jsonb("menu"), // JSON containing ordered items, quantities, and preferences
  status: text("status").notNull().default("pending"), // pending, processing_payment, confirmed, cancelled, expired
  paymentStatus: text("payment_status").default("unpaid"), // unpaid, paid, refunded, failed
  hasReview: boolean("has_review").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Updates table
export const updates = pgTable("updates", {
  id: serial("id").primaryKey(), 
  title: text("title").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull(), // "news", "alert", "announcement"
  importance: text("importance").notNull().default("normal"), // "high", "normal", "low"
  createdBy: integer("created_by").notNull().references(() => users.id),
  isPublished: boolean("is_published").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  publishedAt: timestamp("published_at"),
});

export const insertUpdateSchema = createInsertSchema(updates).omit({
  id: true,
  createdAt: true,
});

// User activity log
export const userActivityLogs = pgTable("user_activity_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  activityType: text("activity_type").notNull(), // login, logout, profile_update, etc.
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  deviceType: text("device_type"), // mobile, tablet, desktop
  browserInfo: text("browser_info"),
  locationInfo: jsonb("location_info"), // city, country, region based on IP
  sessionId: text("session_id"),
  loginStatus: text("login_status"), // success, failed
  details: jsonb("details"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserActivityLogSchema = createInsertSchema(userActivityLogs).omit({
  id: true,
  createdAt: true,
});

// Blog posts table
export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  authorId: integer("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: text("category"),
  tags: jsonb("tags"),
  isPublished: boolean("is_published").default(true),
  viewCount: integer("view_count").default(0),
  slug: text("slug"),
  excerpt: text("excerpt"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  viewCount: true,
});

// Defining types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type UserType = Pick<User, 'id' | 'username' | 'email' | 'user_type' | 'is_active'>;

export type InsertHotel = z.infer<typeof insertHotelSchema>;
export type Hotel = typeof hotels.$inferSelect;

export type InsertRestaurant = z.infer<typeof insertRestaurantSchema>;
export type Restaurant = typeof restaurants.$inferSelect;

export type InsertCar = z.infer<typeof insertCarSchema>;
export type Car = typeof cars.$inferSelect;

export type InsertGuide = z.infer<typeof insertGuideSchema>;
export type Guide = typeof guides.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export type InsertUpdate = z.infer<typeof insertUpdateSchema>;
export type Update = typeof updates.$inferSelect;

export type InsertUserActivityLog = z.infer<typeof insertUserActivityLogSchema>;
export type UserActivityLog = typeof userActivityLogs.$inferSelect;

export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;

// Travel Packages table
export const travelPackages = pgTable("travel_packages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  pricePerPerson: integer("price_per_person").notNull(),
  duration: integer("duration").notNull(), // duration in days
  maxGroupSize: integer("max_group_size").notNull().default(10),
  included: jsonb("included"), // What's included in the package (Array of strings)
  excluded: jsonb("excluded"), // What's excluded from the package (Array of strings) 
  itinerary: jsonb("itinerary"), // Day by day itinerary
  images: jsonb("images"),
  startDates: jsonb("start_dates"), // Array of available departure dates
  isAvailable: boolean("is_available").default(true),
  difficulty: text("difficulty").default("medium"), // easy, medium, difficult
  specialOffers: jsonb("special_offers"), // Special discounts, promotions
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  averageRating: real("average_rating").default(0),
  reviewCount: integer("review_count").default(0),
  isApproved: boolean("is_approved").default(false),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTravelPackageSchema = createInsertSchema(travelPackages).omit({
  id: true,
  createdAt: true,
  averageRating: true,
  reviewCount: true
});

export type InsertTravelPackage = z.infer<typeof insertTravelPackageSchema>;
export type TravelPackage = typeof travelPackages.$inferSelect;

// OTP verification table for password reset
export const otpVerifications = pgTable("otp_verifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  otp: text("otp").notNull(),
  purpose: text("purpose").notNull().default("password_reset"), // For future extensibility: password_reset, login, etc.
  expiresAt: timestamp("expires_at").notNull(),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  verifiedAt: timestamp("verified_at"),
});

export type OtpVerification = typeof otpVerifications.$inferSelect;
export type InsertOtpVerification = typeof otpVerifications.$inferInsert;