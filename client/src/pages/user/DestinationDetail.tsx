"use client"
import { useState, useEffect } from "react"
import { Link, useRoute } from "wouter"
import Navigation from "./Navigation"
import {
  ArrowLeft,
  Mountain,
  Calendar,
  Navigation as NavigationIcon,
  MapPin,
  Compass,
  Tent,
  Utensils,
  Building,
  Map,
  Activity,
  Clock,
  Heart,
  Share2,
  ChevronRight,
  ChevronLeft,
  Star,
  Info,
  Bookmark,
  Phone,
  AlertTriangle,
  Wifi,
  Coffee,
  Snowflake,
  Sun,
  CloudRain,
  Wind,
} from "lucide-react"
import GoogleMapComponent from "../../components/GoogleMapComponent"

interface Destination {
  id: string
  name: string
  description: string
  image: string
  district: string
  elevation: string
  bestTimeToVisit: string
  nearestTown: string
  distanceFromMajorCities: string
  activities: string[]
  features?: string[]
  culturalImportance?: string
  hikingRoutes?: {
    name: string
    difficulty: string
    duration: string
    description: string
  }[]
  travelGuide?: {
    howToReach: string
    transportOptions: string[]
    entryFees?: string
    travelTips: string[]
  }
  accommodation?: {
    hotels: {
      name: string
      type: string
      priceRange: string
    }[]
    camping?: boolean
    campingInfo?: string
  }
  nearbyAttractions?: {
    name: string
    distance: string
  }[]
  localFood?: string[]
  images?: string[]
  mapCoordinates?: {
    lat: number
    lng: number
  }
}

