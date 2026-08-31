
// Script to reset the database and populate it with sample data
import pg from 'pg';
const { Pool } = pg;

// Create a pool connection using the DATABASE_URL environment variable
const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL 
});

async function resetAndPopulateDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('Starting database reset and population...');
    
    // Begin transaction
    await client.query('BEGIN');
    
    // Delete data from all tables except users
    console.log('Deleting existing data...');
    const tables = [
      'blog_posts', 
      'hotels', 
      'restaurants', 
      'cars', 
      'guides', 
      'bookings', 
      'reviews', 
      'events',
      'travel_packages',
      'user_activity_logs'
    ];
    
    for (const table of tables) {
      try {
        await client.query(`DELETE FROM ${table}`);
        console.log(`Deleted all data from ${table}`);
      } catch (error) {
        console.log(`Error deleting from ${table}: ${error.message}`);
      }
    }
    
    // Get the admin user ID for creating services
    const adminResult = await client.query('SELECT id FROM users WHERE user_type = $1 LIMIT 1', ['admin']);
    const adminId = adminResult.rows[0]?.id;
    
    if (!adminId) {
      throw new Error('Admin user not found. Please create an admin user first using create-admin.js');
    }
    
    // Get a vendor user ID or create one if none exists
    let vendorId;
    const vendorResult = await client.query('SELECT id FROM users WHERE user_type = $1 LIMIT 1', ['vendor']);
    
    if (vendorResult.rows.length > 0) {
      vendorId = vendorResult.rows[0].id;
    } else {
      // Create a vendor user if none exists
      const bcrypt = (await import('bcrypt')).default;
      const hashedPassword = await bcrypt.hash('vendor123', 10);
      
      const newVendorResult = await client.query(
        'INSERT INTO users (username, email, password, name, user_type, is_approved, is_active) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
        ['vendor1', 'vendor@example.com', hashedPassword, 'Demo Vendor', 'vendor', true, true]
      );
      
      vendorId = newVendorResult.rows[0].id;
      console.log(`Created vendor user with ID: ${vendorId}`);
    }
    
    // Add sample hotels with rooms
    console.log('Adding sample hotels with rooms...');
    const hotels = [
      {
        name: 'Serena Hotel Gilgit',
        description: 'Located in the heart of Gilgit, our luxury hotel offers stunning views of the surrounding mountains, elegant rooms, and world-class amenities including a spa, restaurant, and outdoor pool.',
        address: '45 Mountain View Road',
        city: 'Gilgit',
        country: 'Pakistan',
        price_per_night: 180,
        amenities: JSON.stringify(['WiFi', 'Restaurant', 'Pool', 'Spa', 'Mountain View', 'Room Service']),
        images: JSON.stringify(['/uploads/1-1744734444583.jpeg', '/uploads/1-1744734445038.jpeg', '/uploads/1-1744734445514.jpeg']),
        contact_phone: '+92 300 1234567',
        contact_email: 'booking@serenagilgit.com',
        is_approved: true,
        rooms: JSON.stringify([
          {
            id: 1,
            name: 'Deluxe Mountain View Room',
            description: 'Spacious room with stunning views of the mountains, king-size bed, and modern amenities.',
            price: 180,
            capacity: 2,
            images: ['/uploads/1-1744734444583.jpeg'],
            available: true
          },
          {
            id: 2,
            name: 'Executive Suite',
            description: 'Luxurious suite with separate living area, panoramic mountain views, and premium amenities.',
            price: 250,
            capacity: 3,
            images: ['/uploads/1-1744734445038.jpeg'],
            available: true
          },
          {
            id: 3,
            name: 'Family Room',
            description: 'Comfortable room with two queen beds, ideal for families, with all essential amenities.',
            price: 210,
            capacity: 4,
            images: ['/uploads/1-1744734445514.jpeg'],
            available: true
          }
        ])
      },
      {
        name: 'Hunza View Resort',
        description: 'A peaceful retreat in the magnificent Hunza Valley, offering traditional architecture with modern comforts. Enjoy local cuisine, cultural experiences, and breathtaking views of Rakaposhi.',
        address: '78 Eagles Nest Road',
        city: 'Hunza',
        country: 'Pakistan',
        price_per_night: 150,
        amenities: JSON.stringify(['WiFi', 'Traditional Restaurant', 'Garden', 'Airport Shuttle', 'Cultural Tours']),
        images: JSON.stringify(['/uploads/1-1744734516365.jpeg', '/uploads/1-1744734516822.jpeg', '/uploads/1-1744734517272.jpeg']),
        contact_phone: '+92 300 7654321',
        contact_email: 'reservations@hunzaview.com',
        is_approved: true,
        rooms: JSON.stringify([
          {
            id: 1,
            name: 'Standard Valley View Room',
            description: 'Cozy room with valley views, traditional decor, and modern amenities.',
            price: 150,
            capacity: 2,
            images: ['/uploads/1-1744734516365.jpeg'],
            available: true
          },
          {
            id: 2,
            name: 'Deluxe Cottage',
            description: 'Private cottage with stunning views of Rakaposhi, featuring traditional architecture and modern comforts.',
            price: 200,
            capacity: 2,
            images: ['/uploads/1-1744734516822.jpeg'],
            available: true
          },
          {
            id: 3,
            name: 'Family Suite',
            description: 'Spacious suite with two bedrooms, perfect for families, offering panoramic mountain views.',
            price: 240,
            capacity: 5,
            images: ['/uploads/1-1744734517272.jpeg'],
            available: true
          }
        ])
      },
      {
        name: 'Shangri-La Resort Skardu',
        description: 'Situated on the shores of Lower Kachura Lake, this resort offers a truly magical experience with traditional wooden cottages, beautiful gardens, and easy access to the famous Shangri-La lake.',
        address: '12 Lake Shore Drive',
        city: 'Skardu',
        country: 'Pakistan',
        price_per_night: 200,
        amenities: JSON.stringify(['Lakeside Views', 'Fine Dining', 'Boat Trips', 'WiFi', 'Garden', 'Excursions']),
        images: JSON.stringify(['/uploads/1-1744734858102.jpeg', '/uploads/1-1744734858997.jpeg', '/uploads/1-1744734859442.jpeg']),
        contact_phone: '+92 300 8765432',
        contact_email: 'info@shangrila-resort.com',
        is_approved: true,
        rooms: JSON.stringify([
          {
            id: 1,
            name: 'Lakeside Cottage',
            description: 'Charming wooden cottage with direct views of the lake, private terrace, and comfortable furnishings.',
            price: 200,
            capacity: 2,
            images: ['/uploads/1-1744734858102.jpeg'],
            available: true
          },
          {
            id: 2,
            name: 'Premium Lake View Suite',
            description: 'Spacious suite with panoramic lake views, separate living area, and luxury amenities.',
            price: 280,
            capacity: 3,
            images: ['/uploads/1-1744734858997.jpeg'],
            available: true
          },
          {
            id: 3,
            name: 'Garden Family Room',
            description: 'Family room surrounded by beautiful gardens, with easy access to the lake and all resort facilities.',
            price: 230,
            capacity: 4,
            images: ['/uploads/1-1744734859442.jpeg'],
            available: true
          }
        ])
      }
    ];
    
    for (const hotel of hotels) {
      await client.query(
        `INSERT INTO hotels (name, description, address, city, country, user_id, price_per_night, amenities, images, 
          contact_phone, contact_email, is_approved, approved_by, approved_at, created_at, rooms) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, $14)`,
        [
          hotel.name, 
          hotel.description, 
          hotel.address, 
          hotel.city, 
          hotel.country, 
          vendorId, 
          hotel.price_per_night, 
          hotel.amenities, 
          hotel.images, 
          hotel.contact_phone, 
          hotel.contact_email, 
          hotel.is_approved, 
          adminId,
          hotel.rooms
        ]
      );
    }
    console.log(`Added ${hotels.length} sample hotels with rooms`);
    
    // Add sample restaurants
    console.log('Adding sample restaurants...');
    const restaurants = [
      {
        name: 'Mountain Delights',
        description: 'Authentic Gilgit-Baltistan cuisine with a modern twist. Our menu features locally-sourced ingredients and traditional recipes passed down through generations.',
        address: '23 Valley Road',
        city: 'Gilgit',
        country: 'Pakistan',
        cuisine_type: 'Traditional',
        price_range: 'Moderate',
        images: JSON.stringify(['/uploads/1-1744734986773.jpeg', '/uploads/1-1744734987220.jpeg']),
        contact_phone: '+92 300 1234567',
        contact_email: 'info@mountaindelights.com',
        opening_hours: JSON.stringify({
          monday: '11:00 AM - 10:00 PM',
          tuesday: '11:00 AM - 10:00 PM',
          wednesday: '11:00 AM - 10:00 PM',
          thursday: '11:00 AM - 10:00 PM',
          friday: '11:00 AM - 11:00 PM',
          saturday: '11:00 AM - 11:00 PM',
          sunday: '12:00 PM - 9:00 PM'
        }),
        menu_items: JSON.stringify([
          {name: 'Chapshuro', description: 'Traditional meat-filled bread', price: 12, category: 'Appetizers'},
          {name: 'Dawdo', description: 'Local wheat noodle soup with vegetables', price: 10, category: 'Soups'},
          {name: 'Harissa', description: 'Slow-cooked meat and wheat dish', price: 18, category: 'Main Course'}
        ])
      },
      {
        name: 'Apricot Garden Café',
        description: 'A charming café set in a beautiful apricot orchard, serving fresh pastries, local jams, and specialty teas. Perfect for breakfast or afternoon refreshments.',
        address: '56 Orchard Lane',
        city: 'Hunza',
        country: 'Pakistan',
        cuisine_type: 'Café',
        price_range: 'Affordable',
        images: JSON.stringify(['/uploads/1-1744735007016.jpeg', '/uploads/1-1744735007458.jpeg']),
        contact_phone: '+92 300 7654321',
        contact_email: 'hello@apricotgarden.com',
        opening_hours: JSON.stringify({
          monday: '8:00 AM - 6:00 PM',
          tuesday: '8:00 AM - 6:00 PM',
          wednesday: '8:00 AM - 6:00 PM',
          thursday: '8:00 AM - 6:00 PM',
          friday: '8:00 AM - 7:00 PM',
          saturday: '8:00 AM - 7:00 PM',
          sunday: '9:00 AM - 5:00 PM'
        }),
        menu_items: JSON.stringify([
          {name: 'Apricot Jam Toast', description: 'Fresh bread with local apricot jam', price: 6, category: 'Breakfast'},
          {name: 'Walnut Cake', description: 'Traditional cake with local walnuts', price: 8, category: 'Desserts'},
          {name: 'Hunza Green Tea', description: 'Specialty tea with local herbs', price: 4, category: 'Beverages'}
        ])
      },
      {
        name: 'Rakaposhi View Restaurant',
        description: 'Dine with a spectacular view of Rakaposhi peak. Our menu combines local flavors with international cuisine, accompanied by an excellent selection of teas and beverages.',
        address: '89 Peak View Road',
        city: 'Karimabad',
        country: 'Pakistan',
        cuisine_type: 'Fusion',
        price_range: 'Premium',
        images: JSON.stringify(['/uploads/1-1744735107509.jpeg', '/uploads/1-1744735107949.jpeg']),
        contact_phone: '+92 300 8765432',
        contact_email: 'dine@rakaposhipeak.com',
        opening_hours: JSON.stringify({
          monday: '12:00 PM - 10:00 PM',
          tuesday: '12:00 PM - 10:00 PM',
          wednesday: '12:00 PM - 10:00 PM',
          thursday: '12:00 PM - 10:00 PM',
          friday: '12:00 PM - 11:00 PM',
          saturday: '12:00 PM - 11:00 PM',
          sunday: '12:00 PM - 10:00 PM'
        }),
        menu_items: JSON.stringify([
          {name: 'Yak Cheese Platter', description: 'Selection of local cheeses with dried fruits', price: 15, category: 'Appetizers'},
          {name: 'Trout with Apricot Glaze', description: 'Locally caught trout with sweet apricot sauce', price: 22, category: 'Main Course'},
          {name: 'Rakaposhi Tea Experience', description: 'Selection of premium local teas', price: 12, category: 'Beverages'}
        ])
      }
    ];
    
    for (const restaurant of restaurants) {
      await client.query(
        `INSERT INTO restaurants (name, description, address, city, country, user_id, cuisine_type, price_range, images, 
                                contact_phone, contact_email, opening_hours, menu_items, created_at, is_approved, approved_by, approved_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, CURRENT_TIMESTAMP, true, $14, CURRENT_TIMESTAMP)`,
        [
          restaurant.name, 
          restaurant.description, 
          restaurant.address, 
          restaurant.city, 
          restaurant.country, 
          vendorId, 
          restaurant.cuisine_type,
          restaurant.price_range,
          restaurant.images,
          restaurant.contact_phone,
          restaurant.contact_email,
          restaurant.opening_hours,
          restaurant.menu_items,
          adminId
        ]
      );
    }
    console.log(`Added ${restaurants.length} sample restaurants`);
    
    // Add sample cars
    console.log('Adding sample cars...');
    const cars = [
      {
        make: 'Toyota',
        model: 'Land Cruiser',
        year: 2020,
        description: 'Rugged 4x4 vehicle perfect for mountain roads and challenging terrain. Spacious interior with air conditioning and comfortable seating for 7 passengers.',
        price_per_day: 120,
        transmission: 'Automatic',
        fuel_type: 'Diesel',
        seats: 7,
        location: 'Gilgit City Center',
        city: 'Gilgit',
        country: 'Pakistan',
        features: JSON.stringify(['4x4', '7 Seater', 'Air Conditioning', 'GPS Navigation', 'Roof Rack']),
        images: JSON.stringify(['/uploads/1-1744735621562.jpeg', '/uploads/1-1744735622015.jpeg']),
        contact_phone: '+92 300 1234567',
        contact_email: 'rentals@mountaincars.com'
      },
      {
        make: 'Suzuki',
        model: 'Jimny',
        year: 2021,
        description: 'Compact 4x4 with excellent off-road capabilities. Ideal for couples or small groups exploring mountain passes and remote areas.',
        price_per_day: 80,
        transmission: 'Manual',
        fuel_type: 'Petrol',
        seats: 4,
        location: 'Hunza Main Road',
        city: 'Hunza',
        country: 'Pakistan',
        features: JSON.stringify(['4x4', '4 Seater', 'Fuel Efficient', 'Compact Size', 'Ideal for Narrow Roads']),
        images: JSON.stringify(['/uploads/1-1744736328362.jpeg', '/uploads/1-1744736328804.jpg']),
        contact_phone: '+92 300 7654321',
        contact_email: 'jimny@hunzarentals.com'
      },
      {
        make: 'Honda',
        model: 'Civic',
        year: 2022,
        description: 'Comfortable sedan for city travel and paved roads. Excellent fuel efficiency and smooth ride for longer journeys on main highways.',
        price_per_day: 60,
        transmission: 'Automatic',
        fuel_type: 'Petrol',
        seats: 5,
        location: 'Skardu Airport',
        city: 'Skardu',
        country: 'Pakistan',
        features: JSON.stringify(['5 Seater', 'Fuel Efficient', 'Air Conditioning', 'Bluetooth Audio', 'Cruise Control']),
        images: JSON.stringify(['/uploads/9b08f940-96c1-470a-a543-ad065c31ecb7-car.jpeg']),
        contact_phone: '+92 300 8765432',
        contact_email: 'info@skardudrivecars.com'
      }
    ];
    
    for (const car of cars) {
      await client.query(
        `INSERT INTO cars (make, model, year, description, price_per_day, user_id, transmission, fuel_type, seats, 
                         location, city, country, features, images, contact_phone, contact_email, 
                         created_at, is_approved, approved_by, approved_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, CURRENT_TIMESTAMP, true, $17, CURRENT_TIMESTAMP)`,
        [
          car.make, 
          car.model, 
          car.year, 
          car.description, 
          car.price_per_day, 
          vendorId,
          car.transmission,
          car.fuel_type,
          car.seats,
          car.location,
          car.city,
          car.country,
          car.features,
          car.images,
          car.contact_phone,
          car.contact_email,
          adminId
        ]
      );
    }
    console.log(`Added ${cars.length} sample cars`);
    
    // Add sample guides
    console.log('Adding sample guides...');
    const guides = [
      {
        name: 'Karim Khan',
        description: 'Experienced mountaineer and cultural guide from Hunza with over 15 years of experience. Specializes in trekking expeditions and cultural heritage tours.',
        bio: 'Born and raised in Hunza Valley, Karim has been guiding tourists through the mountains of northern Pakistan for over 15 years. He is an expert in local history, culture, and mountain navigation.',
        languages: JSON.stringify(['English', 'Urdu', 'Wakhi', 'Burushaski']),
        specialties: JSON.stringify(['Mountaineering', 'Cultural Tours', 'Photography Guides']),
        expertise: JSON.stringify(['K2 Base Camp Trek', 'Fairy Meadows', 'Ancient Rock Art']),
        experience: 15,
        price_per_day: 70,
        city: 'Hunza',
        country: 'Pakistan',
        images: JSON.stringify(['/uploads/14ab4cc3-f56a-4982-b353-eb838692e32c-road1.jpeg']),
        contact_phone: '+92 300 1234567',
        contact_email: 'karim@hunzaguides.com'
      },
      {
        name: 'Sarah Ahmad',
        description: 'Certified adventure guide with expertise in rock climbing and glacier trekking. Passionate about wildlife and environmental conservation in the region.',
        bio: 'Sarah holds international certifications in wilderness first aid and mountaineering. She has led numerous expeditions to the glaciers and peaks of Gilgit-Baltistan and is dedicated to sustainable tourism.',
        languages: JSON.stringify(['English', 'Urdu', 'French']),
        specialties: JSON.stringify(['Rock Climbing', 'Glacier Trekking', 'Wildlife Tours']),
        expertise: JSON.stringify(['Baltoro Glacier', 'Deosai National Park', 'Biafo-Hispar Traverse']),
        experience: 8,
        price_per_day: 85,
        city: 'Skardu',
        country: 'Pakistan',
        images: JSON.stringify(['/uploads/1f3b93a6-b057-4d6b-82ea-e6a20a09adad-road1.jpeg']),
        contact_phone: '+92 300 7654321',
        contact_email: 'sarah@adventurepakistan.com'
      },
      {
        name: 'Ali Raza',
        description: 'Local historian and cultural expert from Gilgit. Provides insightful tours of historical sites, ancient rock carvings, and architectural heritage of Gilgit-Baltistan.',
        bio: 'With a background in archaeology and history, Ali offers unique insights into the rich cultural heritage of the region. His tours focus on historical monuments, ancient rock art, and traditional villages.',
        languages: JSON.stringify(['English', 'Urdu', 'Shina']),
        specialties: JSON.stringify(['Historical Tours', 'Cultural Heritage', 'Rock Art Expeditions']),
        expertise: JSON.stringify(['Buddhist Monuments', 'Silk Road History', 'Traditional Architecture']),
        experience: 12,
        price_per_day: 65,
        city: 'Gilgit',
        country: 'Pakistan',
        images: JSON.stringify(['/uploads/307ae866-8b78-4a7b-9a28-58a62e3e758e-road1.jpeg']),
        contact_phone: '+92 300 8765432',
        contact_email: 'ali@gilgitheritage.com'
      }
    ];
    
    for (const guide of guides) {
      await client.query(
        `INSERT INTO guides (name, description, bio, languages, specialties, expertise, experience, price_per_day, city, country, user_id, 
                          images, contact_phone, contact_email, created_at, is_approved, approved_by, approved_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, CURRENT_TIMESTAMP, true, $15, CURRENT_TIMESTAMP)`,
        [
          guide.name, 
          guide.description,
          guide.bio,
          guide.languages, 
          guide.specialties,
          guide.expertise,
          guide.experience, 
          guide.price_per_day, 
          guide.city,
          guide.country,
          vendorId,
          guide.images,
          guide.contact_phone,
          guide.contact_email,
          adminId
        ]
      );
    }
    console.log(`Added ${guides.length} sample guides`);
    
    // Add sample travel packages
    console.log('Adding sample travel packages...');
    const travelPackages = [
      {
        name: 'Hunza Valley Explorer',
        description: 'A 5-day journey through the beautiful Hunza Valley, visiting ancient forts, local villages, and enjoying spectacular mountain views.',
        itinerary: JSON.stringify([
          {day: 1, title: 'Arrival in Hunza', description: 'Arrive in Karimabad, check-in at hotel, orientation walk of the town.'},
          {day: 2, title: 'Historical Tour', description: 'Visit Baltit Fort, Altit Fort, and the ancient village of Ganish.'},
          {day: 3, title: 'Scenic Excursion', description: 'Drive to Eagle\'s Nest for panoramic views, visit Duikar village.'},
          {day: 4, title: 'Attabad Lake', description: 'Full day excursion to Attabad Lake with boat ride, lunch at lakeside.'},
          {day: 5, title: 'Departure', description: 'Morning free time for shopping, departure after lunch.'}
        ]),
        duration: 5,
        max_group_size: 12,
        price_per_person: 450,
        included: JSON.stringify(['Accommodation', 'Transportation', 'Guide services', 'Entrance fees', 'Daily breakfast']),
        excluded: JSON.stringify(['Flights', 'Travel insurance', 'Personal expenses', 'Meals not mentioned']),
        images: JSON.stringify(['/uploads/1-1744734444583.jpeg', '/uploads/1-1744734445038.jpeg', '/uploads/1-1744734445514.jpeg']),
        location: 'Hunza Valley',
        city: 'Gilgit',
        country: 'Pakistan',
        difficulty: 'Easy',
        contact_phone: '+92 300 1234567',
        contact_email: 'tours@hunzavalley.com'
      },
      {
        name: 'Skardu Adventure',
        description: 'Explore the dramatic landscapes of Skardu, from desert dunes to crystal lakes and ancient buddhas.',
        itinerary: JSON.stringify([
          {day: 1, title: 'Arrival in Skardu', description: 'Airport pickup, transfer to hotel, orientation.'},
          {day: 2, title: 'Lakes Tour', description: 'Visit Upper and Lower Kachura Lakes, lunch at Shangrila Resort.'},
          {day: 3, title: 'Shigar Valley', description: 'Full day excursion to Shigar Valley, visit Shigar Fort and village.'},
          {day: 4, title: 'Desert and Heritage', description: 'Morning at Manthal Buddha Rock, evening at Cold Desert for sunset.'},
          {day: 5, title: 'Free Day', description: 'Optional activities or relaxation day.'},
          {day: 6, title: 'Departure', description: 'Transfer to airport for departure.'}
        ]),
        duration: 6,
        max_group_size: 10,
        price_per_person: 550,
        included: JSON.stringify(['Airport transfers', 'Accommodation', 'Transportation', 'Guide services', 'Daily breakfast and dinner']),
        excluded: JSON.stringify(['Flights', 'Lunch', 'Travel insurance', 'Personal expenses']),
        images: JSON.stringify(['/uploads/1-1744734858102.jpeg', '/uploads/1-1744734858997.jpeg', '/uploads/1-1744734859442.jpeg']),
        location: 'Skardu',
        city: 'Skardu',
        country: 'Pakistan',
        difficulty: 'Moderate',
        contact_phone: '+92 300 7654321',
        contact_email: 'info@skardutours.com'
      },
      {
        name: 'Fairy Meadows Trekking',
        description: 'Experience the magical Fairy Meadows with stunning views of Nanga Parbat, the Killer Mountain.',
        itinerary: JSON.stringify([
          {day: 1, title: 'Chilas to Fairy Meadows', description: 'Drive to Raikot Bridge, jeep to Tato village, trek to Fairy Meadows.'},
          {day: 2, title: 'Acclimatization Day', description: 'Rest day at Fairy Meadows, short walks, photography, relaxation.'},
          {day: 3, title: 'Nanga Parbat Base Camp', description: 'Full day trek to Nanga Parbat Base Camp and back.'},
          {day: 4, title: 'Beyal Camp', description: 'Optional trek to Beyal Camp for different mountain views.'},
          {day: 5, title: 'Return Journey', description: 'Trek down to Tato village, jeep to Raikot Bridge, drive to next destination.'}
        ]),
        duration: 5,
        max_group_size: 8,
        price_per_person: 400,
        included: JSON.stringify(['Transportation from Chilas', 'Jeep fare', 'Accommodation in cottages/camps', 'Full board meals', 'Guide services']),
        excluded: JSON.stringify(['Transportation to Chilas', 'Personal equipment', 'Beverages', 'Tips', 'Insurance']),
        images: JSON.stringify(['/uploads/1-1744734516365.jpeg', '/uploads/1-1744734516822.jpeg', '/uploads/1-1744734517272.jpeg']),
        location: 'Nanga Parbat',
        city: 'Chilas',
        country: 'Pakistan',
        difficulty: 'Moderate',
        contact_phone: '+92 300 8765432',
        contact_email: 'trek@fairymeadows.com'
      }
    ];
    
    for (const pkg of travelPackages) {
      await client.query(
        `INSERT INTO travel_packages (name, description, itinerary, duration, max_group_size, price_per_person, included, excluded, 
                                  images, location, city, country, difficulty, user_id, contact_phone, contact_email,
                                  is_approved, approved_by, created_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, CURRENT_TIMESTAMP)`,
        [
          pkg.name, 
          pkg.description, 
          pkg.itinerary, 
          pkg.duration, 
          pkg.max_group_size, 
          pkg.price_per_person,
          pkg.included,
          pkg.excluded,
          pkg.images,
          pkg.location,
          pkg.city,
          pkg.country,
          pkg.difficulty,
          vendorId,
          pkg.contact_phone,
          pkg.contact_email,
          true,
          adminId
        ]
      );
    }
    console.log(`Added ${travelPackages.length} sample travel packages`);
    
    // Commit the transaction
    await client.query('COMMIT');
    console.log('Database reset and population completed successfully!');
    
  } catch (error) {
    // Rollback the transaction in case of error
    await client.query('ROLLBACK');
    console.error('Error resetting and populating database:', error);
    throw error;
  } finally {
    // Release the client back to the pool
    client.release();
    process.exit(0);
  }
}

// Run the reset and populate function
resetAndPopulateDatabase().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
