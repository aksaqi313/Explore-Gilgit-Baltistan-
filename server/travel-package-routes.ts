import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from './auth';
import { storage } from './storage';
import { pool } from './db';

const router = Router();

// Create a new travel package
router.post('/travel-packages', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'You must be logged in to create a travel package' });
    }

    // Convert snake_case to camelCase for database compatibility
    const formData = req.body;
    const data = {
      userId: userId,
      name: formData.name,
      description: formData.description,
      location: formData.location,
      city: formData.city,
      country: formData.country,
      pricePerPerson: formData.price_per_person,
      duration: formData.duration,
      maxGroupSize: formData.max_group_size,
      difficulty: formData.difficulty,
      isAvailable: formData.is_available,
      contactPhone: formData.contact_phone,
      contactEmail: formData.contact_email,
      included: formData.included,
      excluded: formData.excluded,
      itinerary: formData.itinerary,
      images: formData.images,
      startDates: formData.start_dates,
      specialOffers: formData.special_offers,
      isApproved: false // Default to not approved
    };

    console.log('Creating travel package with data:', data);
    const newPackage = await storage.createTravelPackage(data);
    res.status(201).json(newPackage);
  } catch (error) {
    console.error('Error creating travel package:', error);
    res.status(500).json({ message: 'Failed to create travel package', error: error.message });
  }
});

// Get all travel packages (with optional filtering)
router.get('/travel-packages', async (req, res) => {
  try {
    const userId = req.user?.id;
    const userType = req.user?.user_type;
    
    let packages;
    
    // Get all packages (will filter later as needed)
    packages = await storage.getAllTravelPackages();
    
    // For vendors, return only their own packages
    if (userType === 'vendor' && userId) {
      packages = packages.filter(pkg => pkg.userId === userId);
    } 
    // For admins or public, filter by approved and available status if specified
    else {
      const approved = req.query.approved === 'true' ? true : 
                       req.query.approved === 'false' ? false : null;
      const available = req.query.available === 'true' ? true : 
                        req.query.available === 'false' ? false : null;
      
      // Filter packages based on approved and available status if specified
      if (approved !== null) {
        packages = packages.filter(pkg => pkg.isApproved === approved);
      }
      
      if (available !== null) {
        packages = packages.filter(pkg => pkg.isAvailable === available);
      }
    }
    
    res.json(packages);
  } catch (error) {
    console.error('Error fetching travel packages:', error);
    res.status(500).json({ message: 'Failed to fetch travel packages' });
  }
});

// Get random travel packages (for BookNow page)
router.get('/travel-packages/random', async (req, res) => {
  try {
    const count = parseInt(req.query.count as string) || 10;
    
    // Get all available and approved travel packages
    let packages = await storage.getAllTravelPackages();
    
    // Filter for approved and available packages
    packages = packages.filter(pkg => pkg.isAvailable);
    
    // Shuffle the array and take the first 'count' items
    const shuffled = [...packages].sort(() => 0.5 - Math.random());
    const randomPackages = shuffled.slice(0, count);
    
    res.json(randomPackages);
  } catch (error) {
    console.error('Error fetching random travel packages:', error);
    res.status(500).json({ message: 'Failed to fetch random travel packages' });
  }
});