// This would ideally come from an API or database
const destinationDetailsData: Record<string, Record<string, Destination>> = {
  gilgit: {
    "gilgit-city": {
      id: "gilgit-city",
      name: "Gilgit City",
      district: "Gilgit District",
      description:
        "The capital city of Gilgit-Baltistan, featuring historic markets, beautiful bridges, and a rich cultural heritage. As the administrative center, it offers a blend of modern amenities and traditional architecture. The city is surrounded by majestic mountains and lies at the confluence of the Gilgit and Hunza rivers, making it a strategic location since ancient times.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7b5U1J4qM7IewbriToM4IE5NGDNF9vK1GMQ&s",
      elevation: "1,500 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "0 km from Gilgit, 600 km from Islamabad",
      activities: ["Shopping at local markets", "Visit historic bridges", "Cultural tours", "River walks"],
      features: ["Historic markets", "Majestic mountains", "River confluence", "Traditional architecture"],
      culturalImportance:
        "Gilgit has been a crossroads of culture for centuries, sitting at a strategic position along ancient trade routes including the Silk Road. The city showcases a blend of various ethnic influences including Dardic, Tibetan, and Central Asian traditions.",
      travelGuide: {
        howToReach:
          "Gilgit is accessible by air via Gilgit Airport (GIL) with flights from Islamabad, subject to weather conditions. By road, the Karakoram Highway connects Gilgit to Islamabad, a journey of approximately 12-15 hours.",
        transportOptions: ["Flights from Islamabad", "NATCO buses", "Private vehicles", "Local taxis"],
        travelTips: [
          "Weather can change rapidly",
          "Carry altitude sickness medication",
          "Respect local customs and dress modestly",
          "Mobile network is limited to certain providers",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Serena Hotel Gilgit", type: "Luxury", priceRange: "PKR 15,000-25,000" },
          { name: "Diamir Hotel", type: "Mid-range", priceRange: "PKR 5,000-8,000" },
          { name: "Park Hotel", type: "Budget", priceRange: "PKR 2,000-4,000" },
        ],
      },
      nearbyAttractions: [
        { name: "Kargah Buddha", distance: "10 km" },
        { name: "Jutial Waterfall", distance: "6 km" },
        { name: "Danyor Viewpoint", distance: "5 km" },
      ],
      localFood: ["Chapshuro (meat-filled bread)", "Dowdo (yogurt soup)", "Mamtu (dumplings)", "Gyal (pancakes)"],
      images: [
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-BW7VOeQjiGV3wmvmPkBLFF2U0kSFJvyeIQ&s",
        "/images/destinations/gilgit-city-2.jpg",
        "/images/destinations/gilgit-city-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.9221,
        lng: 74.3087,
      },
    },
    "naltar-valley": {
      id: "naltar-valley",
      name: "Naltar Valley",
      district: "Gilgit District",
      description:
        "Famous for its colorful lakes, pine forests, and Pakistan's premier ski resort. The valley is known for its breathtaking beauty and pristine natural environment. Naltar Valley is home to three stunning lakes with vibrant colors ranging from emerald green to deep blue, set amidst dense pine forests and snow-capped peaks.",
      image: "/images/destinations/naltar-valley.jpg",
      elevation: "3,000 meters above sea level",
      bestTimeToVisit: "May to September for lakes, December to February for skiing",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "40 km from Gilgit, 640 km from Islamabad",
      activities: ["Skiing", "Trekking", "Photography", "Camping", "Lake visits", "Forest walks"],
      features: ["Colorful lakes", "Pine forests", "Ski resort", "Wildlife"],
      culturalImportance:
        "The valley is home to unique local traditions and a way of life adapted to the mountainous environment. Local communities maintain distinctive cultural practices and traditional wooden architecture.",
      hikingRoutes: [
        {
          name: "Naltar Lakes Trek",
          difficulty: "Moderate",
          duration: "4-5 hours",
          description: "A scenic trek through pine forests leading to the three colorful lakes of Naltar",
        },
        {
          name: "Naltar Pass Trek",
          difficulty: "Challenging",
          duration: "2 days",
          description: "An adventurous trek crossing Naltar Pass (4,600m) with stunning views of surrounding peaks",
        },
      ],
      travelGuide: {
        howToReach:
          "From Gilgit, it's a 2-hour jeep ride to Naltar Valley. The road can be rough in places, especially after rain or snow. 4x4 vehicles are recommended.",
        transportOptions: ["Jeep hire from Gilgit", "Organized tours", "Private 4x4 vehicles"],
        travelTips: [
          "Road conditions can be challenging",
          "No fuel stations in the valley",
          "Limited mobile network",
          "Carry warm clothes even in summer",
        ],
      },
      accommodation: {
        hotels: [
          { name: "PTDC Motel Naltar", type: "Mid-range", priceRange: "PKR 5,000-8,000" },
          { name: "Ski Resort Accommodation", type: "Basic", priceRange: "PKR 3,000-4,000" },
        ],
        camping: true,
        campingInfo:
          "Several spots near the lakes are suitable for camping. Leave No Trace principles should be followed.",
      },
      nearbyAttractions: [
        { name: "Gilgit City", distance: "40 km" },
        { name: "Hunza Valley", distance: "80 km" },
      ],
      localFood: ["Trout fish", "Traditional soups", "Mountain tea"],
      images: [
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIY88qCYskMHrFD3hZlRX1zSnxmgwfKvwu_Q&s",
        "/images/destinations/naltar-valley-2.jpg",
        "/images/destinations/naltar-valley-3.jpg",
      ],
      mapCoordinates: {
        lat: 36.1617,
        lng: 74.188,
      },
    },
  },
  hunza: {
    "attabad-lake": {
      id: "attabad-lake",
      name: "Attabad Lake",
      district: "Hunza District",
      description:
        "A stunning turquoise lake formed after a landslide in 2010, now a popular tourist spot for boating and photography. This disaster-turned-attraction created a 21 km long lake when a massive landslide blocked the Hunza River. The vivid blue color comes from glacial silt in the water, reflecting light in a spectacular display of nature's beauty born from tragedy.",
      image: "/images/destinations/attabad-lake.jpg",
      elevation: "2,400 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Gulmit",
      distanceFromMajorCities: "120 km from Gilgit, 720 km from Islamabad",
      activities: ["Boating", "Jet skiing", "Photography", "Lakeside relaxation", "Swimming (summer only)"],
      features: ["Turquoise waters", "Surrounding mountains", "Boat rides", "Floating restaurants"],
      culturalImportance:
        "While the lake is relatively new, it has dramatically changed the local landscape and lifestyle. The disaster displaced many people but also created new economic opportunities through tourism.",
      travelGuide: {
        howToReach:
          "The lake is located along the Karakoram Highway. From Gilgit, it takes about 3 hours by car to reach Attabad Lake.",
        transportOptions: ["NATCO buses", "Private vehicles", "Shared taxis", "Tour packages"],
        travelTips: [
          "Book boat rides in advance during peak season",
          "Weather can change quickly",
          "Sunscreen is essential due to high altitude",
          "Some areas can be crowded in summer",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Attabad Lake Resort", type: "Mid-range", priceRange: "PKR 6,000-10,000" },
          { name: "Gulmit Tourist Inn", type: "Budget", priceRange: "PKR 3,000-5,000" },
          { name: "Lake View Hotel", type: "Mid-range", priceRange: "PKR 5,000-8,000" },
        ],
        camping: true,
        campingInfo: "Camping is possible along certain parts of the shoreline. Local permission may be required.",
      },
      nearbyAttractions: [
        { name: "Passu Cones", distance: "15 km" },
        { name: "Hussaini Suspension Bridge", distance: "10 km" },
        { name: "Gulmit Village", distance: "5 km" },
      ],
      localFood: ["Fresh trout fish", "Chapshuro", "Traditional Hunza bread"],
      images: [
        "/images/destinations/attabad-lake-1.jpg",
        "/images/destinations/attabad-lake-2.jpg",
        "/images/destinations/attabad-lake-3.jpg",
      ],
      mapCoordinates: {
        lat: 36.3428,
        lng: 74.8717,
      },
    },
    "baltit-fort": {
      id: "baltit-fort",
      name: "Baltit Fort",
      district: "Hunza District",
      description:
        "A 700-year-old fort perched on a hill above Karimabad, offering insights into royal history and spectacular views. This UNESCO World Heritage Site represents the architectural and cultural heritage of the Hunza Valley and was restored in the 1990s with help from the Aga Khan Trust for Culture.",
      image: "/images/destinations/baltit-fort.jpg",
      elevation: "2,550 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Karimabad",
      distanceFromMajorCities: "100 km from Gilgit, 700 km from Islamabad",
      activities: ["Historical tour", "Museum visit", "Photography", "Cultural insights"],
      features: ["Ancient architecture", "Royal chambers", "Panoramic views", "Cultural artifacts"],
      culturalImportance:
        "Baltit Fort was the seat of power for the Mirs (rulers) of Hunza for over 700 years. Its architecture shows Tibetan influence and reflects the strategic importance of the region along ancient trade routes. The fort provides valuable insights into the history, traditions, and unique culture of the Hunza Valley.",
      hikingRoutes: [
        {
          name: "Baltit Fort to Eagle's Nest",
          difficulty: "Moderate",
          duration: "2-3 hours",
          description: "A scenic uphill hike offering spectacular views of Karimabad and surrounding peaks",
        },
        {
          name: "Baltit Heritage Trail",
          difficulty: "Easy",
          duration: "1-2 hours",
          description: "A gentle walk through the historical settlement around the fort and ancient water systems",
        },
      ],
      travelGuide: {
        howToReach:
          "The fort is a short uphill walk from central Karimabad. From Gilgit, Karimabad is a 2-3 hour drive along the Karakoram Highway.",
        transportOptions: ["NATCO buses to Karimabad", "Private vehicles", "Shared taxis", "Organized tours"],
        entryFees: "Entry fee: PKR 1,000 for foreigners, PKR 500 for locals",
        travelTips: [
          "Visit early in the morning to avoid crowds",
          "Guided tours are available and recommended for historical context",
          "Photography is permitted inside most areas",
          "Comfortable walking shoes recommended",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Hotel Hunza Embassy", type: "Mid-range", priceRange: "PKR 8,000-12,000" },
          { name: "Hunza Serena Inn", type: "Luxury", priceRange: "PKR 18,000-25,000" },
          { name: "Old Hunza Inn", type: "Budget", priceRange: "PKR 4,000-6,000" },
        ],
      },
      nearbyAttractions: [
        { name: "Altit Fort", distance: "3 km" },
        { name: "Karimabad Bazaar", distance: "1 km" },
        { name: "Eagles Nest Viewpoint", distance: "4 km" },
      ],
      localFood: ["Hunza walnut cake", "Chapshuro", "Dowdo (yogurt soup)", "Tumuro tea"],
      images: [
        "/images/destinations/baltit-fort-1.jpg",
        "/images/destinations/baltit-fort-2.jpg",
        "/images/destinations/baltit-fort-3.jpg",
      ],
      mapCoordinates: {
        lat: 36.3178,
        lng: 74.6619,
      },
    },
    "karimabad": {
      id: "karimabad",
      name: "Karimabad",
      district: "Hunza District",
      description:
        "The main town in Hunza, known for its UNESCO-listed forts, terraced fields, and spectacular views of Rakaposhi and other peaks. Karimabad is the cultural and commercial heart of the Hunza Valley, offering a perfect blend of traditional culture and modern amenities.",
      image: "/images/destinations/karimabad.jpg",
      elevation: "2,500 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Karimabad",
      distanceFromMajorCities: "100 km from Gilgit, 700 km from Islamabad",
      activities: ["Heritage site visits", "Local market shopping", "Photography", "Cultural experiences"],
      features: ["Terraced fields", "Traditional architecture", "Mountain views", "Craft shops"],
      culturalImportance:
        "Karimabad (formerly known as Baltit) has been the cultural center of Hunza for centuries. The town has maintained its traditional architecture while embracing modern influences, and its people are known for their longevity, which is attributed to their diet and lifestyle. Karimabad represents the heart of Hunza's unique culture and traditions.",
      hikingRoutes: [
        {
          name: "Karimabad Duikar Trail",
          difficulty: "Moderate",
          duration: "3-4 hours",
          description: "A scenic hike to Eagle's Nest viewpoint, offering panoramic views of the Hunza Valley",
        },
        {
          name: "Sacred Rocks Trail",
          difficulty: "Easy",
          duration: "1-2 hours",
          description: "A short hike to ancient rock carvings dating back thousands of years",
        },
      ],
      travelGuide: {
        howToReach:
          "Karimabad is accessible via the Karakoram Highway. From Gilgit, it's a 2-3 hour drive. Regular bus and van services operate from Gilgit and other major towns.",
        transportOptions: ["NATCO buses", "Private vehicles", "Shared vans", "Organized tours"],
        travelTips: [
          "The town is built on a slope, so be prepared for uphill walking",
          "ATM facilities are limited - carry sufficient cash",
          "Respect local customs and dress modestly",
          "English is widely understood in tourist areas",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Hotel Hunza Embassy", type: "Mid-range", priceRange: "PKR 8,000-12,000" },
          { name: "Hunza Serena Inn", type: "Luxury", priceRange: "PKR 18,000-25,000" },
          { name: "Karimabad Inn", type: "Budget", priceRange: "PKR 4,000-6,000" },
          { name: "Hidden Paradise Hotel", type: "Mid-range", priceRange: "PKR 7,000-10,000" },
        ],
      },
      nearbyAttractions: [
        { name: "Baltit Fort", distance: "1 km" },
        { name: "Altit Fort", distance: "3 km" },
        { name: "Eagle's Nest Viewpoint", distance: "5 km" },
        { name: "Sacred Rocks of Hunza", distance: "4 km" },
      ],
      localFood: ["Chapshuro", "Dawdo", "Tumuro tea", "Apricot cake", "Walnut bread"],
      images: [
        "/images/destinations/karimabad-1.jpg",
        "/images/destinations/karimabad-2.jpg",
        "/images/destinations/karimabad-3.jpg",
      ],
      mapCoordinates: {
        lat: 36.3172,
        lng: 74.6667,
      },
    },
    "passu-cones": {
      id: "passu-cones",
      name: "Passu Cones",
      district: "Hunza District",
      description:
        "A dramatic mountain range with distinctive sharp, cathedral-like spires that create one of the most iconic landscapes in the Karakoram. These jagged peaks are a photographer's dream and a symbol of the region's dramatic beauty.",
      image: "/images/destinations/passu-cones.jpg",
      elevation: "2,500 meters above sea level (viewpoint)",
      bestTimeToVisit: "May to October",
      nearestTown: "Passu Village",
      distanceFromMajorCities: "140 km from Gilgit, 740 km from Islamabad",
      activities: ["Photography", "Hiking", "Cultural exploration", "Village visits"],
      features: ["Cathedral-like peaks", "Dramatic landscapes", "Photo opportunities", "Traditional village"],
      culturalImportance:
        "The Passu Cones (also known as Passu Cathedral) are deeply integrated into local folklore and legends. For the indigenous people, these majestic peaks have spiritual significance and are considered the abode of mountain spirits. The cones have become an iconic symbol of the Hunza region and appear on many postcards and promotional materials for Pakistan tourism.",
      hikingRoutes: [
        {
          name: "Passu Glacier Trail",
          difficulty: "Moderate",
          duration: "4-5 hours",
          description: "A trail leading close to the base of the Passu Glacier with views of the cones throughout",
        },
        {
          name: "Passu Village to Borith Lake",
          difficulty: "Moderate",
          duration: "3 hours",
          description: "A scenic hike connecting Passu Village to the serene Borith Lake with continuous views of the cones",
        },
      ],
      travelGuide: {
        howToReach:
          "The Passu Cones are visible from the Karakoram Highway. The best viewing spot is near Passu Village, about 3 hours drive from Gilgit toward the China border.",
        transportOptions: ["NATCO buses", "Private vehicles", "Shared vans", "Tour packages"],
        travelTips: [
          "The best light for photography is early morning or late afternoon",
          "Several viewpoints exist along the Karakoram Highway",
          "The area can be windy - bring appropriate clothing",
          "Visit Passu village for authentic local experiences",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Passu Ambassador Hotel", type: "Mid-range", priceRange: "PKR 6,000-9,000" },
          { name: "Glacier Breeze Hotel", type: "Budget", priceRange: "PKR 3,000-5,000" },
          { name: "Passu Inn", type: "Basic", priceRange: "PKR 2,000-4,000" },
        ],
        camping: true,
        campingInfo: "Camping is possible in designated areas near Passu Village with permission from local authorities.",
      },
      nearbyAttractions: [
        { name: "Passu Glacier", distance: "3 km" },
        { name: "Borith Lake", distance: "7 km" },
        { name: "Hussaini Suspension Bridge", distance: "15 km" },
        { name: "Attabad Lake", distance: "35 km" },
      ],
      localFood: ["Chapshuro", "Dawdo", "Harissa (meat porridge)", "Local trout", "Apricot products"],
      images: [
        "/images/destinations/passu-cones-1.jpg",
        "/images/destinations/passu-cones-2.jpg",
        "/images/destinations/passu-cones-3.jpg",
      ],
      mapCoordinates: {
        lat: 36.4855,
        lng: 74.8869,
      },
    },
    "khunjerab-pass": {
      id: "khunjerab-pass",
      name: "Khunjerab Pass",
      district: "Hunza District",
      description:
        "The highest paved international border crossing in the world and the highest point on the Karakoram Highway, connecting Pakistan with China. This scenic mountain pass sits at a breathtaking altitude and offers spectacular views of surrounding mountains.",
      image: "/images/destinations/khunjerab-pass.jpg",
      elevation: "4,693 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Sost",
      distanceFromMajorCities: "160 km from Gilgit, 760 km from Islamabad",
      activities: ["Border viewing", "Photography", "Wildlife spotting", "High-altitude experience"],
      features: ["International border", "Mountain scenery", "Marco Polo sheep habitat", "Snow-capped peaks"],
      culturalImportance:
        "Khunjerab Pass represents an ancient connection between South and Central Asia. For centuries, traders and travelers have crossed this pass, making it a significant point on the old Silk Road. The name 'Khunjerab' means 'Valley of Blood' in the local language, referring to the historical bandit attacks in the area. Today, it symbolizes friendship between Pakistan and China.",
      hikingRoutes: [
        {
          name: "Khunjerab National Park Trail",
          difficulty: "Moderate to Difficult",
          duration: "3-4 hours",
          description: "A designated hiking trail within the national park offering chances to spot rare wildlife",
        },
      ],
      travelGuide: {
        howToReach:
          "The pass is at the end of the Karakoram Highway from the Pakistan side. From Gilgit, it's a 4-5 hour drive through Hunza and the upper valleys.",
        transportOptions: ["Private vehicles", "Tour packages", "Shared jeeps from Sost"],
        entryFees: "Khunjerab National Park fee: PKR 1,200 for foreigners, PKR 600 for nationals",
        travelTips: [
          "Altitude sickness can be an issue - acclimatize properly",
          "The pass is typically closed from November to April due to snow",
          "Temperature can be extremely cold even in summer - dress warmly",
          "Carry passport for approaching the border zone",
          "No food services available - bring supplies",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Sost Embassy Hotel", type: "Mid-range", priceRange: "PKR 5,000-8,000" },
          { name: "Khunjerab View Hotel", type: "Basic", priceRange: "PKR 3,000-5,000" },
        ],
        camping: false,
        campingInfo: "Camping is not permitted at the pass due to border security and conservation regulations.",
      },
      nearbyAttractions: [
        { name: "Khunjerab National Park", distance: "0 km (surrounding area)" },
        { name: "Sost Town", distance: "80 km" },
        { name: "Passu Cones", distance: "120 km" },
      ],
      localFood: ["Mountain tea", "Packed lunches", "Chapshuro (available in Sost)"],
      images: [
        "/images/destinations/khunjerab-pass-1.jpg",
        "/images/destinations/khunjerab-pass-2.jpg",
        "/images/destinations/khunjerab-pass-3.jpg",
      ],
      mapCoordinates: {
        lat: 36.8500,
        lng: 75.4214,
      },
    },
  },
  diamer: {
    "fairy-meadows": {
      id: "fairy-meadows",
      name: "Fairy Meadows & Nanga Parbat Base Camp",
      district: "Diamer District",
      description:
        "Fairy Meadows offers one of the most spectacular mountain views in the world, with the mighty Nanga Parbat (9,126m) - the ninth highest mountain on Earth - towering above lush green meadows. The area is renowned for its pristine beauty, alpine forests, and the mesmerizing views of the Killer Mountain's Raikot face. It serves as the gateway to Nanga Parbat Base Camp and offers a perfect blend of adventure and tranquility.",
      image: "/images/destinations/fairy-meadows.jpg",
      elevation: "3,300 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Raikot Bridge/Chilas",
      distanceFromMajorCities: "80 km from Chilas, 240 km from Gilgit, 480 km from Islamabad",
      activities: ["Trekking", "Camping", "Photography", "Stargazing", "Horse riding", "Base camp expeditions"],
      features: ["Nanga Parbat views", "Alpine meadows", "Pine forests", "Mountain streams", "Wildlife"],
      culturalImportance:
        "The name 'Fairy Meadows' was coined by Austrian climber Hermann Buhl in 1953 during his expedition to Nanga Parbat, reflecting the area's magical beauty. The area is inhabited by the Gujjar community during summer months for grazing their livestock.",
      hikingRoutes: [
        {
          name: "Fairy Meadows to Beyal Camp",
          difficulty: "Moderate",
          duration: "2-3 hours",
          description: "A scenic trek through pine forests to Beyal Camp with panoramic mountain views",
        },
        {
          name: "Beyal Camp to Nanga Parbat Base Camp",
          difficulty: "Moderate to Difficult",
          duration: "5-6 hours round trip",
          description: "A challenging but rewarding trek offering close-up views of the Nanga Parbat massif",
        },
      ],
      travelGuide: {
        howToReach:
          "From Raikot Bridge on the Karakoram Highway, take a 2-hour jeep ride on a narrow mountain road to Fairy Meadows trailhead (Tato Village), followed by a 2-3 hour trek or horse ride to Fairy Meadows.",
        transportOptions: [
          "Local jeeps from Raikot Bridge",
          "Horse riding from trailhead",
          "Guided tours from major cities",
        ],
        entryFees:
          "Entry fee: PKR 500 per person; Jeep from Raikot to trailhead: PKR 8,000-10,000 (round trip, entire jeep)",
        travelTips: [
          "The jeep track is extremely narrow and not for the faint-hearted",
          "Book jeeps in advance during peak season",
          "Porters are available for luggage at the trailhead",
          "Nights can be very cold even in summer",
          "Altitude sickness can affect some visitors",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Fairy Meadows Cottages", type: "Mid-range", priceRange: "PKR 8,000-15,000" },
          { name: "Raikot Serai", type: "Mid-range", priceRange: "PKR 7,000-12,000" },
          { name: "Pine Park Hotel", type: "Basic", priceRange: "PKR 5,000-8,000" },
        ],
        camping: true,
        campingInfo:
          "Camping is popular at Fairy Meadows. Many hotels offer tent rentals with bedding. There are designated camping areas with basic facilities.",
      },
      nearbyAttractions: [
        { name: "Nanga Parbat View Point", distance: "2 km" },
        { name: "Beyal Camp", distance: "3 km" },
        { name: "Nanga Parbat Base Camp", distance: "8 km" },
      ],
      localFood: ["Pakistani cuisine", "Mountain trout", "Traditional soups", "Tea"],
      images: [
        "/images/destinations/fairy-meadows-1.jpg",
        "/images/destinations/fairy-meadows-2.jpg",
        "/images/destinations/fairy-meadows-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.3884,
        lng: 74.5781,
      },
    },
    "babusar-pass": {
      id: "babusar-pass",
      name: "Babusar Pass",
      district: "Diamer District",
      description:
        "A high mountain pass that connects Khyber Pakhtunkhwa to Gilgit-Baltistan, offering breathtaking panoramic views and serving as an alternative route to the Karakoram Highway.",
      image: "/images/destinations/babusar-pass.jpg",
      elevation: "4,173 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Chilas",
      distanceFromMajorCities: "65 km from Chilas, 240 km from Islamabad",
      activities: ["Scenic drives", "Photography", "Mountain viewing"],
      features: ["Panoramic vistas", "Mountain pass", "Scenic driving route", "Alpine meadows"],
      culturalImportance:
        "Babusar Pass has historically been an important trade route connecting the northern areas with mainland Pakistan. Before modern roads, it was used by traders and travelers moving between Gilgit region and the Punjab plains. The pass traverses through areas with rich cultural heritage of the Chilas and Kaghan valleys.",
      hikingRoutes: [
        {
          name: "Babusar Top Trek",
          difficulty: "Moderate",
          duration: "2-3 hours",
          description: "A hike from the roadside to higher viewpoints offering spectacular panoramic views",
        },
        {
          name: "Lulusar Lake to Babusar Trail",
          difficulty: "Moderate to Difficult",
          duration: "6-7 hours",
          description: "A challenging trail connecting Lake Lulusar to Babusar Pass through beautiful alpine terrain",
        },
      ],
      travelGuide: {
        howToReach:
          "The pass can be reached via the Kaghan Valley from Mansehra or from Chilas on the Karakoram Highway. Both routes involve several hours of driving on mountain roads.",
        transportOptions: ["Private vehicles", "Shared jeeps", "Tour packages", "NATCO buses (seasonal)"],
        travelTips: [
          "The pass is only open from late June to early October",
          "Road conditions can deteriorate after rain",
          "Weather changes rapidly - carry warm clothes",
          "Limited facilities available - bring supplies",
          "Start early to avoid afternoon clouds obstructing views",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Babusar Top Rest House", type: "Basic", priceRange: "PKR 3,000-5,000" },
          { name: "Naran hotels (40 km south)", type: "Various", priceRange: "PKR 5,000-15,000" },
          { name: "Chilas hotels (65 km north)", type: "Various", priceRange: "PKR 4,000-10,000" },
        ],
        camping: true,
        campingInfo: "Camping is possible at designated spots near the pass. Bring your own gear and supplies as facilities are minimal.",
      },
      nearbyAttractions: [
        { name: "Lulusar Lake", distance: "30 km (Kaghan side)" },
        { name: "Naran Valley", distance: "40 km (Kaghan side)" },
        { name: "Chilas Town", distance: "65 km (Gilgit side)" },
      ],
      localFood: ["Chapli kebab", "Mountain tea", "Traditional soups", "Packed meals advised"],
      images: [
        "/images/destinations/babusar-pass-1.jpg",
        "/images/destinations/babusar-pass-2.jpg",
        "/images/destinations/babusar-pass-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.2091,
        lng: 73.7590,
      },
    },
    "chilas": {
      id: "chilas",
      name: "Chilas & Rock Carvings",
      district: "Diamer District",
      description:
        "A historic town along the Karakoram Highway known for its ancient rock art and carvings dating back thousands of years, offering a glimpse into the region's rich archaeological heritage.",
      image: "/images/destinations/chilas.jpg",
      elevation: "1,265 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Chilas",
      distanceFromMajorCities: "0 km from Chilas, 130 km from Gilgit, 380 km from Islamabad",
      activities: ["Archaeological visits", "Rock art viewing", "Photography", "Cultural exploration"],
      features: ["Ancient rock carvings", "Historical artifacts", "Indus river views", "Archaeological sites"],
      culturalImportance:
        "The rock carvings around Chilas represent one of the largest collections of rock art in the world, with over 30,000 petroglyphs dating from the Stone Age to the 16th century. These carvings document the history of various civilizations that passed through this region along the ancient Silk Road, including Buddhist pilgrims, traders, and invading armies.",
      hikingRoutes: [
        {
          name: "Thalpan Rock Art Trail",
          difficulty: "Easy",
          duration: "2-3 hours",
          description: "An easy walk through the major rock art sites near Thalpan",
        },
        {
          name: "Chilas to Thor Valley",
          difficulty: "Moderate",
          duration: "5-6 hours",
          description: "A day hike to nearby Thor Valley offering views of the Indus River and surrounding mountains",
        },
      ],
      travelGuide: {
        howToReach:
          "Chilas is located along the Karakoram Highway. It's about 4-5 hours drive from Islamabad and 3-4 hours from Gilgit.",
        transportOptions: ["NATCO buses", "Private vehicles", "Shared vans", "Tour packages"],
        entryFees: "Rock Art Museum: PKR 200 for locals, PKR 500 for foreigners",
        travelTips: [
          "Summers are extremely hot - visit early morning or evening",
          "Bring water and sun protection",
          "Consider hiring a local guide to explain the historical significance",
          "Some rock art sites require short hikes to access",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Shangrila Hotel Chilas", type: "Mid-range", priceRange: "PKR 5,000-8,000" },
          { name: "PTDC Motel Chilas", type: "Mid-range", priceRange: "PKR 6,000-9,000" },
          { name: "Panorama Hotel", type: "Budget", priceRange: "PKR 3,000-5,000" },
        ],
      },
      nearbyAttractions: [
        { name: "Fairy Meadows Road", distance: "30 km" },
        { name: "Thalichi Meadows", distance: "45 km" },
        { name: "Thor Valley", distance: "20 km" },
      ],
      localFood: ["Chapli kebab", "River fish", "Traditional flatbreads", "Local-style grilled meats"],
      images: [
        "/images/destinations/chilas-1.jpg",
        "/images/destinations/chilas-2.jpg",
        "/images/destinations/chilas-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.4257,
        lng: 74.1055,
      },
    },
  },
  skardu: {
    "skardu-city": {
      id: "skardu-city",
      name: "Skardu City",
      district: "Skardu District",
      description:
        "The capital of Skardu District, nestled in the Indus valley and surrounded by towering mountains. Skardu is a gateway to some of the world's highest peaks, including K2, and serves as a base for mountaineers and trekkers. The city is known for its historic bazaars, Kharpocho Fort, and beautiful views of the Indus River.",
      image: "/images/destinations/skardu-city.jpg",
      elevation: "2,228 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Skardu City",
      distanceFromMajorCities: "0 km from Skardu, 730 km from Islamabad",
      activities: ["Exploring local bazaars", "Visiting historical sites", "Photography", "River walks"],
      features: ["Indus River", "Mountain views", "Kharpocho Fort", "Historic markets"],
      culturalImportance:
        "Skardu has been a crossroads for trade and culture for centuries, with strong Balti cultural influences. The city has historical significance with its fort overlooking the Indus River, which was built by the rulers of the Maqpon dynasty.",
      travelGuide: {
        howToReach:
          "Skardu is accessible by air via Skardu Airport (KDU) with regular flights from Islamabad, subject to weather conditions. By road, the Karakoram Highway and Skardu Road connect Skardu to Islamabad, a journey of approximately 18-20 hours.",
        transportOptions: ["Flights from Islamabad", "NATCO buses", "Private vehicles", "Local taxis"],
        travelTips: [
          "Flights can be delayed or canceled due to weather",
          "Keep extra days in your itinerary due to unpredictable weather",
          "Altitude sickness can be an issue for some visitors",
          "Make sure to have enough cash as ATMs are limited",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Serena Hotel Skardu", type: "Luxury", priceRange: "PKR 18,000-30,000" },
          { name: "Concordia Motel", type: "Mid-range", priceRange: "PKR 6,000-10,000" },
          { name: "PTDC Motel Skardu", type: "Budget", priceRange: "PKR 3,000-5,000" },
        ],
      },
      nearbyAttractions: [
        { name: "Shangrila Resort", distance: "25 km" },
        { name: "Satpara Lake", distance: "8 km" },
        { name: "Shigar Valley", distance: "32 km" },
      ],
      localFood: ["Mamtu (dumplings)", "Prapu (local soup)", "Balti tea", "Chapa (flatbread)"],
      images: [
        "/images/destinations/skardu-city-1.jpg",
        "/images/destinations/skardu-city-2.jpg",
        "/images/destinations/skardu-city-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.2955,
        lng: 75.631,
      },
    },
    "shangrila-resort": {
      id: "shangrila-resort",
      name: "Shangrila Resort (Lower Kachura Lake)",
      district: "Skardu District",
      description:
        "Often called 'Heaven on Earth', Shangrila Resort is situated around the heart-shaped Lower Kachura Lake. The resort is famous for its distinctive red-roofed buildings, lush gardens, and the breathtaking backdrop of snow-capped mountains. The crystal-clear waters of the lake reflect the surrounding landscape, creating a postcard-perfect scene.",
      image: "/images/destinations/shangrila-resort.jpg",
      elevation: "2,500 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Skardu City",
      distanceFromMajorCities: "25 km from Skardu, 755 km from Islamabad",
      activities: ["Boating on the lake", "Fine dining", "Photography", "Garden walks", "Trout fishing"],
      features: ["Heart-shaped lake", "Red-roofed buildings", "Scenic gardens", "Mountain views"],
      culturalImportance:
        "Shangrila Resort was established in 1983 and has become an iconic symbol of tourism in Pakistan. It was named after the fictional paradise described in James Hilton's novel 'Lost Horizon', as the founder believed the area's beauty matched the mythical Shangri-La.",
      travelGuide: {
        howToReach:
          "The resort is a 30-minute drive from Skardu city. Taxis and private vehicles are readily available from Skardu.",
        transportOptions: ["Hotel shuttle service", "Private vehicles", "Local taxis", "Tour packages"],
        entryFees: "Entry fee for day visitors: PKR 300 per person",
        travelTips: [
          "Book accommodation in advance during peak season",
          "Restaurant is open to non-residents",
          "Carry warm clothing even in summer",
          "Allow plenty of time for photography",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Shangrila Resort Hotel", type: "Luxury", priceRange: "PKR 15,000-25,000" },
          { name: "Shangrila Cottages", type: "Premium", priceRange: "PKR 20,000-30,000" },
        ],
      },
      nearbyAttractions: [
        { name: "Upper Kachura Lake", distance: "5 km" },
        { name: "Skardu City", distance: "25 km" },
        { name: "Katpana Desert (Cold Desert)", distance: "15 km" },
      ],
      localFood: ["Trout fish", "Continental cuisine", "Pakistani dishes", "Chinese cuisine"],
      images: [
        "/images/destinations/shangrila-resort-1.jpg",
        "/images/destinations/shangrila-resort-2.jpg",
        "/images/destinations/shangrila-resort-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.3293,
        lng: 75.5634,
      },
    },
    "upper-kachura-lake": {
      id: "upper-kachura-lake",
      name: "Upper Kachura Lake",
      district: "Skardu District",
      description:
        "A pristine alpine lake nestled among mountains at a higher elevation than Lower Kachura (Shangrila) Lake. The lake is known for its emerald-green waters, surrounded by dense forests and mountain peaks. It remains relatively untouched by commercialization, offering a more serene and authentic experience compared to the nearby Shangrila Resort.",
      image: "/images/destinations/upper-kachura-lake.jpg",
      elevation: "2,730 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Skardu City",
      distanceFromMajorCities: "30 km from Skardu, 760 km from Islamabad",
      activities: ["Swimming (seasonal)", "Hiking", "Photography", "Picnicking", "Camping"],
      features: ["Crystal clear water", "Mountain backdrop", "Pristine forest", "Natural environment"],
      culturalImportance:
        "The lake holds significance to local communities who consider it a natural treasure. According to local legends, the lake has healing properties, and its waters are considered sacred by some indigenous communities.",
      hikingRoutes: [
        {
          name: "Upper Kachura View Trail",
          difficulty: "Easy",
          duration: "1-2 hours",
          description: "A gentle trail around the lake offering different vantage points of the water and mountains",
        },
        {
          name: "Kachura to Katpana Desert Trail",
          difficulty: "Moderate",
          duration: "4-5 hours",
          description: "A fascinating hike from the lush lake area to the cold desert landscape",
        },
      ],
      travelGuide: {
        howToReach:
          "From Skardu city, it takes about 45 minutes by jeep or car. The road is partially unpaved and requires 4x4 vehicles during certain seasons.",
        transportOptions: ["Jeep hire", "Private 4x4 vehicles", "Guided tours"],
        travelTips: [
          "Road conditions can be challenging",
          "No facilities at the lake itself",
          "Bring your own food and water",
          "Take all trash with you when leaving",
        ],
      },
      accommodation: {
        hotels: [{ name: "Lake View Cottages", type: "Basic", priceRange: "PKR 5,000-8,000" }],
        camping: true,
        campingInfo:
          "Camping is permitted around the lake in designated areas. No formal facilities exist, so be prepared for wilderness camping and follow Leave No Trace principles.",
      },
      nearbyAttractions: [
        { name: "Shangrila Resort", distance: "5 km" },
        { name: "Katpana Desert", distance: "12 km" },
        { name: "Skardu City", distance: "30 km" },
      ],
      localFood: ["Fresh trout fish", "Local picnic food"],
      images: [
        "/images/destinations/upper-kachura-lake-1.jpg",
        "/images/destinations/upper-kachura-lake-2.jpg",
        "/images/destinations/upper-kachura-lake-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.3458,
        lng: 75.5512,
      },
    },
    "deosai-plains": {
      id: "deosai-plains",
      name: "Deosai National Park",
      district: "Skardu District",
      description:
        "Known as the 'Land of Giants', Deosai is one of the highest plateaus in the world. This breathtaking national park spans over 3,000 square kilometers and is renowned for its alpine meadows, wildflowers, and diverse wildlife, including the endangered Himalayan brown bear. The plains are covered with colorful wildflowers during summer, creating a carpet of colors against the backdrop of snow-capped mountains.",
      image: "/images/destinations/deosai-plains.jpg",
      elevation: "4,114 meters above sea level",
      bestTimeToVisit: "July to September",
      nearestTown: "Skardu City",
      distanceFromMajorCities: "80 km from Skardu, 810 km from Islamabad",
      activities: ["Wildlife watching", "Trekking", "Camping", "Photography", "Stargazing", "Fishing at Sheosar Lake"],
      features: ["Alpine meadows", "Himalayan brown bears", "Wildflowers", "Sheosar Lake", "High-altitude plateau"],
      culturalImportance:
        "The name 'Deosai' means 'The Land of Giants' in local language, stemming from ancient folklore that giants once inhabited this mystical plateau. The area is protected as a national park since 1993 primarily to safeguard the habitat of the Himalayan brown bear.",
      hikingRoutes: [
        {
          name: "Bara Pani to Sheosar Lake",
          difficulty: "Moderate",
          duration: "5-6 hours",
          description: "A scenic trek from the entrance of the park to the stunning Sheosar Lake",
        },
        {
          name: "Ali Malik Mar Top",
          difficulty: "Challenging",
          duration: "8-10 hours",
          description:
            "A demanding trek to one of the highest points in Deosai, offering panoramic views of the entire plateau",
        },
      ],
      travelGuide: {
        howToReach:
          "From Skardu, it's a 4-5 hour jeep journey. Alternatively, you can access it from Astore side which takes 2-3 hours from Astore town.",
        transportOptions: ["4x4 jeeps", "Organized tours", "Private vehicles with high clearance"],
        entryFees: "National Park Entry Fee: PKR 800 for locals, PKR 1,500 for foreigners",
        travelTips: [
          "Weather changes rapidly - carry appropriate clothing",
          "Oxygen levels are low due to high altitude",
          "No fuel stations or shops in the park",
          "Mobile networks don't work in most areas",
          "Carry enough supplies including drinking water",
        ],
      },
      accommodation: {
        hotels: [{ name: "Deosai Guest House", type: "Basic", priceRange: "PKR 3,000-5,000" }],
        camping: true,
        campingInfo:
          "Camping is popular in Deosai. Bring your own camping gear or rent from Skardu. Park rangers can suggest suitable camping spots. Temperatures drop significantly at night even in summer.",
      },
      nearbyAttractions: [
        { name: "Skardu City", distance: "80 km" },
        { name: "Shigar Valley", distance: "100 km" },
        { name: "Astore Valley", distance: "60 km via Astore route" },
      ],
      localFood: ["Packed meals", "Trout fish (if fishing)"],
      images: [
        "/images/destinations/deosai-plains-1.jpg",
        "/images/destinations/deosai-plains-2.jpg",
        "/images/destinations/deosai-plains-3.jpg",
      ],
      mapCoordinates: {
        lat: 34.998,
        lng: 75.4026,
      },
    },
  },
  astore: {
    "rama-lake": {
      id: "rama-lake",
      name: "Rama Lake & Meadow",
      district: "Astore District",
      description:
        "A stunning alpine lake nestled in a lush meadow surrounded by dense forests and snow-capped mountains. The crystal-clear waters of Rama Lake perfectly reflects the majestic Nanga Parbat, creating breathtaking panoramas. The surrounding meadow is carpeted with wildflowers in summer, and the area offers a serene escape into nature with minimal commercialization.",
      image: "/images/destinations/rama-lake.jpg",
      elevation: "3,300 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Astore",
      distanceFromMajorCities: "16 km from Astore, 140 km from Gilgit, 390 km from Islamabad",
      activities: ["Hiking", "Camping", "Photography", "Fishing", "Horse riding", "Picnicking"],
      features: ["Alpine lake", "Mountain views", "Pine forests", "Wildflower meadows", "Nanga Parbat backdrop"],
      culturalImportance:
        "Rama Meadows has been traditionally used by Gujjar and local herders for summer grazing. Local folklore includes stories about the lake having mystical healing properties for both humans and animals.",
      hikingRoutes: [
        {
          name: "Rama Lake Circuit",
          difficulty: "Easy",
          duration: "2-3 hours",
          description: "A gentle trail circling the lake with varying viewpoints of Nanga Parbat",
        },
        {
          name: "Rama to Rupal Valley Trek",
          difficulty: "Difficult",
          duration: "2 days",
          description:
            "A challenging trek connecting Rama Lake to the Rupal Valley on the other side of the mountain range",
        },
      ],
      travelGuide: {
        howToReach:
          "From Astore town, it's a 16 km jeep ride on a rough mountain road to Rama, taking about 1 hour. Jeeps can be hired from Astore bazaar.",
        transportOptions: [
          "4x4 jeeps from Astore",
          "Organized tours from Gilgit",
          "Private vehicles with high clearance",
        ],
        travelTips: [
          "The road can be challenging after rain",
          "No fuel stations near Rama",
          "Carry sufficient cash as there are no ATMs",
          "Mobile network is limited",
          "Weather can change rapidly - pack layers",
        ],
      },
      accommodation: {
        hotels: [
          { name: "PTDC Motel Rama", type: "Mid-range", priceRange: "PKR 5,000-8,000" },
          { name: "Rama Lake View Hotel", type: "Basic", priceRange: "PKR 3,000-5,000" },
        ],
        camping: true,
        campingInfo:
          "Camping is permitted around the meadow. Some hotels rent camping equipment. Designated camping areas exist, but facilities are minimal.",
      },
      nearbyAttractions: [
        { name: "Astore Town", distance: "16 km" },
        { name: "Rupal Valley", distance: "25 km by trekking route" },
        { name: "Chilim Village", distance: "10 km" },
      ],
      localFood: ["Trout fish", "Local bread", "Mountain tea"],
      images: [
        "/images/destinations/rama-lake-1.jpg",
        "/images/destinations/rama-lake-2.jpg",
        "/images/destinations/rama-lake-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.3562,
        lng: 74.8021,
      },
    },
    "rupal-valley": {
      id: "rupal-valley",
      name: "Rupal Valley & Nanga Parbat Base Camp",
      district: "Astore District",
      description:
        "Home to the mighty Rupal Face of Nanga Parbat, which at 4,500 meters is the highest mountain face in the world, offering spectacular trekking opportunities and breathtaking scenery for mountaineers and nature enthusiasts alike.",
      image: "/images/destinations/rupal-valley.jpg",
      elevation: "3,500 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Tarashing",
      distanceFromMajorCities: "35 km from Astore, 175 km from Gilgit",
      activities: ["Trekking", "Mountain climbing", "Photography", "Base camp expeditions"],
      features: ["Rupal Face", "Glaciers", "Alpine meadows", "Mountain streams", "Traditional villages"],
      culturalImportance:
        "Rupal Valley has been home to traditional communities for centuries, with unique cultural practices adapted to high-altitude living. The valley has witnessed numerous historic mountaineering expeditions attempting to conquer Nanga Parbat from its most challenging side.",
      hikingRoutes: [
        {
          name: "Tarashing to Rupal Base Camp",
          difficulty: "Moderate to Difficult",
          duration: "2 days",
          description: "The classic route to the base of the Rupal Face, passing through traditional villages and alpine scenery",
        },
        {
          name: "Mazeno Ridge Trek",
          difficulty: "Difficult",
          duration: "4-5 days",
          description: "A challenging trek along the ridge leading to spectacular viewpoints of the entire Nanga Parbat massif",
        },
      ],
      travelGuide: {
        howToReach:
          "From Astore, a jeep road leads to Tarashing village. From there, it's a 1-2 day trek to Rupal Base Camp.",
        transportOptions: ["4x4 jeeps to Tarashing", "Guided trekking expeditions", "Porters and guides available in Tarashing"],
        travelTips: [
          "Permits may be required for trekking beyond certain points",
          "Guides are strongly recommended for safety",
          "Weather conditions can change rapidly",
          "Proper acclimatization is essential to avoid altitude sickness",
          "Carry all necessary supplies as there are no shops beyond Tarashing",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Tarashing Guesthouse", type: "Basic", priceRange: "PKR 2,000-4,000" },
          { name: "Rupal Base Camp Huts", type: "Very basic", priceRange: "PKR 1,000-2,000" },
        ],
        camping: true,
        campingInfo: "Camping is the primary accommodation option beyond Tarashing. There are designated camping spots along the trekking route with basic facilities. It's advisable to bring your own quality camping gear.",
      },
      nearbyAttractions: [
        { name: "Tarashing Village", distance: "0 km (starting point)" },
        { name: "Rama Lake", distance: "25 km via mountain pass" },
        { name: "Astore Town", distance: "35 km" },
      ],
      localFood: ["Mountain bread", "Dried meat", "Traditional soups", "Tea with salt"],
      images: [
        "/images/destinations/rupal-valley-1.jpg",
        "/images/destinations/rupal-valley-2.jpg",
        "/images/destinations/rupal-valley-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.2455,
        lng: 74.5951,
      },
    },
  },
  ghizer: {
    "phander-valley": {
      id: "phander-valley",
      name: "Phander Valley",
      district: "Ghizer District",
      description:
        "Often called 'Little Kashmir' for its serene lake, lush green meadows, and dense forests. A peaceful paradise largely untouched by mass tourism, Phander Valley features a stunning turquoise lake surrounded by towering mountains and picturesque villages.",
      image: "/images/destinations/phander-valley.jpg",
      elevation: "2,850 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Gahkuch",
      distanceFromMajorCities: "170 km from Gilgit, 770 km from Islamabad",
      activities: ["Fishing", "Boating", "Hiking", "Village tours", "Photography"],
      features: ["Turquoise lake", "Pine forests", "Traditional villages", "Trout fishing", "Peaceful atmosphere"],
      culturalImportance:
        "Phander Valley represents the traditional lifestyle of the Ghizer region, with local communities maintaining centuries-old farming and pastoral practices. The area has remained relatively isolated, preserving authentic cultural traditions and a way of life that has changed little over generations.",
      hikingRoutes: [
        {
          name: "Phander Lake Circuit",
          difficulty: "Easy",
          duration: "2-3 hours",
          description: "A leisurely walk around Phander Lake offering beautiful views of surrounding mountains and villages",
        },
        {
          name: "Phander to Shandur Trek",
          difficulty: "Moderate",
          duration: "3 days",
          description: "A multi-day trek from Phander Valley to the famous Shandur Pass, through stunning landscapes",
        },
      ],
      travelGuide: {
        howToReach:
          "From Gilgit, it's a 5-6 hour drive along the Ghizer Road. Public transportation and private vehicles are available from Gilgit.",
        transportOptions: ["NATCO buses", "Private vehicles", "Shared vans", "Organized tours"],
        travelTips: [
          "The road can be challenging during or after rain",
          "Limited accommodation options - book in advance during peak season",
          "Bring warm clothing even in summer as nights are cold",
          "Fishing permits may be required for trout fishing",
          "Respect local customs and traditions",
        ],
      },
      accommodation: {
        hotels: [
          { name: "PTDC Motel Phander", type: "Mid-range", priceRange: "PKR 5,000-8,000" },
          { name: "Phander Lake Inn", type: "Basic", priceRange: "PKR 3,000-5,000" },
          { name: "Ghizer Valley Resort", type: "Mid-range", priceRange: "PKR 6,000-9,000" },
        ],
        camping: true,
        campingInfo: "Camping is permitted in designated areas around the lake. Some local families also offer homestay experiences for travelers seeking authentic cultural immersion.",
      },
      nearbyAttractions: [
        { name: "Gahkuch Town", distance: "45 km" },
        { name: "Shandur Pass", distance: "90 km" },
        { name: "Yasin Valley", distance: "60 km" },
      ],
      localFood: ["Fresh trout", "Local bread", "Traditional soups", "Yak cheese", "Apricot products"],
      images: [
        "/images/destinations/phander-valley-1.jpg",
        "/images/destinations/phander-valley-2.jpg",
        "/images/destinations/phander-valley-3.jpg",
      ],
      mapCoordinates: {
        lat: 36.1172,
        lng: 73.4158,
      },
    },
    "yasin-valley": {
      id: "yasin-valley",
      name: "Yasin Valley",
      district: "Ghizer District",
      description:
        "A remote and culturally rich valley known for its hospitality, traditional lifestyle, and pristine natural beauty with terraced fields and fruit orchards. Yasin is considered one of the most beautiful valleys in Gilgit-Baltistan but remains off the beaten path for most tourists.",
      image: "/images/destinations/yasin-valley.jpg",
      elevation: "2,600 meters above sea level",
      bestTimeToVisit: "May to September",
      nearestTown: "Gahkuch",
      distanceFromMajorCities: "150 km from Gilgit, 750 km from Islamabad",
      activities: ["Cultural experiences", "Hiking", "Photography", "Fruit picking (in season)"],
      features: ["Terraced fields", "Traditional architecture", "Fruit orchards", "Remote villages", "Mountain streams"],
      culturalImportance:
        "Yasin Valley has a unique cultural heritage influenced by its historical role as a gateway between Central Asia and South Asia. The valley has its own distinct language, traditions, and architectural style. Local communities have preserved ancient customs, folk music, and traditional crafts despite modernization in other parts of the region.",
      hikingRoutes: [
        {
          name: "Darkot Pass Trek",
          difficulty: "Difficult",
          duration: "3-4 days",
          description: "A challenging trek from Yasin Valley to Broghil Valley in Upper Chitral, crossing the historic Darkot Pass",
        },
        {
          name: "Yasin River Trail",
          difficulty: "Easy to Moderate",
          duration: "1 day",
          description: "A scenic day hike along the Yasin River connecting several traditional villages and orchards",
        },
      ],
      travelGuide: {
        howToReach:
          "From Gilgit, take the Ghizer Road to Gahkuch, then continue to Yasin Valley. The journey takes 6-7 hours by car.",
        transportOptions: ["Private vehicles", "Shared jeeps from Gahkuch", "Weekly NATCO bus service"],
        travelTips: [
          "Arrange accommodation in advance as options are limited",
          "Foreign visitors may need to register with local authorities",
          "Mobile network coverage is limited - prepare accordingly",
          "Respect local customs - dress modestly and ask permission before photographing people",
          "Bring necessary medications as medical facilities are basic",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Yasin Guesthouse", type: "Basic", priceRange: "PKR 2,000-4,000" },
          { name: "Thui Valley Resort", type: "Basic", priceRange: "PKR 3,000-5,000" },
        ],
        camping: true,
        campingInfo: "Camping is possible with local permission. Homestays with local families are a popular and culturally immersive accommodation option.",
      },
      nearbyAttractions: [
        { name: "Darkot Village", distance: "25 km" },
        { name: "Thui Valley", distance: "15 km" },
        { name: "Gahkuch Town", distance: "60 km" },
      ],
      localFood: ["Balay (local bread)", "Fresh fruits", "Walnut dishes", "Local cheese", "Mountain herbs tea"],
      images: [
        "/images/destinations/yasin-valley-1.jpg",
        "/images/destinations/yasin-valley-2.jpg",
        "/images/destinations/yasin-valley-3.jpg",
      ],
      mapCoordinates: {
        lat: 36.3837,
        lng: 73.3008,
      },
    },
  },
  nagar: {
    "hopper-glacier": {
      id: "hopper-glacier",
      name: "Hopper Glacier & Valley",
      district: "Nagar District",
      description:
        "A massive glacier accessible by a relatively easy trek, offering spectacular views of Spantik and Diran peaks. Hopper Glacier provides visitors a chance to experience glacial environments up close without the technical climbing skills required for more challenging areas.",
      image: "/images/destinations/hopper-glacier.jpg",
      elevation: "2,900 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Nagar",
      distanceFromMajorCities: "65 km from Gilgit, 665 km from Islamabad",
      activities: ["Glacier trekking", "Photography", "Camping", "Peak viewing"],
      features: ["Massive glacier", "Mountain views", "Traditional villages", "Alpine wildflowers", "Pristine environment"],
      culturalImportance:
        "Hopper Valley is home to traditional communities with unique cultural practices that have adapted to life beside glaciers for centuries. Local folklore contains stories about glacial spirits and natural phenomena. The area represents the delicate relationship between mountain communities and the glacial environments that both sustain and threaten their existence.",
      hikingRoutes: [
        {
          name: "Hopper Village to Glacier View",
          difficulty: "Easy to Moderate",
          duration: "3-4 hours",
          description: "A relatively easy trek from Hopper Village to a viewpoint overlooking the glacier",
        },
        {
          name: "Hopper to Hinarchi Glacier",
          difficulty: "Moderate",
          duration: "6-7 hours",
          description: "A day trek connecting Hopper Glacier to the nearby Hinarchi Glacier through beautiful terrain",
        },
      ],
      travelGuide: {
        howToReach:
          "From Gilgit, take the Karakoram Highway to Nagar Valley (2-3 hours), then a jeep track leads to Hopper Village (1 hour). From there, it's a 1-2 hour hike to the glacier viewpoint.",
        transportOptions: ["Private vehicles to Nagar", "Shared jeeps from Nagar to Hopper Village", "Guided tours from Gilgit"],
        travelTips: [
          "Wear proper hiking boots with ankle support for glacier walks",
          "The trail can be slippery and unstable near the glacier",
          "Weather changes rapidly - carry rain gear and warm layers",
          "Walking on the glacier requires a guide for safety",
          "Accommodation is limited - book in advance during peak season",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Hopper Valley Guesthouse", type: "Basic", priceRange: "PKR 3,000-5,000" },
          { name: "Mountain View Cottage", type: "Basic", priceRange: "PKR 2,500-4,000" },
        ],
        camping: true,
        campingInfo: "Camping is possible near Hopper Village with basic facilities. For camping near the glacier, guides are recommended for site selection and safety.",
      },
      nearbyAttractions: [
        { name: "Nagar Village", distance: "15 km" },
        { name: "Rush Lake", distance: "30 km (via trekking route)" },
        { name: "Spantik Base Camp", distance: "25 km (via trekking route)" },
      ],
      localFood: ["Chapshuro (meat-filled bread)", "Local apples and apricots", "Traditional soups", "Walnut products"],
      images: [
        "/images/destinations/hopper-glacier-1.jpg",
        "/images/destinations/hopper-glacier-2.jpg",
        "/images/destinations/hopper-glacier-3.jpg",
      ],
      mapCoordinates: {
        lat: 36.2109,
        lng: 74.5984,
      },
    },
  },
  shigar: {
    "shigar-fort": {
      id: "shigar-fort",
      name: "Shigar Fort",
      district: "Shigar District",
      description:
        "A 400-year-old fort converted into a heritage hotel, showcasing remarkable Baltistani architecture and cultural heritage. Also known as Fong Khar or 'Palace on the Rock', this meticulously restored fort offers visitors a glimpse into the royal history of the region.",
      image: "/images/destinations/shigar-fort.jpg",
      elevation: "2,300 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Shigar Town",
      distanceFromMajorCities: "32 km from Skardu, 762 km from Islamabad",
      activities: ["Historical tour", "Cultural experiences", "Museum visits", "Architecture appreciation"],
      features: ["Historical architecture", "Royal chambers", "Museum displays", "Heritage gardens", "Cultural artifacts"],
      culturalImportance:
        "Shigar Fort was the seat of the Raja of Shigar and represents the pinnacle of Balti architecture and craftsmanship. The fort showcases a unique blend of Tibetan, Kashmiri, and Central Asian influences. It was painstakingly restored by the Aga Khan Cultural Service Pakistan, preserving traditional building techniques and materials. The fort complex includes the 14th-century Amburiq Mosque, one of the oldest in the region.",
      hikingRoutes: [
        {
          name: "Shigar Fort to Jarbasho Village",
          difficulty: "Easy",
          duration: "2-3 hours",
          description: "A pleasant walk through traditional Balti villages with views of the Shigar Valley",
        },
        {
          name: "Shigar Valley Heritage Trail",
          difficulty: "Easy to Moderate",
          duration: "4-5 hours",
          description: "A cultural trail connecting historical sites including ancient mosques and traditional houses",
        },
      ],
      travelGuide: {
        howToReach:
          "From Skardu, it's a 45-minute drive to Shigar Fort. Regular transport options are available from Skardu.",
        transportOptions: ["Private vehicles", "Shared jeeps", "Organized tours", "Hotel shuttle (by arrangement)"],
        entryFees: "Entry fee for non-residents: PKR 500 per person (waived for hotel guests)",
        travelTips: [
          "The fort functions as both a museum and a heritage hotel",
          "Consider staying overnight for the full experience",
          "Photography is generally permitted but may be restricted in some areas",
          "Guided tours provide valuable historical context",
          "Respectful attire is recommended when visiting the mosque",
        ],
      },
      accommodation: {
        hotels: [
          { name: "Serena Shigar Fort", type: "Luxury", priceRange: "PKR 25,000-40,000" },
          { name: "Shigar Guest House", type: "Mid-range", priceRange: "PKR 8,000-12,000" },
          { name: "Shigar Valley Inn", type: "Budget", priceRange: "PKR 4,000-6,000" },
        ],
      },
      nearbyAttractions: [
        { name: "Amburiq Mosque", distance: "0.2 km" },
        { name: "Shigar Cold Desert", distance: "5 km" },
        { name: "Shigar Valley", distance: "Surrounding area" },
        { name: "Askole Village", distance: "100 km" },
      ],
      localFood: ["Balti cuisine", "Traditional bread", "Apricot products", "Walnuts", "Mountain tea"],
      images: [
        "/images/destinations/shigar-fort-1.jpg",
        "/images/destinations/shigar-fort-2.jpg",
        "/images/destinations/shigar-fort-3.jpg",
      ],
      mapCoordinates: {
        lat: 35.4306,
        lng: 75.7346,
      },
    },
  },
}

