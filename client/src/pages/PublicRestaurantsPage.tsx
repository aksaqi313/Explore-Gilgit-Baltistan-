import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Utensils,
  MapPin,
  Star,
  Search,
  Clock,
  DollarSign,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import Navigation from "./user/Navigation";
interface Restaurant {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  cuisine: string[] | string;
  priceRange: string;
  openingHours: Array<{ day: string; open: string; close: string }> | string;
  contactPhone?: string;
  contactEmail?: string;
  menuItems?: MenuItem[];
  images: Array<{ id: string; url: string }>;
  averageRating?: number;
  reviewCount?: number;
  cuisineType?: string;
}

interface MenuItem {
  name: string;
  description: string;
  price: number;
  category: string;
  images?: Array<{
    id: string;
    url: string;
    filename?: string;
  }>;
}

const PublicRestaurantsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string | null>(
    null,
  );
  const [isCuisineOpen, setIsCuisineOpen] = useState(true);
  const [isPriceRangeOpen, setIsPriceRangeOpen] = useState(true);

  // Fetch all restaurants data
  const {
    data: restaurants,
    isLoading,
    isError,
  } = useQuery<Restaurant[]>({
    queryKey: ["/api/public/restaurants"],
    staleTime: 60000, // 1 minute
  });

  // Get unique cuisines and price ranges for filtering
  const cuisines = React.useMemo(() => {
    if (!restaurants) return [];

    // Extract all cuisines, handling both string and array formats
    const allCuisines = restaurants.flatMap((restaurant) => {
      if (Array.isArray(restaurant.cuisine)) {
        return restaurant.cuisine;
      } else if (typeof restaurant.cuisine === "string") {
        return [restaurant.cuisine];
      } else if (restaurant.cuisineType) {
        // Handle cuisineType from the backend which is a comma-separated string
        return restaurant.cuisineType
          .split(", ")
          .filter((c) => c.trim() !== "");
      }
      return [];
    });

    // Create a Set to get unique values and convert back to array
    const uniqueCuisines = Array.from(new Set(allCuisines)).sort();
    return uniqueCuisines;
  }, [restaurants]);

  const priceRanges = React.useMemo(() => {
    if (!restaurants) return [];
    const uniquePriceRanges = new Set(
      restaurants.map((restaurant) => restaurant.priceRange),
    );
    return Array.from(uniquePriceRanges).sort();
  }, [restaurants]);

  // Filter restaurants based on search, cuisine, and price range
  const filteredRestaurants = React.useMemo(() => {
    if (!restaurants) return [];

    return restaurants.filter((restaurant) => {
      // Search filter
      const matchesSearch =
        !searchQuery ||
        restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.description
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        (Array.isArray(restaurant.cuisine)
          ? restaurant.cuisine.some((c) =>
              c.toLowerCase().includes(searchQuery.toLowerCase()),
            )
          : typeof restaurant.cuisine === "string" &&
            restaurant.cuisine
              .toLowerCase()
              .includes(searchQuery.toLowerCase())) ||
        (restaurant.cuisineType &&
          restaurant.cuisineType
            .toLowerCase()
            .includes(searchQuery.toLowerCase())) ||
        restaurant.city.toLowerCase().includes(searchQuery.toLowerCase());

      // Cuisine filter
      const matchesCuisine =
        !selectedCuisine ||
        (Array.isArray(restaurant.cuisine)
          ? restaurant.cuisine.includes(selectedCuisine)
          : typeof restaurant.cuisine === "string" &&
            restaurant.cuisine === selectedCuisine) ||
        (restaurant.cuisineType &&
          restaurant.cuisineType
            .split(", ")
            .some((c) => c.trim() === selectedCuisine));

      // Price range filter
      const matchesPriceRange =
        !selectedPriceRange || restaurant.priceRange === selectedPriceRange;

      return matchesSearch && matchesCuisine && matchesPriceRange;
    });
  }, [restaurants, searchQuery, selectedCuisine, selectedPriceRange]);

  // Function to truncate text
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCuisine(null);
    setSelectedPriceRange(null);
  };

  // Get price range display
  const getPriceRangeDisplay = (priceRange: string) => {
    switch (priceRange) {
      case "$":
        return "Budget";
      case "$$":
        return "Moderate";
      case "$$$":
        return "Expensive";
      case "$$$$":
        return "Fine Dining";
      default:
        return priceRange;
    }
  };

  // Add a function to format opening hours
  const formatOpeningHours = (
    openingHours: Array<{ day: string; open: string; close: string }> | string,
  ) => {
    if (typeof openingHours === "string") {
      return openingHours;
    }

    if (Array.isArray(openingHours) && openingHours.length > 0) {
      // Just show today's hours or the first day's hours to keep the card compact
      const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
      const todayHours = openingHours.find((hour) => hour.day === today);

      if (todayHours) {
        return `Today: ${todayHours.open} - ${todayHours.close}`;
      } else {
        return `${openingHours[0].day}: ${openingHours[0].open} - ${openingHours[0].close}`;
      }
    }

    return "Hours not available";
  };

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Restaurants</h1>
          <div className="bg-red-50 text-red-500 p-4 rounded-md">
            Error loading restaurants. Please try again later.
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navigation />

      <div className="container mx-auto px-4 py-8 bg-gray-100 min-h-screen">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <h1 className="text-3xl font-bold flex items-center">
            <Utensils className="mr-2 h-8 w-8" />
            Explore Restaurants
          </h1>

          <div className="mt-4 md:mt-0 relative w-full md:w-1/3">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search restaurants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row mb-8">
          <div className="w-full md:w-1/4 mb-6 md:mb-0 md:pr-6">
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="font-bold text-lg mb-4 pb-2 border-b text-gray-800">
                Filters
              </h2>

              {/* Cuisine filter dropdown */}
              <div className="mb-4 border border-gray-200 rounded-md overflow-hidden">
                <div
                  className="flex justify-between items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => setIsCuisineOpen(!isCuisineOpen)}
                >
                  <h3 className="font-semibold flex items-center text-gray-700">
                    <Utensils className="h-4 w-4 mr-2 text-orange-500" />
                    Cuisines
                    {selectedCuisine && (
                      <span className="ml-2 text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">
                        {selectedCuisine}
                      </span>
                    )}
                  </h3>
                  <div className="transform transition-transform duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${isCuisineOpen ? "transform rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                {isCuisineOpen && (
                  <div className="space-y-2 max-h-64 overflow-y-auto p-3">
                    {isLoading ? (
                      <>
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                      </>
                    ) : (
                      <>
                        {cuisines.map((cuisine) => (
                          <div
                            key={cuisine}
                            className={`cursor-pointer px-3 py-2 rounded-md transition-all duration-200 ${
                              selectedCuisine === cuisine
                                ? "bg-orange-100 text-orange-800 font-medium shadow-sm"
                                : "hover:bg-gray-100"
                            }`}
                            onClick={(e) => {
                              e.stopPropagation(); // Prevent dropdown from closing
                              setSelectedCuisine(
                                selectedCuisine === cuisine ? null : cuisine,
                              );
                            }}
                          >
                            <span className="flex items-center">
                              <Utensils
                                className={`h-4 w-4 mr-2 ${selectedCuisine === cuisine ? "text-orange-600" : "text-gray-500"}`}
                              />
                              {cuisine}
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Price range filter dropdown */}
              <div className="mb-4 border border-gray-200 rounded-md overflow-hidden">
                <div
                  className="flex justify-between items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => setIsPriceRangeOpen(!isPriceRangeOpen)}
                >
                  <h3 className="font-semibold flex items-center text-gray-700">
                    <DollarSign className="h-4 w-4 mr-2 text-green-500" />
                    Price Range
                    {selectedPriceRange && (
                      <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                        {selectedPriceRange}
                      </span>
                    )}
                  </h3>
                  <div className="transform transition-transform duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${isPriceRangeOpen ? "transform rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                {isPriceRangeOpen && (
                  <div className="space-y-2 p-3">
                    {isLoading ? (
                      <>
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                      </>
                    ) : (
                      <>
                        {priceRanges.map((priceRange) => (
                          <div
                            key={priceRange}
                            className={`cursor-pointer px-3 py-2 rounded-md transition-all duration-200 ${
                              selectedPriceRange === priceRange
                                ? "bg-green-100 text-green-800 font-medium shadow-sm"
                                : "hover:bg-gray-100"
                            }`}
                            onClick={(e) => {
                              e.stopPropagation(); // Prevent dropdown from closing
                              setSelectedPriceRange(
                                selectedPriceRange === priceRange
                                  ? null
                                  : priceRange,
                              );
                            }}
                          >
                            <span className="flex items-center">
                              <DollarSign
                                className={`h-4 w-4 mr-1 ${selectedPriceRange === priceRange ? "text-green-600" : "text-gray-500"}`}
                              />
                              {priceRange} - {getPriceRangeDisplay(priceRange)}
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Reset filters button */}
              <Button
                variant="outline"
                onClick={resetFilters}
                className="w-full bg-white hover:bg-gray-100 border-gray-300 mt-2"
              >
                Reset Filters
              </Button>
            </div>
          </div>

          <div className="w-full md:w-3/4">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredRestaurants.length === 0 ? (
              <div className="text-center p-10 bg-white rounded-lg border border-gray-200 shadow-sm">
                <Utensils className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  No restaurants found
                </h3>
                <p className="mt-1 text-gray-500 mb-4 max-w-md mx-auto">
                  We couldn't find any restaurants matching your search criteria. Try adjusting your filters or search terms.
                </p>
                <Button
                  variant="outline"
                  className="mt-2 border-blue-500 text-blue-500 hover:bg-blue-50"
                  onClick={resetFilters}
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRestaurants.map((restaurant) => (
                  <Card
                    key={restaurant.id}
                    className="overflow-hidden hover:shadow-lg transition-shadow border border-gray-200"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <Link
                        href={`/restaurants/${restaurant.id}`}
                        className="block h-full"
                      >
                        {restaurant.images && restaurant.images.length > 0 ? (
                          <img
                            src={restaurant.images[0].url}
                            alt={restaurant.name}
                            className="w-full h-full object-cover transition-transform hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <Utensils className="h-12 w-12 text-gray-400" />
                          </div>
                        )}
                      </Link>
                      <div className="absolute top-2 right-2 bg-amber-400 px-2 py-1 rounded-full shadow-md flex items-center">
                        <Star
                          className="h-4 w-4 text-white mr-1"
                          fill="currentColor"
                        />
                        <span className="text-sm font-medium text-white">
                          {restaurant.averageRating
                            ? restaurant.averageRating.toFixed(1)
                            : "New"}
                        </span>
                      </div>
                      <div className="absolute top-2 left-2 bg-white px-2 py-1 rounded-full shadow-md">
                        <span className="text-sm font-medium text-gray-800">
                          {restaurant.priceRange}
                        </span>
                      </div>
                    </div>

                    <CardHeader className="pb-2">
                      <CardTitle className="text-xl font-bold text-gray-900">
                        <Link
                          href={`/restaurants/${restaurant.id}`}
                          className="hover:text-blue-600 transition-colors"
                        >
                          {restaurant.name}
                        </Link>
                      </CardTitle>
                      <CardDescription className="flex items-center text-gray-600">
                        <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                        {restaurant.city}, {restaurant.country}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="pb-2">
                      <p className="text-gray-600 mb-3 text-sm line-clamp-2">
                        {truncateText(restaurant.description, 100)}
                      </p>
                      
                      <div className="flex items-center text-sm text-gray-700 mb-3">
                        <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span>
                          {typeof restaurant.openingHours === "string"
                            ? restaurant.openingHours
                            : formatOpeningHours(restaurant.openingHours)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-2">
                        {Array.isArray(restaurant.cuisine) &&
                          restaurant.cuisine.length > 0 ? (
                            restaurant.cuisine.slice(0, 3).map((type, i) => (
                              <span
                                key={i}
                                className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full border border-blue-100"
                              >
                                {type}
                              </span>
                            ))
                          ) : restaurant.cuisine &&
                            typeof restaurant.cuisine === "string" ? (
                            <span className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full border border-blue-100">
                              {restaurant.cuisine}
                            </span>
                          ) : restaurant.cuisineType ? (
                            restaurant.cuisineType
                              .split(", ")
                              .slice(0, 3)
                              .map((type, i) => (
                                <span
                                  key={i}
                                  className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full border border-blue-100"
                                >
                                  {type}
                                </span>
                              ))
                          ) : null}
                        
                        {/* Show "+X more" if there are more than 3 cuisine types */}
                        {(Array.isArray(restaurant.cuisine) && restaurant.cuisine.length > 3) || 
                         (restaurant.cuisineType && restaurant.cuisineType.split(", ").length > 3) ? (
                          <span className="bg-gray-50 text-gray-600 text-xs px-3 py-1 rounded-full border border-gray-200">
                            +{Array.isArray(restaurant.cuisine) 
                              ? restaurant.cuisine.length - 3 
                              : restaurant.cuisineType && restaurant.cuisineType.split(", ").length - 3} more
                          </span>
                        ) : null}
                      </div>
                    </CardContent>

                    <CardFooter className="flex justify-between items-center border-t pt-4 mt-auto">
                      <div>
                        <div className="font-medium text-gray-800">
                          {getPriceRangeDisplay(restaurant.priceRange)}
                        </div>
                      </div>
                      <Link href={`/restaurants/${restaurant.id}`}>
                        <Button 
                          size="sm"
                          className="bg-blue-500 hover:bg-blue-600 text-white"
                        >
                          View Details
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PublicRestaurantsPage;
