import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Car,
  MapPin,
  Star,
  Search,
  Fuel,
  Users,
  DollarSign,
  Filter,
  Settings,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import Navigation from "./user/Navigation";
interface CarListing {
  id: number;
  make: string;
  model: string;
  year: number;
  description: string;
  location: string;
  dailyRate: number;
  transmission: "Automatic" | "Manual";
  fuelType: string;
  seats: number;
  features: string[];
  images: Array<{ id: string; url: string }>;
  isAvailable: boolean;
  userId: number;
  city: string;
  country: string;
  averageRating?: number;
  reviewCount?: number;
  pricePerDay?: number;
}

const PublicCarsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMake, setSelectedMake] = useState<string | null>(null);
  const [selectedTransmission, setSelectedTransmission] = useState<
    string | null
  >(null);
  const [maxDailyRate, setMaxDailyRate] = useState<number | null>(null);

  // Dropdown states
  const [isMakeDropdownOpen, setIsMakeDropdownOpen] = useState(true);
  const [isTransmissionDropdownOpen, setIsTransmissionDropdownOpen] =
    useState(true);
  const [isPriceDropdownOpen, setIsPriceDropdownOpen] = useState(true);

  // Fetch all cars data
  const {
    data: cars,
    isLoading,
    isError,
  } = useQuery<CarListing[]>({
    queryKey: ["/api/public/cars"],
    staleTime: 60000, // 1 minute
    select: (data) => {
      // Transform the data to ensure dailyRate is set
      if (!data) return [];
      return data.map((car) => ({
        ...car,
        dailyRate: car.dailyRate || car.pricePerDay || 0, // Use dailyRate if available, otherwise use pricePerDay
      }));
    },
  });

  // Get unique car makes and transmission types for filtering
  const carMakes = React.useMemo(() => {
    if (!cars) return [];
    const uniqueMakes = new Set(cars.map((car) => car.make));
    return Array.from(uniqueMakes).sort();
  }, [cars]);

  const transmissionTypes = React.useMemo(() => {
    if (!cars) return [];
    const uniqueTransmissions = new Set(cars.map((car) => car.transmission));
    return Array.from(uniqueTransmissions);
  }, [cars]);

  // Filter cars based on search, make, transmission, and price
  const filteredCars = React.useMemo(() => {
    if (!cars) return [];

    return cars.filter((car) => {
      // Search filter
      const matchesSearch =
        !searchQuery ||
        car.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.city.toLowerCase().includes(searchQuery.toLowerCase());

      // Make filter
      const matchesMake = !selectedMake || car.make === selectedMake;

      // Transmission filter
      const matchesTransmission =
        !selectedTransmission || car.transmission === selectedTransmission;

      // Daily rate filter
      const matchesRate = !maxDailyRate || car.dailyRate <= maxDailyRate;

      return matchesSearch && matchesMake && matchesTransmission && matchesRate;
    });
  }, [cars, searchQuery, selectedMake, selectedTransmission, maxDailyRate]);

  // Function to truncate text
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedMake(null);
    setSelectedTransmission(null);
    setMaxDailyRate(null);
  };

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Car Rentals</h1>
          <div className="bg-red-50 text-red-500 p-4 rounded-md">
            Error loading cars. Please try again later.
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
            <Car className="mr-2 h-8 w-8" />
            Explore Car Rentals
          </h1>

          <div className="mt-4 md:mt-0 relative w-full md:w-1/3">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search cars..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row mb-8">
          <div className="w-full md:w-1/4 mb-6 md:mb-0 md:pr-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="font-semibold text-lg mb-4 flex items-center">
                <Filter className="mr-2 h-5 w-5" />
                Filters
              </h2>

              {/* Car make filter */}
              <div className="mb-4 border border-gray-200 rounded-md overflow-hidden">
                <div
                  className="flex justify-between items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => setIsMakeDropdownOpen(!isMakeDropdownOpen)}
                >
                  <h3 className="font-semibold flex items-center text-gray-700">
                    <Car className="h-4 w-4 mr-2 text-orange-500" />
                    Car Make
                    {selectedMake && (
                      <span className="ml-2 text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">
                        {selectedMake}
                      </span>
                    )}
                  </h3>
                  <div className="transform transition-transform duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${isMakeDropdownOpen ? "transform rotate-180" : ""}`}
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

                {isMakeDropdownOpen && (
                  <div className="space-y-1 max-h-48 overflow-y-auto p-2">
                    {isLoading ? (
                      <>
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                      </>
                    ) : (
                      <>
                        {carMakes.map((make) => (
                          <div
                            key={make}
                            className={`cursor-pointer px-3 py-2 rounded-md transition-colors ${
                              selectedMake === make
                                ? "bg-orange-100 text-orange-800 font-medium"
                                : "hover:bg-gray-100"
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedMake(
                                selectedMake === make ? null : make,
                              );
                            }}
                          >
                            <span className="flex items-center">
                              <Car
                                className={`h-4 w-4 mr-2 ${selectedMake === make ? "text-orange-600" : "text-gray-500"}`}
                              />
                              {make}
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Transmission filter */}
              <div className="mb-4 border border-gray-200 rounded-md overflow-hidden">
                <div
                  className="flex justify-between items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() =>
                    setIsTransmissionDropdownOpen(!isTransmissionDropdownOpen)
                  }
                >
                  <h3 className="font-semibold flex items-center text-gray-700">
                    <Settings className="h-4 w-4 mr-2 text-blue-500" />
                    Transmission
                    {selectedTransmission && (
                      <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                        {selectedTransmission}
                      </span>
                    )}
                  </h3>
                  <div className="transform transition-transform duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${isTransmissionDropdownOpen ? "transform rotate-180" : ""}`}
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

                {isTransmissionDropdownOpen && (
                  <div className="space-y-1 p-2">
                    {isLoading ? (
                      <>
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                      </>
                    ) : (
                      <>
                        {transmissionTypes.map((transmission) => (
                          <div
                            key={transmission}
                            className={`cursor-pointer px-3 py-2 rounded-md transition-colors ${
                              selectedTransmission === transmission
                                ? "bg-blue-100 text-blue-800 font-medium"
                                : "hover:bg-gray-100"
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTransmission(
                                selectedTransmission === transmission
                                  ? null
                                  : transmission,
                              );
                            }}
                          >
                            <span className="flex items-center">
                              <Settings
                                className={`h-4 w-4 mr-2 ${selectedTransmission === transmission ? "text-blue-600" : "text-gray-500"}`}
                              />
                              {transmission}
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Daily rate filter */}
              <div className="mb-4 border border-gray-200 rounded-md overflow-hidden">
                <div
                  className="flex justify-between items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => setIsPriceDropdownOpen(!isPriceDropdownOpen)}
                >
                  <h3 className="font-semibold flex items-center text-gray-700">
                    <DollarSign className="h-4 w-4 mr-2 text-green-500" />
                    Max Daily Rate
                    {maxDailyRate && (
                      <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                        PKR {maxDailyRate}
                      </span>
                    )}
                  </h3>
                  <div className="transform transition-transform duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${isPriceDropdownOpen ? "transform rotate-180" : ""}`}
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

                {isPriceDropdownOpen && (
                  <div className="space-y-1 p-2">
                    {[1000, 2000, 3000, 4000, 5000].map((rate) => (
                      <div
                        key={rate}
                        className={`cursor-pointer px-3 py-2 rounded-md transition-colors ${
                          maxDailyRate === rate
                            ? "bg-green-100 text-green-800 font-medium"
                            : "hover:bg-gray-100"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setMaxDailyRate(maxDailyRate === rate ? null : rate);
                        }}
                      >
                        <span className="flex items-center">
                          <DollarSign
                            className={`h-4 w-4 mr-2 ${maxDailyRate === rate ? "text-green-600" : "text-gray-500"}`}
                          />
                          Up to PKR {rate}/day
                        </span>
                      </div>
                    ))}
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
            ) : filteredCars.length === 0 ? (
              <div className="text-center p-10 bg-white rounded-lg border border-gray-200 shadow-sm">
                <Car className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  No cars found
                </h3>
                <p className="mt-1 text-gray-500 mb-4 max-w-md mx-auto">
                  We couldn't find any cars matching your search criteria. Try adjusting your filters or search terms.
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
                {filteredCars.map((car) => (
                  <Card
                    key={car.id}
                    className="overflow-hidden hover:shadow-lg transition-shadow border border-gray-200"
                  >
                    <div className="relative h-48 overflow-hidden">
                      {car.images && car.images.length > 0 ? (
                        <img
                          src={car.images[0].url}
                          alt={`${car.make} ${car.model}`}
                          className="w-full h-full object-cover transition-transform hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <Car className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-amber-400 px-2 py-1 rounded-full shadow-md flex items-center">
                        <Star
                          className="h-4 w-4 text-white mr-1"
                          fill="currentColor"
                        />
                        <span className="text-sm font-medium text-white">
                          {car.averageRating
                            ? car.averageRating.toFixed(1)
                            : "New"}
                        </span>
                      </div>
                      {!car.isAvailable && (
                        <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                          <Badge
                            variant="destructive"
                            className="text-lg font-bold"
                          >
                            Not Available
                          </Badge>
                        </div>
                      )}
                    </div>

                    <CardHeader className="pb-2">
                      <CardTitle className="text-xl font-bold text-gray-900">
                        {car.year} {car.make} {car.model}
                      </CardTitle>
                      <CardDescription className="flex items-center text-gray-600">
                        <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                        {car.city}, {car.country}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="pb-2">
                      <p className="text-gray-600 mb-3 text-sm line-clamp-2">
                        {truncateText(car.description, 100)}
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                        <div className="flex items-center text-gray-700">
                          <Fuel className="h-4 w-4 mr-2 flex-shrink-0" />
                          <span>{car.fuelType}</span>
                        </div>
                        <div className="flex items-center text-gray-700">
                          <Settings className="h-4 w-4 mr-2 flex-shrink-0" />
                          <span>{car.transmission}</span>
                        </div>
                        <div className="flex items-center text-gray-700">
                          <Users className="h-4 w-4 mr-2 flex-shrink-0" />
                          <span>{car.seats} seats</span>
                        </div>
                      </div>
                      {car.features && car.features.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {car.features.slice(0, 3).map((feature, index) => (
                            <span
                              key={index}
                              className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full border border-blue-100"
                            >
                              {feature}
                            </span>
                          ))}
                          {car.features.length > 3 && (
                            <span className="bg-gray-50 text-gray-600 text-xs px-3 py-1 rounded-full border border-gray-200">
                              +{car.features.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </CardContent>

                    <CardFooter className="flex justify-between items-center border-t pt-4 mt-auto">
                      <div>
                        <div className="font-bold text-2xl text-gray-900">
                          PKR {car.dailyRate.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">/ day</div>
                      </div>
                      <Link to={`/cars/${car.id}`}>
                        <Button 
                          size="sm" 
                          disabled={!car.isAvailable}
                          className={car.isAvailable ? "bg-blue-500 hover:bg-blue-600 text-white" : ""}
                        >
                          {car.isAvailable ? "View Details" : "Unavailable"}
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

export default PublicCarsPage;