// Emoji mapping for activities
const activityEmojis: Record<string, string> = {
  Trekking: "🥾",
  Hiking: "🚶‍♂️",
  Camping: "⛺",
  Photography: "📸",
  "Mountain viewing": "🏔️",
  "Scenic viewpoints": "🔭",
  "Cultural tours": "🏛️",
  Shopping: "🛍️",
  "Village walks": "🏘️",
  "Historical sightseeing": "🏺",
  "Cultural exploration": "🎭",
  "Wildlife spotting": "🦌",
  "Glacier viewing": "❄️",
  Skiing: "🎿",
  Picnicking: "🧺",
  Boating: "🚣‍♂️",
  "Jet skiing": "🏄‍♂️",
  "Lakeside relaxation": "🏖️",
  "Border viewing": "🚩",
  "High-altitude experience": "🧗‍♂️",
  "Museum visit": "🖼️",
  "Cultural insights": "📚",
  "Heritage site visits": "🏰",
  "Local market shopping": "🛒",
  "Exploring local bazaars": "🏪",
  "Visiting historical sites": "🗿",
  "River walks": "🌊",
  "Fine dining": "🍽️",
  "Garden walks": "🌷",
  "Trout fishing": "🎣",
  "Wildlife watching": "🦁",
  Stargazing: "✨",
  "Scenic drives": "🚗",
  "Horse riding": "🐎",
  Fishing: "🎣",
  "Village tours": "🏡",
  "Fruit picking": "🍎",
  "Cultural experiences": "👳‍♂️",
  "Mountain climbing": "🧗‍♀️",
  "Base camp expeditions": "🏕️",
  "Museum visits": "🏛️",
  "Architecture appreciation": "🏛️",
  Exploration: "🧭",
  Swimming: "🏊‍♂️",
  default: "🌟",
}

