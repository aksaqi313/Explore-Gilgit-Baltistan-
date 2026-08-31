"use client";

import React from "react";
import { Clock, MapPin, Users, Heart, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface TravelPackage {
  id: number;
  name: string;
  description: string;
  location: string;
  city: string;
  country: string;
  pricePerPerson: number;
  price_per_person?: number;
  duration: number;
  maxGroupSize: number;
  max_group_size?: number;
  difficulty: string;
  images: any[];
  itinerary: any[];
  included: string[];
  excluded: string[];
  startDates: string[];
  start_dates?: string[];
  isAvailable: boolean;
  is_available?: boolean;
  isApproved: boolean;
  is_approved?: boolean;
  userId: number;
  user_id?: number;
  contactPhone?: string | null;
  contactEmail?: string | null;
  averageRating?: number | null;
  reviewCount?: number | null;
}

interface DestinationCardProps {
  travelPackage: TravelPackage;
}

const DestinationCard: React.FC<DestinationCardProps> = ({ travelPackage }) => {
  const [isLiked, setIsLiked] = React.useState(false);
  const { id, name, duration, maxGroupSize, max_group_size, location, pricePerPerson, price_per_person, reviewCount, images } = travelPackage;
  
  // Handle both camelCase and snake_case props
  const displayPrice = pricePerPerson || price_per_person || 0;
  const displayMaxGroupSize = maxGroupSize || max_group_size || 0;
  const reviewsCount = reviewCount || 0;
  
  // Get the first image or use placeholder
  let imageSrc = "/placeholder.svg";
  if (images && images.length > 0) {
    if (typeof images[0] === 'object' && images[0] !== null) {
      // Handle case where image is an object with url property
      imageSrc = images[0].url || images[0];
    } else {
      // Handle case where image is a string
      imageSrc = images[0];
    }
  }

  return (
    <div className="group flex flex-col bg-white rounded-lg shadow-md h-full overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Image Container */}
      <div className="relative aspect-[3/2] overflow-hidden">
        <img
          src={imageSrc}
          alt={name}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/placeholder.svg";
          }}
        />
        <button
          onClick={() => setIsLiked(!isLiked)}
          className="absolute top-2 right-2 p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors duration-200"
          aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart
            className={`w-5 h-5 ${isLiked ? "fill-red-500 stroke-red-500" : "stroke-gray-600"}`}
          />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col p-4 flex-grow">
        <h3 className="text-lg font-semibold text-sky-950 mb-4 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
          {name}
        </h3>

        {/* Features */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Duration: {duration} days</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{location}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Users className="w-4 h-4" />
            <span className="text-sm">Group size: {displayMaxGroupSize}</span>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200 my-2" />

        {/* Footer */}
        <div className="flex flex-col gap-3 mt-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 stroke-yellow-400" />
              <span className="text-sm text-gray-600">{reviewsCount} reviews</span>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-blue-600">PKR {displayPrice.toLocaleString()}</div>
              <div className="text-xs text-gray-500">per person</div>
            </div>
          </div>
          
          {/* Show Details Button */}
          <Link to={`/travel-packages/${id}`}>
            <button
              className="bg-gray-100 text-sky-950 py-2 rounded-md w-full hover:bg-gray-200 transition-colors duration-300 font-medium text-sm"
              aria-label={`View details of ${name} tour`}
            >
              Show Details
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

const RecommendedTours: React.FC = () => {
  const { data: travelPackages, isLoading, error } = useQuery<TravelPackage[]>({
    queryKey: ['/api/travel-packages'],
    retry: 1,
  });

  if (isLoading) {
    return (
      <>
        <h2 className="text-3xl font-bold text-black mt-12 mb-8">
          Recommended Tours
        </h2>
        <div className="flex justify-center my-12">
          <Loader2 className="w-12 h-12 animate-spin text-sky-700" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <h2 className="text-3xl font-bold text-black mt-12 mb-8">
          Recommended Tours
        </h2>
        <Alert variant="destructive" className="my-4">
          <AlertDescription>
            There was an error loading travel packages. Please try again later.
          </AlertDescription>
        </Alert>
      </>
    );
  }

  // If no travel packages are available yet, show a message
  if (!travelPackages || travelPackages.length === 0) {
    return (
      <>
        <h2 className="text-3xl font-bold text-black mt-12 mb-8">
          Recommended Tours
        </h2>
        <div className="p-6 text-center bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-600">No travel packages available at the moment. Check back soon!</p>
        </div>
      </>
    );
  }

  return (
    <>
      <h2 className="text-3xl font-bold text-black mt-12 mb-8">
        Recommended Tours
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 py-4">
        {travelPackages.slice(0, 4).map((travelPackage: TravelPackage) => (
          <DestinationCard key={travelPackage.id} travelPackage={travelPackage} />
        ))}
      </div>
    </>
  );
};

export default RecommendedTours;