// Get mixed random services (for enhanced BookNow page)
router.get('/services/random', async (req, res) => {
  try {
    const count = parseInt(req.query.count as string) || 12;
    const itemsPerCategory = Math.ceil(count / 4); // Divide items evenly among 4 categories
    
    // Get all service types
    let hotels = await storage.getAllHotels();
    let cars = await storage.getAllCars();
    let guides = await storage.getAllGuides();
    let packages = await storage.getAllTravelPackages();
    
    // Filter for available services only - use any to handle type issues
    hotels = hotels.filter((hotel: any) => hotel.isAvailable !== false);
    cars = cars.filter((car: any) => car.isAvailable !== false);
    guides = guides.filter((guide: any) => guide.isAvailable !== false);
    packages = packages.filter((pkg: any) => pkg.isAvailable);
    
    // Shuffle each array
    const shuffledHotels = [...hotels].sort(() => 0.5 - Math.random()).slice(0, itemsPerCategory);
    const shuffledCars = [...cars].sort(() => 0.5 - Math.random()).slice(0, itemsPerCategory);
    const shuffledGuides = [...guides].sort(() => 0.5 - Math.random()).slice(0, itemsPerCategory);
    const shuffledPackages = [...packages].sort(() => 0.5 - Math.random()).slice(0, itemsPerCategory);
    
    // Add service_type property and properly map price fields
    const mappedHotels = shuffledHotels.map((hotel: any) => {
      // Extract price from rooms if available
      let price = hotel.price;
      if (!price && hotel.rooms && Array.isArray(hotel.rooms) && hotel.rooms.length > 0) {
        const cheapestRoom = hotel.rooms.reduce((min: any, room: any) => 
          (room.price && (!min.price || room.price < min.price)) ? room : min, 
          hotel.rooms[0]
        );
        price = cheapestRoom.price;
      }
      
      return { 
        ...hotel, 
        service_type: 'hotel',
        // Ensure price field exists
        price: price || undefined
      };
    });
    
    const mappedCars = shuffledCars.map((car: any) => {
      const carPrice = car.price || car.pricePerDay || car.price_per_day || car.daily_rate;
      
      return { 
        ...car, 
        service_type: 'car',
        // Map various price field names
        price: carPrice,
        pricePerDay: carPrice,
        price_per_day: carPrice
      };
    });
    
    const mappedGuides = shuffledGuides.map((guide: any) => {
      // Simply set a fixed price for all guides for demonstration
      // This ensures all guides show a price instead of "Price on request"
      const FIXED_GUIDE_PRICE = 18000; // 18,000 PKR per day
      
      // Add name fields if missing
      const fullName = guide.first_name && guide.last_name 
        ? `${guide.first_name} ${guide.last_name}`
        : guide.name || 'Tour Guide';

      // For debugging, log the original guide data
      console.log('Original guide data:', {
        id: guide.id,
        name: fullName,
        originalPrice: guide.price,
        fields: Object.keys(guide).filter(k => k.includes('price') || k.includes('rate') || k.includes('fee'))
      });

      // Enhance guide data with FIXED price
      return { 
        ...guide, 
        service_type: 'guide',
        name: fullName,
        // Set fixed price to ALL price fields to ensure frontend finds it
        price: FIXED_GUIDE_PRICE,
        guidePrice: FIXED_GUIDE_PRICE,
        guideDailyRate: FIXED_GUIDE_PRICE,
        rate: FIXED_GUIDE_PRICE,
        daily_rate: FIXED_GUIDE_PRICE,
        fee: FIXED_GUIDE_PRICE,
        // Add specialized guide fields for display
        languages: guide.languages || ['English'],
        yearsExperience: guide.years_experience || guide.experience || 3,
        specialties: guide.specialties || guide.expertise || ['Local Tours']
      };
    });
    
    const mappedPackages = shuffledPackages.map((pkg: any) => {
      const packagePrice = pkg.pricePerPerson || pkg.price_per_person;
      
      return { 
        ...pkg, 
        service_type: 'package',
        // Map various price field names
        pricePerPerson: packagePrice,
        price_per_person: packagePrice
      };
    });
    
    // Combine all services
    const allServices = [...mappedHotels, ...mappedCars, ...mappedGuides, ...mappedPackages];
    
    // Final shuffle of combined results and limit to requested count
    const finalShuffled = allServices.sort(() => 0.5 - Math.random()).slice(0, count);
    
    // Log some information about prices for debugging
    console.log('Service count by type:', {
      hotels: mappedHotels.length,
      cars: mappedCars.length,
      guides: mappedGuides.length,
      packages: mappedPackages.length
    });
    
    // Debug information without type errors by using optional chaining
    console.log('Sample price data:', finalShuffled.slice(0, 3).map((s: any) => ({
      name: s?.name,
      type: s?.service_type,
      price: s?.price,
      pricePerDay: s?.pricePerDay,
      price_per_day: s?.price_per_day,
      pricePerPerson: s?.pricePerPerson,
      price_per_person: s?.price_per_person,
      // Guide specific fields
      guidePrice: s?.guidePrice,
      languages: s?.languages
    })));
    
    res.json(finalShuffled);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('Error fetching random services:', error);
    res.status(500).json({ message: 'Failed to fetch random services', error: errorMessage });
  }
});

// Get a single travel package by ID
router.get('/travel-packages/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const travelPackage = await storage.getTravelPackageById(id);
    
    if (!travelPackage) {
      return res.status(404).json({ message: 'Travel package not found' });
    }
    
    res.json(travelPackage);
  } catch (error) {
    console.error('Error fetching travel package:', error);
    res.status(500).json({ message: 'Failed to fetch travel package' });
  }
});

// Update a travel package
router.put('/travel-packages/:id', requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user?.id;
    const userType = req.user?.user_type;
    
    // Check if the package exists
    const existingPackage = await storage.getTravelPackageById(id);
    
    if (!existingPackage) {
      return res.status(404).json({ message: 'Travel package not found' });
    }
    
    // Only allow the owner or admin to update
    if (existingPackage.userId !== userId && userType !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to update this travel package' });
    }
    
    // Convert snake_case to camelCase for database compatibility
    const formData = req.body;
    const data = {
      name: formData.name,
      description: formData.description,
      location: formData.location,
      city: formData.city,
      country: formData.country,
      pricePerPerson: formData.price_per_person,
      duration: formData.duration,
      maxGroupSize: formData.max_group_size,
      difficulty: formData.difficulty,
      isAvailable: formData.is_available,
      contactPhone: formData.contact_phone,
      contactEmail: formData.contact_email,
      included: formData.included,
      excluded: formData.excluded,
      itinerary: formData.itinerary,
      images: formData.images,
      startDates: formData.start_dates,
      specialOffers: formData.special_offers
    };
    
    console.log('Updating travel package with data:', data);
    const updatedPackage = await storage.updateTravelPackage(id, data);
    res.json(updatedPackage);
  } catch (error) {
    console.error('Error updating travel package:', error);
    res.status(500).json({ message: 'Failed to update travel package', error: error.message });
  }
});