// Function to get appropriate emoji for an activity
const getActivityEmoji = (activity: string): string => {
  for (const [key, emoji] of Object.entries(activityEmojis)) {
    if (activity.includes(key)) {
      return emoji
    }
  }
  return activityEmojis.default
}

// Season emoji mapping
const seasonEmojis: Record<string, string> = {
  January: "❄️",
  February: "❄️",
  March: "🌱",
  April: "🌱",
  May: "🌸",
  June: "☀️",
  July: "☀️",
  August: "☀️",
  September: "🍂",
  October: "🍂",
  November: "🍂",
  December: "❄️",
  Winter: "❄️",
  Spring: "🌱",
  Summer: "☀️",
  Autumn: "🍂",
  Fall: "🍂",
  Year: "📅",
}

// Function to get season emoji
const getSeasonEmoji = (timeString: string): string => {
  for (const [key, emoji] of Object.entries(seasonEmojis)) {
    if (timeString.includes(key)) {
      return emoji
    }
  }
  return "🗓️"
}

// Difficulty emoji mapping
const difficultyEmojis: Record<string, string> = {
  Easy: "🟢",
  Moderate: "🟠",
  Challenging: "🔴",
  Difficult: "⚠️",
  "Moderate to Difficult": "🟠⚠️",
}

