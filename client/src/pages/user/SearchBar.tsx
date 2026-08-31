"use client";

import { MapPin, Calendar, Users, Search, ChevronDown } from "lucide-react";
import React, { useState, useMemo } from "react";
import { useLocation } from "wouter";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format, addDays } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// Define a simplified hotel interface
interface Hotel {
  id: number;
  name: string;
  city: string;
  country: string;
  pricePerNight: number;
}

const SearchBar: React.FC = () => {
  // State for search parameters
  const [location, setLocation] = useState<string>("");
  const [checkInDate, setCheckInDate] = useState<Date | undefined>(undefined);
  const [checkOutDate, setCheckOutDate] = useState<Date | undefined>(undefined);
  const [guestCount, setGuestCount] = useState<number>(1);
  const [, navigate] = useLocation();
  
  // Popover states
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [checkOutOpen, setCheckOutOpen] = useState(false);
  const [guestsOpen, setGuestsOpen] = useState(false);

  // Fetch hotels data to extract cities (same approach as PublicHotelsPage)
  const { data: hotelsData, isLoading: hotelsLoading } = useQuery<Hotel[]>({
    queryKey: ['/api/public/hotels'],
    queryFn: async () => {
      try {
        const response = await apiRequest('GET', '/api/public/hotels');
        return response.json();
      } catch (error) {
        console.error("Failed to fetch hotels:", error);
        return [];
      }
    },
    staleTime: 60000, // 1 minute
  });

  // Extract unique cities from hotels data (same as PublicHotelsPage)
  const cities = useMemo(() => {
    if (!hotelsData) return [];
    const uniqueCities = new Set(hotelsData.map((hotel) => hotel.city));
    return Array.from(uniqueCities).sort();
  }, [hotelsData]);

  // Handle search submission
  const handleSearch = () => {
    // Build query parameters
    const params = new URLSearchParams();
    
    if (location) params.append("city", location);
    
    if (checkInDate) {
      params.append("startDate", format(checkInDate, "yyyy-MM-dd"));
    }
    
    if (checkOutDate) {
      params.append("endDate", format(checkOutDate, "yyyy-MM-dd"));
    }
    
    if (guestCount > 1) {
      params.append("guests", guestCount.toString());
    }
    
    // Navigate to hotels page with search parameters
    navigate(`/hotels?${params.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="flex items-center bg-white rounded-full shadow-lg p-2">
        {/* Location */}
        <div className="flex-1 flex items-center min-w-[200px] p-2 hover:bg-gray-50 rounded-full cursor-pointer">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between p-0 h-auto font-normal"
                style={{
                  backgroundColor: location ? "#e6f0ff" : "transparent",
                  color: location ? "#1e40af" : "inherit",
                }}
              >
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 text-gray-400 mr-3" />
                  <div className="flex flex-col items-start">
                    <span className="text-sm font-medium">Location</span>
                    <span className="text-sm text-gray-400">
                      {location || "Add destination"}
                    </span>
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 ml-2 text-gray-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>Cities</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup className="max-h-[220px] overflow-y-auto">
                {hotelsLoading ? (
                  <DropdownMenuItem disabled>Loading cities...</DropdownMenuItem>
                ) : cities.length > 0 ? (
                  cities.map((city) => (
                    <DropdownMenuItem
                      key={city}
                      className="cursor-pointer"
                      style={{
                        backgroundColor:
                          location === city ? "#e6f0ff" : "transparent",
                        color: location === city ? "#1e40af" : "inherit",
                        fontWeight: location === city ? "bold" : "normal",
                      }}
                      onClick={() => setLocation(location === city ? "" : city)}
                    >
                      <MapPin className="h-4 w-4 mr-2" />
                      <span>{city}</span>
                    </DropdownMenuItem>
                  ))
                ) : (
                  <DropdownMenuItem disabled>No cities available</DropdownMenuItem>
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Divider */}
        <div className="h-8 w-px bg-gray-200"></div>

        {/* Check in */}
        <Popover open={checkInOpen} onOpenChange={setCheckInOpen}>
          <PopoverTrigger asChild>
            <div className="flex-1 flex items-center min-w-[200px] p-2 hover:bg-gray-50 rounded-full cursor-pointer">
              <Calendar className="w-5 h-5 text-gray-400 mr-3" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">Check in</span>
                <span className="text-sm text-gray-400">
                  {checkInDate ? format(checkInDate, "MMM dd, yyyy") : "Add dates"}
                </span>
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              mode="single"
              selected={checkInDate}
              onSelect={(date) => {
                setCheckInDate(date);
                setCheckInOpen(false);
                
                // If checkout date is not set or before check-in, set it to day after check-in
                if (date && (!checkOutDate || checkOutDate <= date)) {
                  setCheckOutDate(addDays(date, 1));
                }
              }}
              disabled={(date) => date < new Date()}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        {/* Divider */}
        <div className="h-8 w-px bg-gray-200"></div>

        {/* Check out */}
        <Popover open={checkOutOpen} onOpenChange={setCheckOutOpen}>
          <PopoverTrigger asChild>
            <div className="flex-1 flex items-center min-w-[200px] p-2 hover:bg-gray-50 rounded-full cursor-pointer">
              <Calendar className="w-5 h-5 text-gray-400 mr-3" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">Check out</span>
                <span className="text-sm text-gray-400">
                  {checkOutDate ? format(checkOutDate, "MMM dd, yyyy") : "Add dates"}
                </span>
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              mode="single"
              selected={checkOutDate}
              onSelect={(date) => {
                setCheckOutDate(date);
                setCheckOutOpen(false);
              }}
              disabled={(date) => 
                date < new Date() || 
                (checkInDate ? date <= checkInDate : false)
              }
              initialFocus
            />
          </PopoverContent>
        </Popover>

        {/* Divider */}
        <div className="h-8 w-px bg-gray-200"></div>

        {/* Guests */}
        <Popover open={guestsOpen} onOpenChange={setGuestsOpen}>
          <PopoverTrigger asChild>
            <div className="flex-1 flex items-center min-w-[200px] p-2 hover:bg-gray-50 rounded-full cursor-pointer">
              <Users className="w-5 h-5 text-gray-400 mr-3" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">Guests</span>
                <span className="text-sm text-gray-400">
                  {guestCount} {guestCount === 1 ? "guest" : "guests"}
                </span>
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4" align="start">
            <h3 className="font-medium mb-2">Number of guests</h3>
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-medium">Guests</span>
                <span className="text-sm text-gray-500">Ages 13 or above</span>
              </div>
              <div className="flex items-center">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                  disabled={guestCount <= 1}
                  className="h-8 w-8"
                >
                  -
                </Button>
                <span className="w-10 text-center">{guestCount}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setGuestCount(guestCount + 1)}
                  className="h-8 w-8"
                >
                  +
                </Button>
              </div>
            </div>
            <Button 
              className="w-full mt-4"
              onClick={() => setGuestsOpen(false)}
            >
              Apply
            </Button>
          </PopoverContent>
        </Popover>

        {/* Search Button */}
        <button 
          className="p-4 bg-[#0098d4] rounded-full text-white hover:bg-[#0087bd] transition-colors"
          onClick={handleSearch}
        >
          <Search className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default SearchBar;
