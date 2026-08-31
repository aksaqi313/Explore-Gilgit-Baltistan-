"use client";

import React from "react";
import { Heart, MapPin, Calendar, Users, Building2, Utensils, Car, UserRound, Star, BadgeDollarSign } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";

// Generic service interface
interface Service {
  id: number;
  name: string;
  description?: string;
  location?: string;
  city?: string;
  country?: string;
  images: any[];
  service_type: 'hotel' | 'car' | 'guide' | 'package';
  price?: number;
  price_per_person?: number;
  pricePerPerson?: number;
  price_per_day?: number;
  pricePerDay?: number;
  duration?: number;
  max_group_size?: number;
  maxGroupSize?: number;
  userId?: number;
  user_id?: number;
  averageRating?: number;
  reviewCount?: number;
  amenities?: string[];
  rooms?: any[];
  features?: string[];
  // Add guide specific properties
  guidePrice?: number;
  guideDailyRate?: number;
  daily_rate?: number;
  rate?: number;
  fee?: number;
  languages?: string[];
  yearsExperience?: number;
  specialties?: string[];
}

interface ServiceCardProps {
  service: Service;
}

const BookNow: React.FC = () => {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-24">
        <h2 className="text-4xl font-bold text-center text-sky-950 mb-4">
          Book Now
        </h2>
        <p className="text-lg text-center text-gray-600 mb-12 max-w-3xl mx-auto">
          Discover amazing travel packages from our verified vendors. Each package is
          carefully curated to provide you with an unforgettable travel experience.
          Browse through our selection and book your next adventure today!
        </p>
        <ServicesGrid />
      </div>
    </section>
  );
};

