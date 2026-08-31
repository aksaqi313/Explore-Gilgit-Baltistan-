import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Building2,
  MapPin,
  Star,
  Search,
  Bed,
  DollarSign,
  Filter,
  ChevronDown,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Navigation from "./user/Navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Hotel {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  pricePerNight: number;
  amenities: string[];
  images: Array<{ id: string; url: string }>;
  contactPhone?: string;
  contactEmail?: string;
  averageRating?: number;
  reviewCount?: number;
}

const PublicHotelsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<number | null>(null);
  const [customPrice, setCustomPrice] = useState<string>("");
  const [showCustomPrice, setShowCustomPrice] = useState(false);
  const [, setLocation] = useLocation();

  // Fetch all hotels data
  const {
    data: hotelsData,
    isLoading,
    isError,
  } = useQuery<Hotel[]>({
    queryKey: ["/api/public/hotels"],
    staleTime: 60000, // 1 minute
  });

  // Get unique cities for filtering
  const cities = useMemo(() => {
    if (!hotelsData) return [];
    const uniqueCities = new Set(hotelsData.map((hotel) => hotel.city));
    return Array.from(uniqueCities).sort();
  }, [hotelsData]);

  // Filter hotels based on search, city, and price
  const filteredHotels = useMemo(() => {
    if (!hotelsData) return [];

    return hotelsData.filter((hotel) => {
      // Search filter
      const matchesSearch =
        !searchQuery ||
        hotel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        hotel.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        hotel.city.toLowerCase().includes(searchQuery.toLowerCase());

      // City filter
      const matchesCity = !selectedCity || hotel.city === selectedCity;

      // Price filter
      const matchesPrice = !priceRange || hotel.pricePerNight <= priceRange;

      return matchesSearch && matchesCity && matchesPrice;
    });
  }, [hotelsData, searchQuery, selectedCity, priceRange]);

  // Function to truncate text
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCity(null);
    setPriceRange(null);
    setCustomPrice("");
    setShowCustomPrice(false);
  };

  const handleCustomPriceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customPrice.trim() !== "") {
      const price = parseInt(customPrice);
      if (!isNaN(price) && price > 0) {
        setPriceRange(price);
        setShowCustomPrice(false);
      }
    }
  };

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Hotels</h1>
          <div className="bg-red-50 text-red-500 p-4 rounded-md">
            Error loading hotels. Please try again later.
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
          <h1 className="text-3xl font-bold flex items-center text-gray-800">
            <Building2 className="mr-2 h-8 w-8 text-blue-600" />
            Explore Hotels
          </h1>

          <div className="mt-4 md:mt-0 relative w-full md:w-1/3">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search hotels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row mb-8">
          <div className="w-full md:w-1/4 mb-6 md:mb-0 md:pr-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="font-semibold text-lg mb-4 text-gray-800">Filters</h2>

              {/* City filter */}
              <div className="mb-6">
                <h3 className="font-medium mb-2">Cities</h3>
                {isLoading ? (
                  <>
                    <Skeleton className="h-10 w-full" />
                  </>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between"
                        style={{
                          backgroundColor: selectedCity ? "#e6f0ff" : "white",
                          borderColor: selectedCity ? "#3b82f6" : "#e2e8f0",
                          color: selectedCity ? "#1e40af" : "#64748b",
                        }}
                      >
                        {selectedCity || "Select City"}
                        <ChevronDown className="h-4 w-4 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      <DropdownMenuLabel>Cities</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        {cities.map((city) => (
                          <DropdownMenuItem
                            key={city}
                            className="cursor-pointer"
                            style={{
                              backgroundColor:
                                selectedCity === city
                                  ? "#e6f0ff"
                                  : "transparent",
                              color:
                                selectedCity === city ? "#1e40af" : "inherit",
                              fontWeight:
                                selectedCity === city ? "bold" : "normal",
                            }}
                            onClick={() =>
                              setSelectedCity(
                                selectedCity === city ? null : city,
                              )
                            }
                          >
                            <MapPin className="h-4 w-4 mr-2" />
                            <span>{city}</span>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              {/* Price range filter */}
              <div className="mb-6">
                <h3 className="font-medium mb-2">Price Range</h3>
                {isLoading ? (
                  <Skeleton className="h-10 w-full" />
                ) : (
                  <>
                    {showCustomPrice ? (
                      <form
                        onSubmit={handleCustomPriceSubmit}
                        className="space-y-2"
                      >
                        <div className="flex">
                          <div className="relative flex-grow">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <DollarSign className="h-4 w-4 text-gray-400" />
                            </div>
                            <Input
                              type="number"
                              placeholder="Enter max price"
                              value={customPrice}
                              onChange={(e) => setCustomPrice(e.target.value)}
                              className="pl-9 pr-3 py-2"
                              min="1"
                            />
                          </div>
                          <Button type="submit" className="ml-2">
                            Apply
                          </Button>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          className="text-sm w-full"
                          onClick={() => setShowCustomPrice(false)}
                        >
                          Cancel
                        </Button>
                      </form>
                    ) : (
                      <>
                        <Select
                          value={priceRange?.toString() || "all"}
                          onValueChange={(value) => {
                            if (value === "all") {
                              setPriceRange(null);
                            } else if (value === "custom") {
                              setShowCustomPrice(true);
                            } else {
                              setPriceRange(parseInt(value));
                            }
                          }}
                        >
                          <SelectTrigger
                            className="w-full"
                            style={{
                              backgroundColor: priceRange ? "#e6f0ff" : "white",
                              borderColor: priceRange ? "#3b82f6" : "#e2e8f0",
                              color: priceRange ? "#1e40af" : "#64748b",
                            }}
                          >
                            <SelectValue placeholder="Select price range" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Any price</SelectItem>
                            {[500, 1000, 2000, 5000, 10000, 20000].map(
                              (price) => (
                                <SelectItem
                                  key={price}
                                  value={price.toString()}
                                  className={
                                    priceRange === price
                                      ? "bg-blue-100 text-blue-800 font-medium"
                                      : ""
                                  }
                                >
                                  <span className="flex items-center">
                                    <DollarSign className="h-4 w-4 mr-1" />
                                    Up to PKR {price.toLocaleString()}
                                  </span>
                                </SelectItem>
                              ),
                            )}
                            <SelectItem value="custom">
                              <span className="flex items-center text-blue-600">
                                <Filter className="h-4 w-4 mr-1" />
                                Custom price...
                              </span>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        {priceRange &&
                          priceRange > 0 &&
                          ![500, 1000, 2000, 5000, 10000, 20000].includes(
                            priceRange,
                          ) && (
                            <div className="mt-2 text-sm font-medium text-blue-600">
                              Custom: Up to PKR {priceRange.toLocaleString()}
                              <Button
                                variant="ghost"
                                className="h-6 w-6 p-0 ml-2"
                                onClick={() => setPriceRange(null)}
                              >
                                ×
                              </Button>
                            </div>
                          )}
                      </>
                    )}
                  </>
                )}
              </div>

              {/* Reset filters button */}
              <Button
                variant="outline"
                onClick={resetFilters}
                className="w-full"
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
            ) : filteredHotels.length === 0 ? (
              <div className="text-center p-10 bg-white rounded-lg border border-gray-200 shadow-sm">
                <Building2 className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  No hotels found
                </h3>
                <p className="mt-1 text-gray-500 mb-4 max-w-md mx-auto">
                  We couldn't find any hotels matching your search criteria. Try adjusting your filters or search terms.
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
                {filteredHotels.map((hotel) => (
                  <Card
                    key={hotel.id}
                    className="overflow-hidden hover:shadow-lg transition-shadow border border-gray-200"
                  >
                    <div className="relative h-48 overflow-hidden">
                      {hotel.images && hotel.images.length > 0 ? (
                        <img
                          src={hotel.images[0].url}
                          alt={hotel.name}
                          className="w-full h-full object-cover transition-transform hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <Building2 className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-amber-400 px-2 py-1 rounded-full shadow-md flex items-center">
                        <Star
                          className="h-4 w-4 text-white mr-1"
                          fill="currentColor"
                        />
                        <span className="text-sm font-medium text-white">
                          {hotel.averageRating
                            ? hotel.averageRating.toFixed(1)
                            : "New"}
                        </span>
                      </div>
                    </div>

                    <CardHeader className="pb-2">
                      <CardTitle className="text-xl font-bold text-gray-900">{hotel.name}</CardTitle>
                      <CardDescription className="flex items-center text-gray-600">
                        <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                        {hotel.city}, {hotel.country}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="pb-2">
                      <p className="text-gray-600 mb-3 text-sm line-clamp-2">
                        {truncateText(hotel.description, 100)}
                      </p>
                      
                      <div className="flex items-center text-sm text-gray-700 mb-3">
                        <Bed className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span>Premium rooms available</span>
                      </div>
                      
                      {hotel.amenities && hotel.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {hotel.amenities.slice(0, 3).map((amenity, index) => (
                            <span
                              key={index}
                              className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full border border-blue-100"
                            >
                              {amenity}
                            </span>
                          ))}
                          {hotel.amenities.length > 3 && (
                            <span className="bg-gray-50 text-gray-600 text-xs px-3 py-1 rounded-full border border-gray-200">
                              +{hotel.amenities.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </CardContent>

                    <CardFooter className="flex justify-between items-center border-t pt-4 mt-auto">
                      <div>
                        <div className="font-bold text-2xl text-gray-900">
                          PKR {hotel.pricePerNight.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">/ night</div>
                      </div>
                      <Button
                        size="sm"
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                        onClick={() => setLocation(`/hotels/${hotel.id}`)}
                      >
                        View Details
                      </Button>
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

export default PublicHotelsPage;