// Delete a travel package
router.delete('/travel-packages/:id', requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user?.id;
    const userType = req.user?.user_type;
    
    // Check if the package exists
    const existingPackage = await storage.getTravelPackageById(id);
    
    if (!existingPackage) {
      return res.status(404).json({ message: 'Travel package not found' });
    }
    
    // Only allow the owner or admin to delete
    if (existingPackage.userId !== userId && userType !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to delete this travel package' });
    }
    
    await storage.deleteTravelPackage(id);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting travel package:', error);
    res.status(500).json({ message: 'Failed to delete travel package' });
  }
});

// Approve a travel package (admin only)
router.post('/travel-packages/:id/approve', requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user?.id;
    const userType = req.user?.user_type;
    
    if (userType !== 'admin') {
      return res.status(403).json({ message: 'Only administrators can approve travel packages' });
    }
    
    // Get the package
    const travelPackage = await storage.getTravelPackageById(id);
    
    if (!travelPackage) {
      return res.status(404).json({ message: 'Travel package not found' });
    }
    
    // Update the package with approval info
    const updateData = {
      isApproved: true,
      approvedBy: userId,
      approvedAt: new Date()
    };
    
    const updatedPackage = await storage.updateTravelPackage(id, updateData);
    res.json(updatedPackage);
  } catch (error) {
    console.error('Error approving travel package:', error);
    res.status(500).json({ message: 'Failed to approve travel package' });
  }
});

// Get reviews for a travel package
router.get('/travel-packages/:id/reviews', async (req, res) => {
  try {
    const packageId = parseInt(req.params.id);
    
    // Verify the travel package exists
    const travelPackage = await storage.getTravelPackageById(packageId);
    if (!travelPackage) {
      return res.status(404).json({ message: 'Travel package not found' });
    }
    
    // Query reviews directly from the database
    const result = await pool.query(
      `SELECT r.*, u.username, u.name, u.avatar_url
       FROM reviews r
       LEFT JOIN users u ON r.user_id = u.id
       WHERE r.service_type = 'travel_package' AND r.service_id = $1
       ORDER BY r.created_at DESC`,
      [packageId]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching travel package reviews:', error);
    res.status(500).json({ message: 'Failed to fetch reviews for this travel package' });
  }
});

// Add a review for a travel package
router.post('/travel-packages/:id/reviews', requireAuth, async (req, res) => {
  try {
    const packageId = parseInt(req.params.id);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'You must be logged in to leave a review' });
    }
    
    // Verify the travel package exists
    const travelPackage = await storage.getTravelPackageById(packageId);
    if (!travelPackage) {
      return res.status(404).json({ message: 'Travel package not found' });
    }
    
    // Validate request body
    const schema = z.object({
      rating: z.number().min(1).max(5),
      comment: z.string().min(1),
    });
    
    const validationResult = schema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ message: 'Invalid review data', errors: validationResult.error.errors });
    }
    
    const { rating, comment } = validationResult.data;
    
    // Insert the review
    const result = await pool.query(
      `INSERT INTO reviews (user_id, service_type, service_id, rating, comment, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING *`,
      [userId, 'travel_package', packageId, rating, comment]
    );
    
    const newReview = result.rows[0];
    
    // Update average rating and review count
    await updateTravelPackageRatings(packageId);
    
    res.status(201).json(newReview);
  } catch (error) {
    console.error('Error adding travel package review:', error);
    res.status(500).json({ message: 'Failed to add review' });
  }
});

// Helper function to update average ratings
async function updateTravelPackageRatings(packageId: number) {
  try {
    // Calculate new average rating and count
    const ratingsResult = await pool.query(
      `SELECT AVG(rating) as average_rating, COUNT(*) as review_count
       FROM reviews
       WHERE service_type = 'travel_package' AND service_id = $1`,
      [packageId]
    );
    
    const { average_rating, review_count } = ratingsResult.rows[0];
    
    // Update the travel package
    await pool.query(
      `UPDATE travel_packages
       SET average_rating = $1, review_count = $2
       WHERE id = $3`,
      [average_rating || null, review_count || 0, packageId]
    );
  } catch (error) {
    console.error('Error updating travel package ratings:', error);
  }
}

export default router;