import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import DashboardLayout from '../components/DashboardLayout';
import { apiRequest } from '@/lib/queryClient';
import { Loader2, Star } from 'lucide-react';
import { format } from 'date-fns';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// Configure base URL for API requests
const BASE_URL = 'http://localhost:5000'; // Use the correct server port

interface Review {
  id: number;
  userId: number;
  serviceType: string;
  serviceId: number;
  rating: number;
  comment: string;
  createdAt: string;
  user?: {
    name: string;
    username: string;
  };
}

interface ApiResponse<T> {
  status: number;
  statusText: string;
  data: T;
}

interface ServiceWithReviews {
  serviceType: string;
  serviceId: number;
  serviceName: string;
  reviews: Review[];
}

const VendorReviewsPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>("all");
  
  // Helper function to extract JSON data from Response
  const getReviewsData = async (response: Response): Promise<Review[]> => {
    try {
      // First check if the response is ok
      if (!response.ok) {
        console.error(`Response error: ${response.status} ${response.statusText}`);
        return [];
      }
      
      // Then try to parse the response as JSON
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        console.log("Parsed JSON data:", data);
        return Array.isArray(data) ? data : [];
      } else {
        // Fallback to text parsing if content-type is not JSON
        const text = await response.text();
        console.log("Raw response text:", text);
        return text ? JSON.parse(text) : [];
      }
    } catch (error) {
      console.error('Error parsing reviews data:', error);
      return [];
    }
  };
  
  // Fetch all services owned by this vendor
  const { data: hotels, isLoading: isLoadingHotels } = useQuery({
    queryKey: ['/api/hotels'],
    queryFn: async () => apiRequest('GET', '/api/hotels'),
    enabled: !!user
  });
  
  const { data: restaurants, isLoading: isLoadingRestaurants } = useQuery({
    queryKey: ['/api/restaurants'],
    queryFn: async () => apiRequest('GET', '/api/restaurants'),
    enabled: !!user
  });
  
  const { data: cars, isLoading: isLoadingCars } = useQuery({
    queryKey: ['/api/cars'],
    queryFn: async () => apiRequest('GET', '/api/cars'),
    enabled: !!user
  });
  
  const { data: guides, isLoading: isLoadingGuides } = useQuery({
    queryKey: ['/api/guides'],
    queryFn: async () => apiRequest('GET', '/api/guides'),
    enabled: !!user
  });
  
  const { data: travelPackages, isLoading: isLoadingTravelPackages } = useQuery({
    queryKey: ['/api/travel-packages'],
    queryFn: async () => apiRequest('GET', '/api/travel-packages'),
    enabled: !!user
  });
  
  // Fetch reviews for each service
  const { data: servicesWithReviews, isLoading: isLoadingReviews } = useQuery({
    queryKey: ['/api/vendor/reviews'],
    queryFn: async () => {
      // Create empty array to hold all services with their reviews
      const servicesWithReviews: ServiceWithReviews[] = [];
      
      console.log("Starting to fetch reviews for all services...");
      console.log("Hotels data:", hotels);
      console.log("Restaurants data:", restaurants);
      console.log("Cars data:", cars);
      console.log("Guides data:", guides);
      
      try {
        // Process hotels
        if (hotels && Array.isArray(hotels) && hotels.length > 0) {
          for (const hotel of hotels) {
            try {
              console.log("Fetching reviews for hotel ID:", hotel.id);
              
              // Use the correct endpoint format
              const response = await apiRequest('GET', `/api/public/reviews/hotel/${hotel.id}`);
              const reviewsData = await response.json();
              console.log(`Hotel ${hotel.id} reviews:`, reviewsData);
              
              servicesWithReviews.push({
                serviceType: 'hotel',
                serviceId: hotel.id,
                serviceName: hotel.name,
                reviews: Array.isArray(reviewsData) ? reviewsData : []
              });
            } catch (error) {
              console.error(`Error fetching reviews for hotel ${hotel.id}:`, error);
              servicesWithReviews.push({
                serviceType: 'hotel',
                serviceId: hotel.id,
                serviceName: hotel.name,
                reviews: []
              });
            }
          }
        }
        
        // Process restaurants
        if (restaurants && Array.isArray(restaurants) && restaurants.length > 0) {
          for (const restaurant of restaurants) {
            try {
              console.log("Fetching reviews for restaurant ID:", restaurant.id);
              
              // Use consistent public endpoint for reviews as we did for hotels
              const response = await apiRequest('GET', `/api/public/reviews/restaurant/${restaurant.id}`);
              const reviewsData = await response.json();
              console.log(`Restaurant ${restaurant.id} reviews:`, reviewsData);
              
              servicesWithReviews.push({
                serviceType: 'restaurant',
                serviceId: restaurant.id,
                serviceName: restaurant.name,
                reviews: Array.isArray(reviewsData) ? reviewsData : []
              });
            } catch (error) {
              console.error(`Error fetching reviews for restaurant ${restaurant.id}:`, error);
              servicesWithReviews.push({
                serviceType: 'restaurant',
                serviceId: restaurant.id,
                serviceName: restaurant.name,
                reviews: []
              });
            }
          }
        }

        // Process cars
        if (cars && Array.isArray(cars) && cars.length > 0) {
          for (const car of cars) {
            try {
              console.log("Fetching reviews for car ID:", car.id);
              
              // Use consistent public endpoint for reviews
              const response = await apiRequest('GET', `/api/public/reviews/car/${car.id}`);
              const reviewsData = await response.json();
              console.log(`Car ${car.id} reviews:`, reviewsData);
              
              servicesWithReviews.push({
                serviceType: 'car',
                serviceId: car.id,
                serviceName: `${car.make} ${car.model}`,
                reviews: Array.isArray(reviewsData) ? reviewsData : []
              });
            } catch (error) {
              console.error(`Error fetching reviews for car ${car.id}:`, error);
              servicesWithReviews.push({
                serviceType: 'car',
                serviceId: car.id,
                serviceName: `${car.make} ${car.model}`,
                reviews: []
              });
            }
          }
        }

        // Process guides
        if (guides && Array.isArray(guides) && guides.length > 0) {
          for (const guide of guides) {
            try {
              console.log("Fetching reviews for guide ID:", guide.id);
              
              // Use consistent public endpoint for reviews
              const response = await apiRequest('GET', `/api/public/reviews/guide/${guide.id}`);
              const reviewsData = await response.json();
              console.log(`Guide ${guide.id} reviews:`, reviewsData);
              
              servicesWithReviews.push({
                serviceType: 'guide',
                serviceId: guide.id,
                serviceName: guide.name,
                reviews: Array.isArray(reviewsData) ? reviewsData : []
              });
            } catch (error) {
              console.error(`Error fetching reviews for guide ${guide.id}:`, error);
              servicesWithReviews.push({
                serviceType: 'guide',
                serviceId: guide.id,
                serviceName: guide.name,
                reviews: []
              });
            }
          }
        }
        
        // Process travel packages
        console.log("Travel packages data:", travelPackages);
        if (travelPackages && Array.isArray(travelPackages) && travelPackages.length > 0) {
          for (const travelPackage of travelPackages) {
            try {
              console.log("Fetching reviews for travel package ID:", travelPackage.id);
              
              // Use the travel packages specific endpoint
              const response = await apiRequest('GET', `/api/travel-packages/${travelPackage.id}/reviews`);
              const reviewsData = await response.json();
              console.log(`Travel Package ${travelPackage.id} reviews:`, reviewsData);
              
              // Transform the review data to include the user object properly
              const transformedReviews = Array.isArray(reviewsData) ? reviewsData.map(review => ({
                id: review.id,
                userId: review.user_id,
                serviceType: review.service_type,
                serviceId: review.service_id,
                rating: review.rating,
                comment: review.comment,
                createdAt: review.created_at,
                user: {
                  name: review.name,
                  username: review.username,
                  avatar_url: review.avatar_url
                }
              })) : [];
              
              servicesWithReviews.push({
                serviceType: 'travelPackage',
                serviceId: travelPackage.id,
                serviceName: travelPackage.name,
                reviews: transformedReviews
              });
            } catch (error) {
              console.error(`Error fetching reviews for travel package ${travelPackage.id}:`, error);
              servicesWithReviews.push({
                serviceType: 'travelPackage',
                serviceId: travelPackage.id,
                serviceName: travelPackage.name,
                reviews: []
              });
            }
          }
        }
      } catch (error) {
        console.error("Error fetching reviews:", error);
      }
      
      // Filter out services with no reviews for better performance
      // but make sure to keep at least one service of each type for proper display
      const serviceTypeMap: Record<string, boolean> = {};
      const filteredServices = servicesWithReviews.filter(service => {
        // Always keep services with reviews
        if (service.reviews.length > 0) {
          serviceTypeMap[service.serviceType] = true;
          return true;
        }
        
        // For services without reviews, keep only one of each type
        if (!serviceTypeMap[service.serviceType]) {
          serviceTypeMap[service.serviceType] = true;
          return true;
        }
        
        return false;
      });
      
      console.log("Final services with reviews:", filteredServices);
      return filteredServices;
    },
    // Improved enabled condition to prevent unnecessary refetches
    enabled: !!user && 
      (!isLoadingHotels && !!hotels) && 
      (!isLoadingRestaurants && !!restaurants) && 
      (!isLoadingCars && !!cars) && 
      (!isLoadingGuides && !!guides) &&
      (!isLoadingTravelPackages && !!travelPackages),
    // Add staleTime to prevent frequent refetches
    staleTime: 60000, // 1 minute
    // Use a retry to help ensure data is loaded
    retry: 2
  });
  
  // Format date string
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'PPP');
    } catch (e) {
      return dateString;
    }
  };
  
  // Helper to render star rating
  const renderStarRating = (rating: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            className={`h-4 w-4 ${star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} 
          />
        ))}
        <span className="ml-2 text-sm">{rating.toFixed(1)}</span>
      </div>
    );
  };
  
  // Filter reviews by service type
  const filteredServicesWithReviews = React.useMemo(() => {
    // Ensure servicesWithReviews is an array
    const services = servicesWithReviews || [];
    
    if (activeTab === "all") {
      return services;
    }
    
    return services.filter(service => service.serviceType === activeTab);
  }, [servicesWithReviews, activeTab]);
  
  // Count total reviews - make this a useMemo to avoid recalculation
  const reviewCounts = React.useMemo(() => {
    // Ensure servicesWithReviews is an array
    const services = servicesWithReviews || [];
    
    const hotelReviews = services
      .filter(s => s.serviceType === 'hotel')
      .reduce((total, service) => total + service.reviews.length, 0);
      
    const restaurantReviews = services
      .filter(s => s.serviceType === 'restaurant')
      .reduce((total, service) => total + service.reviews.length, 0);
      
    const carReviews = services
      .filter(s => s.serviceType === 'car')
      .reduce((total, service) => total + service.reviews.length, 0);
      
    const guideReviews = services
      .filter(s => s.serviceType === 'guide')
      .reduce((total, service) => total + service.reviews.length, 0);
      
    const travelPackageReviews = services
      .filter(s => s.serviceType === 'travelPackage')
      .reduce((total, service) => total + service.reviews.length, 0);
      
    const totalReviews = hotelReviews + restaurantReviews + carReviews + guideReviews + travelPackageReviews;
    
    return {
      total: totalReviews,
      hotel: hotelReviews,
      restaurant: restaurantReviews,
      car: carReviews,
      guide: guideReviews,
      travelPackage: travelPackageReviews
    };
  }, [servicesWithReviews]);
  
  // Loading indicator
  if (isLoadingHotels || isLoadingRestaurants || isLoadingCars || isLoadingGuides || isLoadingTravelPackages || isLoadingReviews) {
    return (
      <DashboardLayout title="Reviews">
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="flex flex-col items-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="mt-4 text-lg text-muted-foreground">Loading reviews...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout title="Reviews">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Customer Reviews</h1>
        <p className="text-muted-foreground">
          View and manage reviews from your customers across all your services.
        </p>
        
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="all">
              All Reviews
              <Badge variant="secondary" className="ml-2">{reviewCounts.total}</Badge>
            </TabsTrigger>
            <TabsTrigger value="hotel">
              Hotels
              <Badge variant="secondary" className="ml-2">{reviewCounts.hotel}</Badge>
            </TabsTrigger>
            <TabsTrigger value="restaurant">
              Restaurants
              <Badge variant="secondary" className="ml-2">{reviewCounts.restaurant}</Badge>
            </TabsTrigger>
            <TabsTrigger value="car">
              Cars
              <Badge variant="secondary" className="ml-2">{reviewCounts.car}</Badge>
            </TabsTrigger>
            <TabsTrigger value="guide">
              Guides
              <Badge variant="secondary" className="ml-2">{reviewCounts.guide}</Badge>
            </TabsTrigger>
            <TabsTrigger value="travelPackage">
              Travel Packages
              <Badge variant="secondary" className="ml-2">{reviewCounts.travelPackage}</Badge>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value={activeTab}>
            {!filteredServicesWithReviews || (
              filteredServicesWithReviews.length === 0 || 
              filteredServicesWithReviews.every(service => service.reviews.length === 0)
            ) ? (
              <Card>
                <CardHeader>
                  <CardTitle>No Reviews Found</CardTitle>
                  <CardDescription>
                    You don't have any reviews for your services yet.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <div className="space-y-8">
                {filteredServicesWithReviews
                  // Sort services with reviews first
                  .sort((a, b) => b.reviews.length - a.reviews.length)
                  .map((service) => (
                  <Card key={`${service.serviceType}-${service.serviceId}`}>
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <div>
                          <CardTitle>{service.serviceName}</CardTitle>
                          <CardDescription>
                            {service.serviceType === 'travelPackage' 
                              ? 'Travel Package'
                              : service.serviceType.charAt(0).toUpperCase() + service.serviceType.slice(1)} • 
                            {service.reviews.length} review{service.reviews.length !== 1 ? 's' : ''}
                          </CardDescription>
                        </div>
                        {service.reviews.length > 0 && (
                          <div className="flex items-center">
                            <p className="mr-2 text-sm font-medium">Average Rating:</p>
                            {renderStarRating(
                              service.reviews.reduce((sum, review) => sum + review.rating, 0) / service.reviews.length
                            )}
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {service.reviews.length === 0 ? (
                        <p className="text-center py-4 text-muted-foreground">No reviews yet</p>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Date</TableHead>
                              <TableHead>Customer</TableHead>
                              <TableHead>Rating</TableHead>
                              <TableHead>Comment</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {service.reviews.map((review) => (
                              <TableRow key={review.id}>
                                <TableCell className="whitespace-nowrap">
                                  {formatDate(review.createdAt)}
                                </TableCell>
                                <TableCell>
                                  {review.user?.name || review.user?.username || 'Anonymous'}
                                </TableCell>
                                <TableCell>
                                  {renderStarRating(review.rating)}
                                </TableCell>
                                <TableCell className="max-w-md">
                                  {review.comment}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default VendorReviewsPage;