const ServicesGrid: React.FC = () => {
  const { data: services, isLoading, error } = useQuery<Service[]>({
    queryKey: ['/api/services/random'],
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center my-12">
        <Loader2 className="w-12 h-12 animate-spin text-sky-700" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="my-4">
        <AlertDescription>
          Failed to load services. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  // Type check the response and filter out guide services
  const hasServices = services && Array.isArray(services) && services.length > 0;
  const filteredServices = hasServices ? services.filter(service => service.service_type !== 'guide') : [];
  
  if (!hasServices || filteredServices.length === 0) {
    return (
      <Alert className="my-4">
        <AlertDescription>
          No services are available at the moment. Please check back later.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {filteredServices.map((service: Service) => (
        <ServiceCard key={`${service.service_type}-${service.id}`} service={service} />
      ))}
    </div>
  );
};

const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  const [isFavorite, setIsFavorite] = React.useState(false);
  const { toast } = useToast();
  const [_, navigate] = useLocation();
  const auth = useAuth();
  
  const { 
    id,
    name, 
    description, 
    location, 
    city,
    country,
    service_type,
    images,
    amenities,
    features
  } = service;

  // Get first image or use placeholder
  let imageUrl = null;
  if (images && images.length > 0) {
    if (typeof images[0] === 'object' && images[0] !== null) {
      // Handle case where image is an object with url property
      imageUrl = images[0].url || images[0];
    } else {
      // Handle case where image is a string
      imageUrl = images[0];
    }
  }

  // Format price based on service type
  const getPriceDisplay = () => {
    switch (service_type) {
      case 'package':
        const packagePrice = service.pricePerPerson || service.price_per_person;
        return packagePrice ? (
          <>
            <span className="text-2xl font-bold">PKR {packagePrice.toLocaleString()}</span>
            <span className="text-gray-600 block">/person</span>
          </>
        ) : (
          <span className="text-lg font-bold">Price on request</span>
        );
      case 'hotel':
        const nightlyPrice = service.price;
        return nightlyPrice ? (
          <>
            <span className="text-2xl font-bold">PKR {nightlyPrice.toLocaleString()}</span>
            <span className="text-gray-600 block">/night</span>
          </>
        ) : (
          <span className="text-lg font-bold">Price on request</span>
        );
      case 'car':
        const dailyPrice = service.pricePerDay || service.price_per_day;
        return dailyPrice ? (
          <>
            <span className="text-2xl font-bold">PKR {dailyPrice.toLocaleString()}</span>
            <span className="text-gray-600 block">/day</span>
          </>
        ) : (
          <span className="text-lg font-bold">Price on request</span>
        );
      case 'guide':
        // Check all possible price fields for guides
        const guidePrice = service.price || 
                         service.guidePrice || 
                         service.guideDailyRate || 
                         service.daily_rate || 
                         service.rate;
        
        return guidePrice ? (
          <>
            <span className="text-2xl font-bold">PKR {guidePrice.toLocaleString()}</span>
            <span className="text-gray-600 block">/day</span>
          </>
        ) : (
          <span className="text-lg font-bold">Price on request</span>
        );
      default:
        return <span className="text-lg font-bold">Price on request</span>;
    }
  };
  
  // Format location
  const locationText = location || (city && country ? `${city}, ${country}` : '');
  
  // Get service features to display as amenities
  const getAmenities = () => {
    const displayFeatures = [];
    
    if (service_type === 'hotel') {
      displayFeatures.push('Premium rooms available');
      
      // Add amenities from the hotel if available
      if (amenities && Array.isArray(amenities)) {
        displayFeatures.push(...amenities.slice(0, 3));
      } else if (features && Array.isArray(features)) {
        displayFeatures.push(...features.slice(0, 3));
      } else {
        displayFeatures.push('WiFi', 'Parking');
      }
    } else if (service_type === 'car') {
      displayFeatures.push('Air Conditioned');
      displayFeatures.push('Comfortable Seats');
      displayFeatures.push('Experienced Driver');
    } else if (service_type === 'guide') {
      displayFeatures.push('Local Expert');
      displayFeatures.push('Languages Available');
      displayFeatures.push('Tour Planning');
    } else if (service_type === 'package') {
      displayFeatures.push('All-Inclusive');
      displayFeatures.push('Guided Tours');
      displayFeatures.push('Accommodation');
    }
    
    return displayFeatures;
  };
  
  // Get short description
  const shortDescription = description && description.length > 100
    ? `${description.substring(0, 97)}...`
    : description || getDefaultDescription();
    
  // Default description based on service type
  function getDefaultDescription() {
    switch (service_type) {
      case 'hotel':
        return 'A comfortable hotel with great amenities and excellent service';
      case 'car':
        return 'Reliable transportation with professional driver service';
      case 'guide':
        return 'Experienced local guide to enhance your travel experience';
      case 'package':
        return 'All-inclusive package with amazing experiences and activities';
      default:
        return '';
    }
  }
    
  // Handle view details click
  const handleViewDetails = () => {
    switch (service_type) {
      case 'package':
    navigate(`/travel-packages/${id}`);
        break;
      case 'hotel':
        navigate(`/hotels/${id}`);
        break;
      case 'car':
        navigate(`/cars/${id}`);
        break;
      case 'guide':
        navigate(`/guides/${id}`);
        break;
    }
  };
  
  const amenitiesList = getAmenities();
  const displayedAmenities = amenitiesList.slice(0, 3);
  const moreAmenities = amenitiesList.length > 3 ? amenitiesList.length - 3 : 0;

  return (
    <div className="flex flex-col bg-white rounded-lg shadow-md overflow-hidden h-full hover:shadow-xl transition-all">
      <div className="relative">
        <img
          src={imageUrl || "/placeholder.svg"}
          alt={`View of ${name}`}
          className="w-full h-48 object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/placeholder.svg";
          }}
        />
        <Badge className="absolute top-2 left-2 bg-blue-600" variant="secondary">
          {service_type.charAt(0).toUpperCase() + service_type.slice(1)}
        </Badge>
      </div>
      
      <div className="p-4 flex-grow flex flex-col">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{name}</h3>
        
        {locationText && (
          <div className="flex items-center text-gray-600 mb-3">
            <MapPin className="w-4 h-4 mr-1 min-w-4" />
            <span className="text-sm">{locationText}</span>
          </div>
        )}
        
        <p className="text-gray-600 mb-4 text-sm line-clamp-2">
          {shortDescription}
        </p>
        
        <div className="mb-4 flex-grow">
          {service_type === 'hotel' && (
            <div className="flex items-center text-gray-700 mb-2">
              <Building2 className="w-4 h-4 mr-2" />
              <span className="text-sm">Premium rooms available</span>
          </div>
          )}
          
          <div className="flex flex-wrap gap-2 mt-2">
            {displayedAmenities.map((amenity, index) => (
              <Badge key={index} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                {amenity}
              </Badge>
            ))}
            {moreAmenities > 0 && (
              <Badge variant="outline" className="bg-gray-50 text-gray-700">
                +{moreAmenities} more
              </Badge>
            )}
          </div>
        </div>
        
        <div className="border-t border-gray-200 pt-4 mt-auto flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="mb-3 md:mb-0">
            {getPriceDisplay()}
          </div>
          
            <button
              onClick={handleViewDetails}
            className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
            >
              View Details
            </button>
        </div>
      </div>
    </div>
  );
};

export default BookNow;