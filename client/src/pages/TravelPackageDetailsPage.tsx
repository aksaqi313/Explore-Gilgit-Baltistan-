"use client";

import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { 
  MapPin, 
  Clock, 
  Users, 
  CalendarDays, 
  CheckSquare,
  Check,
  XCircle,
  Phone,
  Mail,
  Star,
  ArrowLeft,
  Calendar,
  ThumbsUp,
  User
} from "lucide-react";
import ReviewsSection from "@/components/ReviewsSection";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

interface ImageObject {
  id?: string;
  url: string;
  alt?: string;
}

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
  images: (string | ImageObject)[];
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
  specialOffers?: any;
  createdAt?: Date;
}

const TravelPackageDetailsPage: React.FC = () => {
  const params = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const id = params.id;
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [reviewDialogOpen, setReviewDialogOpen] = useState<boolean>(false);
  const queryClient = useQueryClient();

  // Fetch travel package data
  const { data: travelPackage, isLoading, error } = useQuery<TravelPackage>({
    queryKey: [`/api/travel-packages/${id}`],
    retry: 1,
  });
  
  // Fetch package reviews
  const { data: reviews = [] } = useQuery<any[]>({
    queryKey: [`/api/travel-packages/${id}/reviews`],
    retry: 1,
    enabled: !!id,
  });
  
  // Submit review mutation
  const submitReviewMutation = useMutation({
    mutationFn: (reviewData: { rating: number, comment: string }) => {
      return apiRequest({
        method: "POST",
        endpoint: `/api/travel-packages/${id}/reviews`,
        data: reviewData
      });
    },
    onSuccess: () => {
      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback!",
      });
      setReviewDialogOpen(false);
      setComment("");
      setRating(5);
      // Invalidate queries to refetch the package and reviews
      queryClient.invalidateQueries({ queryKey: [`/api/travel-packages/${id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/travel-packages/${id}/reviews`] });
    },
    onError: (error) => {
      console.error("Review submission error:", error);
      toast({
        title: "Error",
        description: "Failed to submit your review. Please make sure you're signed in and try again.",
        variant: "destructive",
      });
    }
  });
  
  // Handle submitting a review
  const handleSubmitReview = async () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to submit a review",
        variant: "destructive",
      });
      // Redirect to traveler-auth page for authentication
      setLocation('/traveler-auth');
      return;
    }
    
    if (!comment.trim()) {
      toast({
        title: "Error",
        description: "Please enter a comment for your review",
        variant: "destructive",
      });
      return;
    }
    
    submitReviewMutation.mutate({ rating, comment });
  };

  // Handle booking
  const [, setLocation] = useLocation();
  const [guestCount, setGuestCount] = useState(1);
  const [specialRequests, setSpecialRequests] = useState("");
  
  // Create a custom setter that updates both start date and end date
  const [startDate, setStartDateRaw] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(() => {
    // Initialize with duration days after start date if available, otherwise tomorrow
    const newEndDate = new Date(startDate);
    if (travelPackage && travelPackage.duration) {
      newEndDate.setDate(newEndDate.getDate() + travelPackage.duration);
    } else {
      newEndDate.setDate(newEndDate.getDate() + 1);
    }
    return newEndDate;
  });
  
  // Custom setter that updates both dates
  const setStartDate = (date: Date) => {
    setStartDateRaw(date);
    // Also update end date based on the new start date
    const newEndDate = new Date(date);
    if (travelPackage && travelPackage.duration) {
      newEndDate.setDate(newEndDate.getDate() + travelPackage.duration);
    } else {
      newEndDate.setDate(newEndDate.getDate() + 1);
    }
    setEndDate(newEndDate);
  };
  
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);

  // Create booking mutation
  const createBookingMutation = useMutation({
    mutationFn: (bookingData: any) => {
      console.log("API Request:", {
        method: "POST",
        endpoint: "/api/bookings",
        data: bookingData,
      });
      return apiRequest({
        method: "POST",
        endpoint: "/api/bookings",
        data: bookingData,
      });
    },
    onSuccess: async (response) => {
      try {
        const data = await response.json();
        console.log("Booking success:", data);
        toast({
          title: "Package Booking Created",
          description: "Redirecting to payment...",
        });
        // Redirect to checkout page with booking ID
        // Use route parameters instead of query parameters to match App.tsx route definition
        setLocation(`/checkout/${data.id || data.booking?.id}`);
      } catch (err) {
        // If response.json() fails, the response might be empty but still successful
        console.log("Booking created successfully, but response parsing failed:", err);
        toast({
          title: "Package Booking Created",
          description: "Redirecting to payment page...",
        });
        // Try to get ID from response URL or headers
        const locationHeader = response.headers?.get("Location");
        if (locationHeader) {
          const idMatch = locationHeader.match(/\/(\d+)$/);
          if (idMatch) {
            setLocation(`/checkout/${idMatch[1]}`);
            return;
          }
        }
        // If we can't extract ID from headers, go to bookings page
        setLocation("/user/bookings");
      }
    },
    onError: (error: any) => {
      console.error("Booking creation error:", error);
      // Try to parse error response
      if (error.response) {
        error.response.json().then((data: any) => {
          console.error("Error details:", data);
          toast({
            title: "Error",
            description: data.message || "Failed to create your booking. Please try again.",
            variant: "destructive",
          });
        }).catch(() => {
          toast({
            title: "Error",
            description: "Failed to create your booking. Please try again.",
            variant: "destructive",
          });
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to create your booking. Please try again.",
          variant: "destructive",
        });
      }
    }
  });
  
  const handleBookNow = () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to book this package",
        variant: "destructive",
      });
      // Redirect to traveler-auth page for authentication
      setLocation('/traveler-auth');
      return;
    }
    
    // Open booking dialog
    setBookingDialogOpen(true);
  };
  
  const handleBookingSubmit = () => {
    if (!travelPackage || !user) return;
    
    const bookingData = {
      serviceType: "travel_package", // This must match exactly what the server expects
      serviceId: travelPackage.id,
      vendorId: travelPackage.userId,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      guestCount,
      specialRequests,
      amount: Math.max(500, displayPrice * guestCount), // Ensure minimum 500 PKR for Stripe
      serviceName: travelPackage.name, 
      serviceLocation: `${travelPackage.city}, ${travelPackage.country}`,
    };
    
    createBookingMutation.mutate(bookingData);
    setBookingDialogOpen(false);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error || !travelPackage) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>
            Failed to load package details. Please try again later.
          </AlertDescription>
        </Alert>
        <Link href="/book-now">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Packages
          </Button>
        </Link>
      </div>
    );
  }

  const {
    name,
    description,
    location,
    city,
    country,
    pricePerPerson,
    price_per_person,
    duration,
    maxGroupSize,
    max_group_size,
    difficulty,
    images,
    itinerary,
    included,
    excluded,
    startDates,
    start_dates,
    contactPhone,
    contactEmail,
    averageRating,
    reviewCount
  } = travelPackage;
  
  // We'll handle the duration calculation directly in the initialization instead of using useEffect

  // Handle both camelCase and snake_case props
  const displayPrice = pricePerPerson || price_per_person || 0;
  const displayMaxGroupSize = maxGroupSize || max_group_size || 0;
  const displayStartDates = startDates || start_dates || [];
  const formattedStartDates = Array.isArray(displayStartDates) 
    ? displayStartDates.map(date => new Date(date).toLocaleDateString())
    : [];

  // Process images to handle both object format and string format
  const processedImages = images && Array.isArray(images)
    ? images.map(img => {
        if (typeof img === 'object' && img !== null && 'url' in img) {
          return (img as ImageObject).url;
        }
        return img as string;
      })
    : [];

  const mainImage = processedImages.length > 0 
    ? processedImages[selectedImageIndex] 
    : "/placeholder.svg";

  const formatDifficulty = (difficulty: string) => {
    if (!difficulty) return null;
    
    const color = 
      difficulty.toLowerCase() === "easy" ? "bg-green-100 text-green-800" :
      difficulty.toLowerCase() === "medium" ? "bg-yellow-100 text-yellow-800" :
      "bg-red-100 text-red-800";
    
    return (
      <Badge className={color}>
        {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">

      {/* Package Header */}
      <div className="flex flex-col md:flex-row justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{name}</h1>
          <div className="flex items-center mt-2 text-gray-600">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{location}, {city}, {country}</span>
          </div>
        </div>
        
        <div className="mt-4 md:mt-0 flex items-center">
          {averageRating && (
            <div className="flex items-center mr-4 bg-blue-50 px-3 py-1 rounded">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 mr-1" />
              <span className="font-medium">{averageRating.toFixed(1)}</span>
              <span className="text-gray-500 ml-1">({reviewCount} reviews)</span>
            </div>
          )}
          {formatDifficulty(difficulty)}
        </div>
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="md:col-span-2">
          <div className="rounded-lg overflow-hidden bg-gray-100 aspect-[16/9]">
            <img 
              src={mainImage}
              alt={`${name} - Main view`}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder.svg";
              }}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          {processedImages.slice(0, 4).map((image, index) => (
            <div 
              key={index}
              className={`rounded-lg overflow-hidden bg-gray-100 aspect-square cursor-pointer border-2 transition-all
                ${selectedImageIndex === index ? 'border-blue-500' : 'border-transparent hover:border-blue-200'}`}
              onClick={() => setSelectedImageIndex(index)}
            >
              <img 
                src={image}
                alt={`${name} - View ${index + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder.svg";
                }}
              />
            </div>
          ))}
          {processedImages.length > 4 && (
            <div className="rounded-lg overflow-hidden bg-gray-100 aspect-square flex items-center justify-center text-gray-500">
              +{processedImages.length - 4} more
            </div>
          )}
        </div>
      </div>

      {/* Package Info and Booking */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2">
          {/* Tabs for different sections */}
          <Tabs defaultValue="overview">
            <TabsList className="mb-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
              <TabsTrigger value="included">What's Included</TabsTrigger>
              <TabsTrigger value="dates">Available Dates</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold mb-2">About This Package</h2>
                <p className="text-gray-700">{description}</p>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-blue-500 mr-2" />
                  <div>
                    <div className="text-sm text-gray-500">Duration</div>
                    <div className="font-medium">{duration} days</div>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Users className="h-5 w-5 text-blue-500 mr-2" />
                  <div>
                    <div className="text-sm text-gray-500">Group Size</div>
                    <div className="font-medium">Max {displayMaxGroupSize} people</div>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-blue-500 mr-2" />
                  <div>
                    <div className="text-sm text-gray-500">Start Dates</div>
                    <div className="font-medium">{formattedStartDates.length} available</div>
                  </div>
                </div>
                
                {contactPhone && (
                  <div className="flex items-center">
                    <Phone className="h-5 w-5 text-blue-500 mr-2" />
                    <div>
                      <div className="text-sm text-gray-500">Contact Phone</div>
                      <div className="font-medium">{contactPhone}</div>
                    </div>
                  </div>
                )}
                
                {contactEmail && (
                  <div className="flex items-center">
                    <Mail className="h-5 w-5 text-blue-500 mr-2" />
                    <div>
                      <div className="text-sm text-gray-500">Contact Email</div>
                      <div className="font-medium">{contactEmail}</div>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="itinerary" className="space-y-4">
              <h2 className="text-xl font-semibold mb-2">Day by Day Itinerary</h2>
              
              {Array.isArray(itinerary) && itinerary.length > 0 ? (
                <div className="space-y-4">
                  {/* Sort itinerary by day number */}
                  {[...itinerary].sort((a, b) => a.day - b.day).map((day, index) => (
                    <div key={index} className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-medium text-lg">Day {day.day}: {day.title}</h3>
                      <p className="text-gray-700 mt-1">{day.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Detailed itinerary information not available.</p>
              )}
            </TabsContent>
            
            <TabsContent value="included" className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <CheckSquare className="h-5 w-5 text-green-500 mr-2" />
                  What's Included
                </h2>
                
                {Array.isArray(included) && included.length > 0 ? (
                  <ul className="space-y-2">
                    {included.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">No included items specified.</p>
                )}
              </div>
              
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <XCircle className="h-5 w-5 text-red-500 mr-2" />
                  What's Not Included
                </h2>
                
                {Array.isArray(excluded) && excluded.length > 0 ? (
                  <ul className="space-y-2">
                    {excluded.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <XCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">No excluded items specified.</p>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="dates">
              <h2 className="text-xl font-semibold mb-4">Available Start Dates</h2>
              
              {formattedStartDates.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {formattedStartDates.map((date, index) => (
                    <div key={index} className="flex items-center bg-gray-50 p-3 rounded-lg">
                      <CalendarDays className="h-5 w-5 text-blue-500 mr-2" />
                      <span>{date}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No start dates are currently available. Please contact the provider for more information.</p>
              )}
            </TabsContent>
            
            <TabsContent value="reviews">
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Traveler Reviews</h2>
                  <div className="flex items-center gap-3">
                    {averageRating && (
                      <div className="flex items-center bg-blue-50 px-3 py-1 rounded">
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500 mr-1" />
                        <span className="font-medium">{averageRating.toFixed(1)}</span>
                        <span className="text-gray-500 ml-1">({reviewCount} reviews)</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Use the ReviewsSection component for consistent review display */}
                <ReviewsSection 
                  serviceType="travel_package" 
                  serviceId={parseInt(id as string)} 
                  isOwner={user ? travelPackage.userId === user.id : false}
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Booking Card */}
        <div className="lg:col-span-1">
          <div className="bg-white shadow-md rounded-lg p-6 border border-gray-200 sticky top-4">
            <div className="text-2xl font-bold text-gray-900 mb-2">
              PKR {displayPrice.toLocaleString()}
              <span className="text-sm text-gray-500 font-normal"> / per person</span>
            </div>
            
            <Separator className="my-4" />
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{duration} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Group Size:</span>
                <span className="font-medium">Up to {displayMaxGroupSize} people</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Difficulty:</span>
                <span className="font-medium capitalize">{difficulty}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Location:</span>
                <span className="font-medium">{city}, {country}</span>
              </div>
            </div>
            
            <Button 
              className="w-full mb-3" 
              size="lg" 
              onClick={handleBookNow}
            >
              Book Now
            </Button>
            
            <p className="text-sm text-gray-500 text-center">
              Secure your spot now. Free cancellation available.
            </p>
          </div>
        </div>
      </div>
      
      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
            <DialogDescription>
              Share your experience with this travel package. Your feedback helps other travelers.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="rating">Rating</Label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-8 w-8 cursor-pointer ${
                      star <= rating 
                        ? 'text-yellow-500 fill-yellow-500' 
                        : 'text-gray-300'
                    }`}
                    onClick={() => setRating(star)}
                  />
                ))}
                <span className="ml-2 text-gray-600">
                  {rating} out of 5
                </span>
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <Label htmlFor="comment">Your Review</Label>
              <Textarea
                id="comment"
                placeholder="Share details of your experience with this travel package..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={5}
                className="resize-none"
              />
            </div>
          </div>
          
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button 
              onClick={handleSubmitReview}
              disabled={submitReviewMutation.isPending || !comment.trim()}
            >
              {submitReviewMutation.isPending ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-t-transparent"></div>
                  Submitting...
                </>
              ) : "Submit Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Booking Dialog */}
      <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Book Travel Package</DialogTitle>
            <DialogDescription>
              Complete your booking for {name}. You will be redirected to payment after booking.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate.toISOString().split('T')[0]}
                  onChange={(e) => {
                    const newDate = new Date(e.target.value);
                    setStartDate(newDate);
                    
                    // Update end date to be start date + duration
                    const newEndDate = new Date(newDate);
                    newEndDate.setDate(newEndDate.getDate() + duration);
                    setEndDate(newEndDate);
                  }}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div className="flex flex-col gap-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate.toISOString().split('T')[0]}
                  onChange={(e) => setEndDate(new Date(e.target.value))}
                  min={new Date(startDate.getTime() + 86400000).toISOString().split('T')[0]}
                />
                <p className="text-xs text-muted-foreground">
                  Total: {Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))} days
                </p>
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <Label htmlFor="guestCount">Number of Travelers</Label>
              <Input
                id="guestCount"
                type="number"
                min={1}
                max={displayMaxGroupSize}
                value={guestCount}
                onChange={(e) => setGuestCount(parseInt(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">
                Max {displayMaxGroupSize} people allowed
              </p>
            </div>
            
            <div className="flex flex-col gap-2">
              <Label htmlFor="specialRequests">Special Requests (Optional)</Label>
              <Textarea
                id="specialRequests"
                placeholder="Any special requirements or notes for your booking..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                rows={3}
              />
            </div>
            
            <div className="bg-muted p-4 rounded-lg mt-4">
              <div className="text-sm font-medium mb-2">Price Summary</div>
              <div className="flex justify-between mb-1">
                <span className="text-muted-foreground">
                  Package ({guestCount} {guestCount === 1 ? 'person' : 'people'})
                </span>
                <span>PKR {(displayPrice * guestCount).toLocaleString()}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-medium">
                <span>Total</span>
                <span>PKR {(displayPrice * guestCount).toLocaleString()}</span>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button 
              onClick={handleBookingSubmit}
              disabled={createBookingMutation.isPending}
            >
              {createBookingMutation.isPending ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-t-transparent"></div>
                  Processing...
                </>
              ) : "Proceed to Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TravelPackageDetailsPage;