export default function DestinationDetail() {
  const [, params] = useRoute("/destination/:districtId/:destinationId")
  const districtId = params?.districtId || ""
  const destinationId = params?.destinationId || ""
  const [destination, setDestination] = useState<Destination | null>(null)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isSaved, setIsSaved] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    // In a real application, you would fetch this data from an API
    let destinationDetails = destinationDetailsData[districtId]?.[destinationId]

    // If destination not found, try to create a fallback
    if (!destinationDetails && districtId) {
      // Create a basic placeholder for the destination
      const fallbackDestination: Destination = {
        id: destinationId,
        name: destinationId
          .split("-")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" "),
        district: `${districtId.charAt(0).toUpperCase() + districtId.slice(1)} District`,
        description: "Information about this destination is being updated. Please check back soon for more details.",
        image: "/images/destinations/placeholder.jpg",
        elevation: "Information unavailable",
        bestTimeToVisit: "Information unavailable",
        nearestTown: "Information unavailable",
        distanceFromMajorCities: "Information unavailable",
        activities: ["Exploration", "Photography", "Hiking", "Cultural experiences"],
        mapCoordinates: {
          // Fallback coordinates near the center of Gilgit-Baltistan
          lat: 35.8888,
          lng: 74.4644,
        },
      }

      destinationDetails = fallbackDestination
    }

    if (destinationDetails) {
      setDestination(destinationDetails)
    }
  }, [districtId, destinationId])

  if (!destination) {
    return (
      <div className="container mx-auto px-4 py-8 bg-gradient-to-b from-blue-50 via-sky-50 to-indigo-50 min-h-screen">
        <div className="text-center py-12 bg-white rounded-xl shadow-lg">
          <p className="text-gray-500 mb-4">
            😕 Destination not found. Please check the URL or go back to destinations.
          </p>
          <Link
            href="/destinations"
            className="inline-flex items-center text-white bg-[#107373] px-4 py-2 rounded-full hover:bg-[#0a5c5c] transition-all"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to destinations
          </Link>
        </div>
      </div>
    )
  }

  const nextImage = () => {
    if (destination.images && destination.images.length > 0) {
      setActiveImageIndex((prevIndex) => (prevIndex + 1) % destination.images!.length)
    }
  }

  const prevImage = () => {
    if (destination.images && destination.images.length > 0) {
      setActiveImageIndex((prevIndex) => (prevIndex - 1 + destination.images!.length) % destination.images!.length)
    }
  }

  return (
    <>
      <Navigation />
      <div className="container mx-auto px-4 py-8 bg-gradient-to-b from-blue-50 via-sky-50 to-indigo-50 min-h-screen">
        <Link
          href={`/destination/${districtId}`}
          className="inline-flex items-center text-[#107373] mb-6 hover:underline transition-all hover:text-[#0a5c5c]"
        >
          <ArrowLeft size={18} className="mr-2" />
          Back to {destination.district} destinations
        </Link>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-10">
          {/* Hero Image */}
          <div className="relative h-80 md:h-96 lg:h-[500px] w-full">
            <img
              src={destination.images?.[activeImageIndex] || destination.image || "/placeholder.svg"}
              alt={destination.name}
              className="w-full h-full object-cover"
            />

            {/* Image navigation arrows */}
            {destination.images && destination.images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full transition-all"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full transition-all"
                  aria-label="Next image"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}

            {/* Image gallery thumbnails */}
            {destination.images && destination.images.length > 1 && (
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                {destination.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImageIndex(index)}
                    className={`w-12 h-8 rounded-sm overflow-hidden border-2 ${
                      activeImageIndex === index ? "border-[#107373]" : "border-white/50"
                    }`}
                  >
                    <img src={img || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Image counter */}
            {destination.images && destination.images.length > 1 && (
              <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                {activeImageIndex + 1} / {destination.images.length}
              </div>
            )}
          </div>

          <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between">
              <div className="md:w-2/3">
                <div className="flex items-start justify-between">
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                    {destination.name}{" "}
                    {destination.name.includes("Lake")
                      ? "🌊"
                      : destination.name.includes("Fort")
                        ? "🏰"
                        : destination.name.includes("Meadows")
                          ? "🌿"
                          : "🗻"}
                  </h1>
                  <div className="flex gap-2 md:hidden">
                    <button
                      onClick={() => setIsSaved(!isSaved)}
                      className={`p-2 rounded-full ${
                        isSaved ? "bg-red-100 text-red-500" : "bg-gray-100 text-gray-500"
                      } hover:bg-gray-200 transition-all`}
                    >
                      <Heart size={20} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                    <button className="p-2 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-all">
                      <Share2 size={20} />
                    </button>
                  </div>
                </div>
                <div className="flex items-center text-gray-600 mb-6">
                  <MapPin size={16} className="mr-1 text-[#107373]" />
                  <span>{destination.district}, Gilgit-Baltistan, Pakistan</span>
                </div>

                <div className="prose max-w-none">
                  <p className="text-gray-700 mb-6 text-lg leading-relaxed">{destination.description}</p>
                </div>
              </div>

              <div className="md:w-1/3 mt-6 md:mt-0 md:ml-8 bg-gradient-to-br from-sky-50 to-white p-5 rounded-xl shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-800">✨ Quick Info</h3>
                  <div className="hidden md:flex gap-2">
                    <button
                      onClick={() => setIsSaved(!isSaved)}
                      className={`p-2 rounded-full ${
                        isSaved ? "bg-red-100 text-red-500" : "bg-gray-100 text-gray-500"
                      } hover:bg-gray-200 transition-all`}
                      title={isSaved ? "Remove from saved" : "Save this destination"}
                    >
                      <Heart size={20} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                    <button
                      className="p-2 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-all"
                      title="Share this destination"
                    >
                      <Share2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start">
                    <Mountain size={20} className="text-[#107373] mt-1 mr-3 flex-shrink-0" />
                    <div>
                      <span className="text-sm font-medium text-gray-700 block">Elevation</span>
                      <span className="text-gray-600">{destination.elevation}</span>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <Calendar size={20} className="text-[#107373] mt-1 mr-3 flex-shrink-0" />
                    <div>
                      <span className="text-sm font-medium text-gray-700 block">Best Time to Visit</span>
                      <span className="text-gray-600">
                        {getSeasonEmoji(destination.bestTimeToVisit)} {destination.bestTimeToVisit}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <MapPin size={20} className="text-[#107373] mt-1 mr-3 flex-shrink-0" />
                    <div>
                      <span className="text-sm font-medium text-gray-700 block">Nearest Town</span>
                      <span className="text-gray-600">🏙️ {destination.nearestTown}</span>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <NavigationIcon size={20} className="text-[#107373] mt-1 mr-3 flex-shrink-0" />
                    <div>
                      <span className="text-sm font-medium text-gray-700 block">Distance</span>
                      <span className="text-gray-600">🚗 {destination.distanceFromMajorCities}</span>
                    </div>
                  </div>

                  {destination.travelGuide?.entryFees && (
                    <div className="flex items-start">
                      <Compass size={20} className="text-[#107373] mt-1 mr-3 flex-shrink-0" />
                      <div>
                        <span className="text-sm font-medium text-gray-700 block">Entry Fee</span>
                        <span className="text-gray-600">💰 {destination.travelGuide.entryFees}</span>
                      </div>
                    </div>
                  )}

                  {/* Weather indicator (simplified) */}
                  <div className="flex items-start">
                    <Sun size={20} className="text-[#107373] mt-1 mr-3 flex-shrink-0" />
                    <div>
                      <span className="text-sm font-medium text-gray-700 block">Current Season</span>
                      <span className="text-gray-600">
                        {new Date().getMonth() >= 5 && new Date().getMonth() <= 8
                          ? "☀️ Summer - Great time to visit!"
                          : new Date().getMonth() >= 9 && new Date().getMonth() <= 10
                            ? "🍂 Autumn - Beautiful colors"
                            : new Date().getMonth() >= 11 || new Date().getMonth() <= 1
                              ? "❄️ Winter - Cold, limited access"
                              : "🌱 Spring - Weather improving"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick action buttons */}
                <div className="mt-6 space-y-2">
                  <a
                    href="#map"
                    className="flex items-center justify-center w-full bg-[#107373] text-white py-2 rounded-lg hover:bg-[#0a5c5c] transition-all"
                  >
                    <Map size={18} className="mr-2" />
                    View on Map
                  </a>
                  <a
                    href="#accommodation"
                    className="flex items-center justify-center w-full bg-white border border-[#107373] text-[#107373] py-2 rounded-lg hover:bg-sky-50 transition-all"
                  >
                    <Building size={18} className="mr-2" />
                    Find Accommodation
                  </a>
                </div>
              </div>
            </div>

            {/* Navigation tabs */}
            <div className="mt-10 border-b border-gray-200">
              <nav className="flex space-x-8">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "overview"
                      ? "border-[#107373] text-[#107373]"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab("activities")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "activities"
                      ? "border-[#107373] text-[#107373]"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Activities
                </button>
                <button
                  onClick={() => setActiveTab("travel")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "travel"
                      ? "border-[#107373] text-[#107373]"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Travel Guide
                </button>
                <button
                  onClick={() => setActiveTab("stay")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "stay"
                      ? "border-[#107373] text-[#107373]"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Where to Stay
                </button>
              </nav>
            </div>

            {/* Tab content */}
            <div className="py-8">
              {/* Overview Tab */}
              {activeTab === "overview" && (
                <div>
                  {/* Key Features */}
                  {destination.features && destination.features.length > 0 && (
                    <div className="mb-10">
                      <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                        <Star className="mr-2 text-[#107373]" size={22} />
                        Key Features
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {destination.features.map((feature, index) => (
                          <span
                            key={index}
                            className="bg-sky-100 text-sky-800 px-3 py-1.5 rounded-full text-sm flex items-center"
                          >
                            {feature.includes("lake") || feature.includes("water")
                              ? "🌊"
                              : feature.includes("mountain")
                                ? "🏔️"
                                : feature.includes("forest") || feature.includes("tree")
                                  ? "🌲"
                                  : feature.includes("wildlife")
                                    ? "🦌"
                                    : feature.includes("historic") || feature.includes("heritage")
                                      ? "🏛️"
                                      : feature.includes("garden") || feature.includes("flower")
                                        ? "🌷"
                                        : feature.includes("view")
                                          ? "🔭"
                                          : "✨"}
                            <span className="ml-1">{feature}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cultural Importance */}
                  {destination.culturalImportance && (
                    <div className="mb-10">
                      <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                        <Info className="mr-2 text-[#107373]" size={22} />
                        Cultural & Historical Importance
                      </h2>
                      <div className="bg-amber-50 border-l-4 border-amber-500 p-5 rounded-r-lg">
                        <p className="text-gray-700 italic">{destination.culturalImportance}</p>
                      </div>
                    </div>
                  )}

                  {/* Local Food */}
                  {destination.localFood && destination.localFood.length > 0 && (
                    <div className="mb-10">
                      <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                        <Utensils className="mr-2 text-[#107373]" size={22} />
                        Local Cuisine
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {destination.localFood.map((food, index) => (
                          <div
                            key={index}
                            className="flex items-center bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-all"
                          >
                            <span className="text-2xl mr-3">
                              {food.toLowerCase().includes("fish")
                                ? "🐟"
                                : food.toLowerCase().includes("soup")
                                  ? "🍲"
                                  : food.toLowerCase().includes("tea")
                                    ? "🍵"
                                    : food.toLowerCase().includes("bread")
                                      ? "🍞"
                                      : food.toLowerCase().includes("dumpling")
                                        ? "🥟"
                                        : food.toLowerCase().includes("pancake")
                                          ? "🥞"
                                          : "🍽️"}
                            </span>
                            <span className="text-gray-700">{food}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Nearby Attractions */}
                  {destination.nearbyAttractions && destination.nearbyAttractions.length > 0 && (
                    <div className="mb-10">
                      <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                        <Compass className="mr-2 text-[#107373]" size={22} />
                        Nearby Attractions
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {destination.nearbyAttractions.map((attraction, index) => (
                          <div
                            key={index}
                            className="flex items-center bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all"
                          >
                            <div className="bg-sky-100 p-2 rounded-full mr-3 text-[#107373]">
                              <MapPin size={18} />
                            </div>
                            <div>
                              <span className="text-gray-800 font-medium">{attraction.name}</span>
                              <span className="text-gray-500 text-sm block">{attraction.distance}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Activities Tab */}
              {activeTab === "activities" && (
                <div>
                  {/* Activities */}
                  <div className="mb-10">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                      <Activity className="mr-2 text-[#107373]" size={22} />
                      Activities & Experiences
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {destination.activities.map((activity, index) => (
                        <div
                          key={index}
                          className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col items-center text-center hover:shadow-md transition-all"
                        >
                          <span className="text-3xl mb-2">{getActivityEmoji(activity)}</span>
                          <span className="text-gray-700">{activity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hiking Routes */}
                  {destination.hikingRoutes && destination.hikingRoutes.length > 0 && (
                    <div className="mb-10">
                      <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                        <Mountain className="mr-2 text-[#107373]" size={22} />
                        Trekking & Hiking Routes
                      </h2>
                      <div className="space-y-6">
                        {destination.hikingRoutes.map((route, index) => (
                          <div
                            key={index}
                            className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-all"
                          >
                            <div className="flex items-start justify-between">
                              <h3 className="text-lg font-medium text-gray-800 flex items-center">
                                <span className="mr-2">🥾</span>
                                {route.name}
                              </h3>
                              <span
                                className={`text-sm font-medium px-3 py-1 rounded-full ${
                                  route.difficulty.includes("Easy")
                                    ? "bg-green-100 text-green-800"
                                    : route.difficulty.includes("Moderate") && !route.difficulty.includes("Difficult")
                                      ? "bg-orange-100 text-orange-800"
                                      : "bg-red-100 text-red-800"
                                }`}
                              >
                                {difficultyEmojis[route.difficulty] || "⚠️"} {route.difficulty}
                              </span>
                            </div>
                            <div className="flex items-center mt-3 mb-3 text-sm text-gray-600">
                              <Clock size={16} className="mr-1" />
                              Duration: {route.duration}
                            </div>
                            <p className="text-gray-700">{route.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Best Seasons for Activities */}
                  <div className="mb-10">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                      <Calendar className="mr-2 text-[#107373]" size={22} />
                      Best Seasons for Activities
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                        <div className="text-4xl mb-2">❄️</div>
                        <h3 className="font-medium text-gray-800 mb-1">Winter</h3>
                        <p className="text-sm text-gray-600">Dec - Feb</p>
                        <div className="mt-3 text-sm">
                          {destination.bestTimeToVisit.toLowerCase().includes("winter") ||
                          destination.bestTimeToVisit.toLowerCase().includes("december") ||
                          destination.bestTimeToVisit.toLowerCase().includes("january") ||
                          destination.bestTimeToVisit.toLowerCase().includes("february") ? (
                            <span className="text-green-600">✓ Recommended</span>
                          ) : (
                            <span className="text-red-600">✗ Not ideal</span>
                          )}
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                          {destination.bestTimeToVisit.toLowerCase().includes("ski")
                            ? "Perfect for skiing"
                            : "Cold temperatures, possible snow"}
                        </p>
                      </div>

                      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                        <div className="text-4xl mb-2">🌱</div>
                        <h3 className="font-medium text-gray-800 mb-1">Spring</h3>
                        <p className="text-sm text-gray-600">Mar - May</p>
                        <div className="mt-3 text-sm">
                          {destination.bestTimeToVisit.toLowerCase().includes("spring") ||
                          destination.bestTimeToVisit.toLowerCase().includes("march") ||
                          destination.bestTimeToVisit.toLowerCase().includes("april") ||
                          destination.bestTimeToVisit.toLowerCase().includes("may") ? (
                            <span className="text-green-600">✓ Recommended</span>
                          ) : (
                            <span className="text-gray-600">⟳ Moderate</span>
                          )}
                        </div>
                        <p className="mt-2 text-xs text-gray-500">Warming temperatures, wildflowers begin to bloom</p>
                      </div>

                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                        <div className="text-4xl mb-2">☀️</div>
                        <h3 className="font-medium text-gray-800 mb-1">Summer</h3>
                        <p className="text-sm text-gray-600">Jun - Aug</p>
                        <div className="mt-3 text-sm">
                          {destination.bestTimeToVisit.toLowerCase().includes("summer") ||
                          destination.bestTimeToVisit.toLowerCase().includes("june") ||
                          destination.bestTimeToVisit.toLowerCase().includes("july") ||
                          destination.bestTimeToVisit.toLowerCase().includes("august") ? (
                            <span className="text-green-600">✓ Recommended</span>
                          ) : (
                            <span className="text-gray-600">⟳ Moderate</span>
                          )}
                        </div>
                        <p className="mt-2 text-xs text-gray-500">Peak season, ideal weather for most activities</p>
                      </div>

                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
                        <div className="text-4xl mb-2">🍂</div>
                        <h3 className="font-medium text-gray-800 mb-1">Autumn</h3>
                        <p className="text-sm text-gray-600">Sep - Nov</p>
                        <div className="mt-3 text-sm">
                          {destination.bestTimeToVisit.toLowerCase().includes("autumn") ||
                          destination.bestTimeToVisit.toLowerCase().includes("fall") ||
                          destination.bestTimeToVisit.toLowerCase().includes("september") ||
                          destination.bestTimeToVisit.toLowerCase().includes("october") ? (
                            <span className="text-green-600">✓ Recommended</span>
                          ) : (
                            <span className="text-gray-600">⟳ Moderate</span>
                          )}
                        </div>
                        <p className="mt-2 text-xs text-gray-500">Beautiful colors, fewer crowds, cooler temperatures</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Travel Guide Tab */}
              {activeTab === "travel" && (
                <div>
                  {destination.travelGuide ? (
                    <>
                      <div className="mb-10">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                          <NavigationIcon className="mr-2 text-[#107373]" size={22} />
                          How to Reach
                        </h2>
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                          <p className="text-gray-700 mb-6">{destination.travelGuide.howToReach}</p>

                          <h3 className="text-lg font-medium text-gray-800 mb-3 flex items-center">
                            <Compass className="mr-2 text-[#107373]" size={18} />
                            Transport Options
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                            {destination.travelGuide.transportOptions.map((option, index) => (
                              <div key={index} className="flex items-center bg-sky-50 p-3 rounded-lg">
                                <span className="mr-2">
                                  {option.toLowerCase().includes("flight")
                                    ? "✈️"
                                    : option.toLowerCase().includes("bus")
                                      ? "🚌"
                                      : option.toLowerCase().includes("jeep")
                                        ? "🚙"
                                        : option.toLowerCase().includes("taxi")
                                          ? "🚕"
                                          : option.toLowerCase().includes("tour")
                                            ? "🧭"
                                            : option.toLowerCase().includes("horse")
                                              ? "🐎"
                                              : "🚗"}
                                </span>
                                <span className="text-gray-700">{option}</span>
                              </div>
                            ))}
                          </div>

                          <h3 className="text-lg font-medium text-gray-800 mb-3 flex items-center">
                            <AlertTriangle className="mr-2 text-[#107373]" size={18} />
                            Travel Tips
                          </h3>
                          <ul className="space-y-2">
                            {destination.travelGuide.travelTips.map((tip, index) => (
                              <li key={index} className="flex items-start">
                                <span className="text-[#107373] mr-2 mt-1">•</span>
                                <span className="text-gray-700">{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Map */}
                      {destination.mapCoordinates && (
                        <div className="mb-10" id="map">
                          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                            <Map className="mr-2 text-[#107373]" size={22} />
                            Location & Map
                          </h2>
                          <div className="bg-white border border-gray-200 rounded-lg p-4">
                            <GoogleMapComponent
                              center={destination.mapCoordinates}
                              markerTitle={destination.name}
                              height="400px"
                              zoom={12}
                            />
                            <p className="text-gray-700 mt-4 text-center">
                              📍 GPS Coordinates: {destination.mapCoordinates.lat.toFixed(4)},{" "}
                              {destination.mapCoordinates.lng.toFixed(4)}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Weather Information */}
                      <div className="mb-10">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                          <Sun className="mr-2 text-[#107373]" size={22} />
                          Weather Information
                        </h2>
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                          <p className="text-gray-700 mb-4">
                            Weather in {destination.name} varies significantly throughout the year. Here's what to expect
                            during different seasons:
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-start">
                              <div className="bg-blue-100 p-2 rounded-full mr-3 text-blue-600">
                                <Snowflake size={18} />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-800">Winter (Dec-Feb)</h4>
                                <p className="text-sm text-gray-600">
                                  {destination.elevation.includes("4,")
                                    ? "Very cold temperatures, heavy snowfall, limited accessibility."
                                    : destination.elevation.includes("3,")
                                      ? "Cold temperatures, possible snow, reduced accessibility."
                                      : "Cool to cold temperatures, occasional snow at higher elevations."}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-start">
                              <div className="bg-green-100 p-2 rounded-full mr-3 text-green-600">
                                <Wind size={18} />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-800">Spring (Mar-May)</h4>
                                <p className="text-sm text-gray-600">
                                  Mild temperatures, occasional rain, wildflowers begin to bloom.
                                  {destination.elevation.includes("3,") && " Snow may persist at higher elevations."}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-start">
                              <div className="bg-yellow-100 p-2 rounded-full mr-3 text-yellow-600">
                                <Sun size={18} />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-800">Summer (Jun-Aug)</h4>
                                <p className="text-sm text-gray-600">
                                  {destination.elevation.includes("4,")
                                    ? "Mild days, cool nights, occasional afternoon thunderstorms."
                                    : destination.elevation.includes("3,")
                                      ? "Pleasant temperatures, warm days, cool nights, best time for most activities."
                                      : "Warm to hot days, mild nights, ideal for most activities."}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-start">
                              <div className="bg-orange-100 p-2 rounded-full mr-3 text-orange-600">
                                <CloudRain size={18} />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-800">Autumn (Sep-Nov)</h4>
                                <p className="text-sm text-gray-600">
                                  Cooling temperatures, clear skies, beautiful fall colors.
                                  {destination.elevation.includes("3,") && " First snowfall possible in late autumn."}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-10">
                      <p className="text-gray-500">Travel guide information is currently being updated.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Where to Stay Tab */}
              {activeTab === "stay" && (
                <div id="accommodation">
                  {destination.accommodation ? (
                    <>
                      {/* Hotels & Resorts */}
                      {destination.accommodation.hotels && destination.accommodation.hotels.length > 0 && (
                        <div className="mb-10">
                          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                            <Building className="mr-2 text-[#107373]" size={22} />
                            Hotels & Accommodations
                          </h2>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {destination.accommodation.hotels.map((hotel, index) => (
                              <div
                                key={index}
                                className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all"
                              >
                                <div className="bg-gray-100 h-40 flex items-center justify-center">
                                  <div className="text-6xl">
                                    {hotel.type.includes("Luxury")
                                      ? "🏨"
                                      : hotel.type.includes("Premium")
                                        ? "🏨"
                                        : hotel.type.includes("Mid")
                                          ? "🏡"
                                          : "🏠"}
                                  </div>
                                </div>
                                <div className="p-4">
                                  <h3 className="text-lg font-medium text-gray-800 mb-2">{hotel.name}</h3>
                                  <div className="flex justify-between text-sm text-gray-600 mb-3">
                                    <span className="flex items-center">
                                      <Star size={16} className="mr-1 text-yellow-500" />
                                      {hotel.type}
                                    </span>
                                    <span>{hotel.priceRange}</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2 mt-4">
                                    <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                                      <Wifi size={12} className="inline mr-1" />
                                      {hotel.type.includes("Luxury") || hotel.type.includes("Premium")
                                        ? "WiFi"
                                        : "Limited WiFi"}
                                    </span>
                                    <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                                      <Coffee size={12} className="inline mr-1" />
                                      {hotel.type.includes("Luxury") ||
                                      hotel.type.includes("Premium") ||
                                      hotel.type.includes("Mid")
                                        ? "Restaurant"
                                        : "Basic Food"}
                                    </span>
                                    <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                                      <Phone size={12} className="inline mr-1" />
                                      Contact
                                    </span>
                                  </div>
                                  <button className="w-full mt-4 bg-[#107373] text-white py-2 rounded-lg hover:bg-[#0a5c5c] transition-all text-sm">
                                    Check Availability
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Camping */}
                      {destination.accommodation.camping && (
                        <div className="mb-10">
                          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                            <Tent className="mr-2 text-[#107373]" size={22} />
                            Camping Options
                          </h2>
                          <div className="bg-gradient-to-r from-green-50 to-sky-50 p-6 rounded-xl border border-green-200">
                            <div className="flex items-start">
                              <div className="text-5xl mr-4">⛺</div>
                              <div>
                                <h3 className="text-lg font-medium text-gray-800 mb-2">Camping Information</h3>
                                <p className="text-gray-700">{destination.accommodation.campingInfo}</p>

                                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div className="bg-white/70 p-3 rounded-lg">
                                    <h4 className="font-medium text-gray-800 mb-1 flex items-center">
                                      <MapPin size={16} className="mr-1 text-[#107373]" />
                                      Camping Spots
                                    </h4>
                                    <p className="text-sm text-gray-600">
                                      {destination.accommodation.campingInfo?.includes("designated")
                                        ? "Designated camping areas available"
                                        : "Various spots available around the area"}
                                    </p>
                                  </div>

                                  <div className="bg-white/70 p-3 rounded-lg">
                                    <h4 className="font-medium text-gray-800 mb-1 flex items-center">
                                      <Utensils size={16} className="mr-1 text-[#107373]" />
                                      Facilities
                                    </h4>
                                    <p className="text-sm text-gray-600">
                                      {destination.accommodation.campingInfo?.includes("facilities")
                                        ? destination.accommodation.campingInfo?.includes("basic facilities")
                                          ? "Basic facilities available"
                                          : "Good facilities available"
                                        : "Limited or no facilities"}
                                    </p>
                                  </div>

                                  <div className="bg-white/70 p-3 rounded-lg">
                                    <h4 className="font-medium text-gray-800 mb-1 flex items-center">
                                      <Info size={16} className="mr-1 text-[#107373]" />
                                      Permits
                                    </h4>
                                    <p className="text-sm text-gray-600">
                                      {destination.accommodation.campingInfo?.includes("permission")
                                        ? "Local permission required"
                                        : "Check with local authorities"}
                                    </p>
                                  </div>
                                </div>

                                <div className="mt-4 bg-yellow-50 border-l-4 border-yellow-400 p-3">
                                  <p className="text-sm text-gray-700">
                                    <AlertTriangle size={16} className="inline mr-1 text-yellow-600" />
                                    Remember to follow Leave No Trace principles and respect the natural environment.
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Booking Tips */}
                      <div className="mb-10">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                          <Bookmark className="mr-2 text-[#107373]" size={22} />
                          Booking Tips
                        </h2>
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                          <ul className="space-y-3">
                            <li className="flex items-start">
                              <span className="text-[#107373] mr-2 mt-1">•</span>
                              <span className="text-gray-700">
                                Book accommodations in advance during peak season (
                                {destination.bestTimeToVisit.split(" ")[0]}-{destination.bestTimeToVisit.split(" ")[2]}).
                              </span>
                            </li>
                            <li className="flex items-start">
                              <span className="text-[#107373] mr-2 mt-1">•</span>
                              <span className="text-gray-700">
                                Many accommodations have limited online presence - phone booking may be necessary.
                              </span>
                            </li>
                            <li className="flex items-start">
                              <span className="text-[#107373] mr-2 mt-1">•</span>
                              <span className="text-gray-700">
                                Confirm your booking a few days before arrival, especially if traveling during off-season.
                              </span>
                            </li>
                            <li className="flex items-start">
                              <span className="text-[#107373] mr-2 mt-1">•</span>
                              <span className="text-gray-700">
                                Ask about electricity availability, hot water, and meal options when booking.
                              </span>
                            </li>
                            <li className="flex items-start">
                              <span className="text-[#107373] mr-2 mt-1">•</span>
                              <span className="text-gray-700">
                                Consider booking through local tour operators who can arrange both transportation and
                                accommodation.
                              </span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-10">
                      <p className="text-gray-500">Accommodation information is currently being updated.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related destinations */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">✨ You Might Also Like ✨</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.values(destinationDetailsData[districtId] || {})
              .filter((dest) => dest.id !== destinationId)
              .slice(0, 3)
              .map((relatedDest) => (
                <Link
                  key={relatedDest.id}
                  href={`/destination/${districtId}/${relatedDest.id}`}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all group"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={relatedDest.image || "/placeholder.svg"}
                      alt={relatedDest.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
                      <div className="p-4 text-white">
                        <h3 className="text-lg font-bold">{relatedDest.name}</h3>
                        <p className="text-sm opacity-90">{relatedDest.district}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </>
  )
}
