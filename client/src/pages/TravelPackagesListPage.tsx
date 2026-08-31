import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Heart, MapPin, Star, Clock, Users, Calendar, Search, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import MainLayout from '../components/MainLayout';
import Navigation from './user/Navigation';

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

const TravelPackageCard: React.FC<{ travelPackage: TravelPackage }> = ({ travelPackage }) => {
  const [isLiked, setIsLiked] = useState(false);
  
  const { 
    id, 
    name, 
    location, 
    pricePerPerson, 
    price_per_person, 
    duration, 
    maxGroupSize, 
    max_group_size, 
    difficulty, 
    images, 
    reviewCount,
    averageRating,
    startDates,
    start_dates
  } = travelPackage;
  
  // Handle both camelCase and snake_case props
  const displayPrice = pricePerPerson || price_per_person || 0;
  const displayMaxGroupSize = maxGroupSize || max_group_size || 0;
  const reviews = reviewCount || 0;
  const rating = averageRating || 0;
  
  // Check if it's a new package (add any logic here to determine "new" status)
  // For demonstration, let's consider it new if it has upcoming start dates
  const allStartDates = startDates || start_dates || [];
  const isNew = allStartDates.length > 0;
  
  // Determine price category for the badge
  let priceCategory = "";
  if (displayPrice < 5000) priceCategory = "$";
  else if (displayPrice < 15000) priceCategory = "$$";
  else priceCategory = "$$$";
  
  // Get the first image or use placeholder
  let imageSrc = "/placeholder.svg";
  if (images && images.length > 0) {
    if (typeof images[0] === 'object' && images[0] !== null && images[0].url) {
      imageSrc = images[0].url;
    } else if (typeof images[0] === 'string') {
      imageSrc = images[0];
    }
  }
  
  return (
    <div className="flex flex-col rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow bg-white h-full border border-gray-200">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={imageSrc} 
          alt={name}
          className="w-full h-full object-cover transition-transform hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/placeholder.svg";
          }}
        />
        {isNew && (
          <div className="absolute top-2 right-2 bg-amber-400 px-2 py-1 rounded-full shadow-md">
            <span className="text-sm font-medium text-white">New</span>
          </div>
        )}
        <div className="absolute top-2 left-2">
          <Badge variant="secondary" className="bg-white/90 shadow-sm text-gray-800 font-medium">
            {priceCategory}
          </Badge>
        </div>
        {rating > 0 && (
          <div className="absolute bottom-2 right-2 bg-amber-400 px-2 py-1 rounded-full shadow-md flex items-center">
            <Star
              className="h-4 w-4 text-white mr-1"
              fill="currentColor"
            />
            <span className="text-sm font-medium text-white">
              {rating.toFixed(1)}
            </span>
          </div>
        )}
      </div>
      
      <div className="flex flex-col p-4 flex-grow">
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">{name}</h3>
        
        <div className="flex items-center mb-3 text-gray-600">
          <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
          <span className="text-sm">{location}</span>
        </div>
        
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="flex items-center text-gray-700">
            <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="text-sm">{duration} days</span>
          </div>
          <div className="flex items-center text-gray-700">
            <Users className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="text-sm">Max: {displayMaxGroupSize}</span>
          </div>
        </div>
        
        <div className="mt-auto">
          <div className="flex justify-between items-end mb-3">
            <div className="flex items-center text-gray-700">
              <Star className="h-4 w-4 text-amber-400 mr-1" fill="currentColor" />
              <span className="text-sm">{reviews} reviews</span>
            </div>
            <div className="text-right">
              <div className="font-bold text-2xl text-gray-900">PKR {displayPrice.toLocaleString()}</div>
              <div className="text-sm text-gray-500">per person</div>
            </div>
          </div>
          
          <Link href={`/travel-packages/${id}`}>
            <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white">View Details</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

const TravelPackagesListPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filterDuration, setFilterDuration] = useState('any');
  const [filterDifficulty, setFilterDifficulty] = useState('any');
  const [sortBy, setSortBy] = useState('price_asc');
  
  const { data: travelPackages, isLoading, error } = useQuery<TravelPackage[]>({
    queryKey: ['/api/travel-packages'],
    retry: 1,
  });
  
  // Filter and sort packages
  const filteredPackages = React.useMemo(() => {
    if (!travelPackages) return [];
    
    let filtered = [...travelPackages];
    
    // Filter by search term
    if (searchTerm.trim() !== '') {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(pack => 
        pack.name.toLowerCase().includes(searchLower) || 
        pack.description.toLowerCase().includes(searchLower) ||
        pack.location.toLowerCase().includes(searchLower)
      );
    }
    
    // Filter by location
    if (filterLocation !== '' && filterLocation !== 'all') {
      filtered = filtered.filter(pack => pack.location === filterLocation);
    }
    
    // Filter by duration
    if (filterDuration !== '' && filterDuration !== 'any') {
      const [min, max] = filterDuration.split('-').map(Number);
      filtered = filtered.filter(pack => {
        if (max) {
          return pack.duration >= min && pack.duration <= max;
        }
        return pack.duration >= min;
      });
    }
    
    // Filter by difficulty
    if (filterDifficulty !== '' && filterDifficulty !== 'any') {
      filtered = filtered.filter(pack => pack.difficulty === filterDifficulty);
    }
    
    // Sort packages
    filtered.sort((a, b) => {
      const priceA = a.pricePerPerson || a.price_per_person || 0;
      const priceB = b.pricePerPerson || b.price_per_person || 0;
      
      switch (sortBy) {
        case 'price_asc':
          return priceA - priceB;
        case 'price_desc':
          return priceB - priceA;
        case 'duration_asc':
          return a.duration - b.duration;
        case 'duration_desc':
          return b.duration - a.duration;
        case 'rating':
          return (b.averageRating || 0) - (a.averageRating || 0);
        default:
          return 0;
      }
    });
    
    return filtered;
  }, [travelPackages, searchTerm, filterLocation, filterDuration, filterDifficulty, sortBy]);
  
  // Get unique locations for filter
  const locations = React.useMemo(() => {
    if (!travelPackages) return [];
    const locationSet = new Set<string>();
    travelPackages.forEach(pack => {
      if (pack.location) locationSet.add(pack.location);
    });
    return Array.from(locationSet).sort();
  }, [travelPackages]);
  
  // Get unique difficulties for filter
  const difficulties = React.useMemo(() => {
    if (!travelPackages) return [];
    const difficultySet = new Set<string>();
    travelPackages.forEach(pack => {
      if (pack.difficulty) difficultySet.add(pack.difficulty);
    });
    return Array.from(difficultySet).sort();
  }, [travelPackages]);
  
  return (
      <>
      <Navigation />
      <div className="container mx-auto px-4 py-8 bg-gray-100 min-h-screen">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <h1 className="text-3xl font-bold flex items-center text-gray-800">
            <Briefcase className="mr-2 h-8 w-8 text-blue-600" />
            Explore Travel Packages
          </h1>

          <div className="mt-4 md:mt-0 relative w-full md:w-1/3">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search packages..."
              className="pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row mb-8">
          {/* Filters Sidebar */}
          <div className="w-full md:w-1/4 mb-6 md:mb-0 md:pr-6">
            <div className="bg-white pt-6 pr-6 pb-6 pl-3 rounded-lg shadow-sm border border-gray-200">
              <h2 className="font-semibold text-lg mb-4 text-gray-800">Filters</h2>
              
              <div className="space-y-4">
                <div className="mb-4">
                  <label className="font-medium mb-2 text-gray-700 block">Location</label>
                  <Select value={filterLocation} onValueChange={setFilterLocation}>
                    <SelectTrigger className="w-full border-gray-300 focus:border-blue-500">
                      <SelectValue placeholder="All locations" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All locations</SelectItem>
                      {locations.map(location => (
                        <SelectItem key={location} value={location}>{location}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="mb-4">
                  <label className="font-medium mb-2 text-gray-700 block">Duration</label>
                  <Select value={filterDuration} onValueChange={setFilterDuration}>
                    <SelectTrigger className="w-full border-gray-300 focus:border-blue-500">
                      <SelectValue placeholder="Any duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any duration</SelectItem>
                      <SelectItem value="1-3">1-3 days</SelectItem>
                      <SelectItem value="4-7">4-7 days</SelectItem>
                      <SelectItem value="8-14">8-14 days</SelectItem>
                      <SelectItem value="15">15+ days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="mb-4">
                  <label className="font-medium mb-2 text-gray-700 block">Difficulty</label>
                  <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
                    <SelectTrigger className="w-full border-gray-300 focus:border-blue-500">
                      <SelectValue placeholder="Any difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any difficulty</SelectItem>
                      {difficulties.map(difficulty => (
                        <SelectItem key={difficulty} value={difficulty}>{difficulty}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="mb-4">
                  <label className="font-medium mb-2 text-gray-700 block">Sort By</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full border-gray-300 focus:border-blue-500">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="price_asc">Price: Low to High</SelectItem>
                      <SelectItem value="price_desc">Price: High to Low</SelectItem>
                      <SelectItem value="duration_asc">Duration: Short to Long</SelectItem>
                      <SelectItem value="duration_desc">Duration: Long to Short</SelectItem>
                      <SelectItem value="rating">Top Rated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm('');
                    setFilterLocation('all');
                    setFilterDuration('any');
                    setFilterDifficulty('any');
                    setSortBy('price_asc');
                  }}
                  className="w-full bg-white hover:bg-gray-100 border-gray-300 mt-2"
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          </div>
          
          {/* Package List */}
          <div className="w-full md:w-3/4">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="h-48 w-full bg-gray-200 animate-pulse" />
                    <div className="p-4">
                      <div className="h-6 w-3/4 mb-2 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-1/2 mb-4 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-full mb-2 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-full mb-2 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-2/3 bg-gray-200 animate-pulse rounded" />
                    </div>
                  </Card>
                ))}
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertDescription>
                  There was an error loading travel packages. Please try again later.
                </AlertDescription>
              </Alert>
            ) : filteredPackages.length === 0 ? (
              <div className="text-center p-10 bg-white rounded-lg border border-gray-200 shadow-sm">
                <Calendar className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  No packages found
                </h3>
                <p className="mt-1 text-gray-500 mb-4 max-w-md mx-auto">
                  We couldn't find any packages matching your search criteria. Try adjusting your filters or search terms.
                </p>
                <Button
                  variant="outline"
                  className="mt-2 border-blue-500 text-blue-500 hover:bg-blue-50"
                  onClick={() => {
                    setSearchTerm('');
                    setFilterLocation('all');
                    setFilterDuration('any');
                    setFilterDifficulty('any');
                    setSortBy('price_asc');
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPackages.map(travelPackage => (
                    <TravelPackageCard key={travelPackage.id} travelPackage={travelPackage} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      </>
    
  );
};

export default TravelPackagesListPage;