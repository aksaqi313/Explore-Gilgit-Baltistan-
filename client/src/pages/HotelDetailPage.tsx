import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams, useLocation } from 'wouter';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format, differenceInDays, isAfter, isBefore, addDays } from 'date-fns';
import { Star, MapPin, Wifi, Coffee, Car, Utensils, Users, Calendar as CalendarIcon, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { cn } from "@/lib/utils";
import { useProtectedAction } from '../hooks/use-protected-action';

// Define hotel and room interfaces
interface HotelImage {
  id: string;
  url: string;
}

interface Room {
  id: string | number;
  type: string;
  name?: string; // Optional for backward compatibility
  description: string;
  capacity: number;
  price: number;
  pricePerNight?: number; // Optional for backward compatibility
  roomNumber?: string; // Add room number field
  images: HotelImage[];
  available: boolean;
}

interface Hotel {
  id: number;
  userId: number;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  pricePerNight: number;
  amenities: string[];
  rooms: Room[];
  images: HotelImage[];
  contactPhone?: string;
  contactEmail?: string;
  averageRating?: number;
  reviewCount?: number;
}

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

// Define review form schema
const reviewSchema = z.object({
  rating: z.number({
    required_error: "Rating is required",
  }).min(1, "Rating must be at least 1").max(5, "Rating must be at most 5"),
  comment: z.string({
    required_error: "Comment is required",
  }).min(3, "Comment must be at least 3 characters long").max(500, "Comment must be at most 500 characters long"),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

// Define booking form schema
const bookingSchema = z.object({
  startDate: z.date({
    required_error: "Check-in date is required",
  }),
  endDate: z.date({
    required_error: "Check-out date is required",
  }),
  guestCount: z.number({
    required_error: "Number of guests is required",
  }).min(1, "At least one guest is required"),
  roomId: z.string({
    required_error: "Please select a room",
  }),
  specialRequests: z.string().optional(),
}).refine(data => isAfter(data.startDate, new Date()), {
  message: "Check-in date must be in the future",
  path: ["startDate"],
}).refine(data => isAfter(data.endDate, data.startDate), {
  message: "Check-out date must be after check-in date",
  path: ["endDate"],
});

type BookingFormValues = z.infer<typeof bookingSchema>;

const HotelDetailPage: React.FC = () => {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const params = useParams<{ id: string }>();
  const hotelId = parseInt(params.id);

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);

  const { protectedAction, isAuthenticated } = useProtectedAction();

  // Form setup for booking
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      startDate: addDays(new Date(), 1),
      endDate: addDays(new Date(), 2),
      guestCount: 1,
      roomId: "",
      specialRequests: "",
    },
  });

  // Reset form when dialog closes
  useEffect(() => {
    if (!bookingDialogOpen) {
      // Wait a bit to reset the form after the dialog animation completes
      const timer = setTimeout(() => {
        if (!selectedRoom) {
          form.reset();
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [bookingDialogOpen, form, selectedRoom]);

  // Update formData when selected room changes
  useEffect(() => {
    if (selectedRoom) {
      form.setValue('roomId', String(selectedRoom.id));
    }
  }, [selectedRoom, form]);

  // Get date range from form for availability checking
  const startDate = form.watch('startDate');
  const endDate = form.watch('endDate');

  // Fetch hotel details with real-time availability based on selected dates
  const { data: hotel, isLoading, error, refetch } = useQuery<Hotel>({
    queryKey: ['/api/public/hotels', hotelId, startDate, endDate],
    queryFn: async () => {
      // Format dates for API query params
      const formattedStartDate = startDate ? format(startDate, 'yyyy-MM-dd') : '';
      const formattedEndDate = endDate ? format(endDate, 'yyyy-MM-dd') : '';
      
      // Add date parameters to check room availability
      const queryParams = new URLSearchParams();
      if (formattedStartDate) queryParams.append('startDate', formattedStartDate);
      if (formattedEndDate) queryParams.append('endDate', formattedEndDate);
      
      const url = `/api/public/hotels/${hotelId}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await apiRequest('GET', url);
      return response.json();
    },
    enabled: !isNaN(hotelId),
  });
  
  // When date range changes, refetch with updated availability information
  useEffect(() => {
    if (startDate && endDate) {
      refetch();
    }
  }, [startDate, endDate, refetch]);
  
  // Fetch reviews
  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ['/api/reviews', 'hotel', hotelId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/reviews/hotel/${hotelId}`);
      return response.json();
    },
    enabled: !isNaN(hotelId),
  });
  
  // Setup review form
  const reviewForm = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: '',
    },
  });

  // Create review mutation
  const reviewMutation = useMutation({
    mutationFn: (values: ReviewFormValues) => {
      if (!hotel) throw new Error("Hotel data not available");
      
      return apiRequest('POST', '/api/reviews', {
          serviceType: 'hotel',
          serviceId: hotel.id,
          rating: values.rating,
          comment: values.comment
      });
    },
    onSuccess: () => {
      toast({
        title: "Review submitted",
        description: "Your review has been submitted successfully. Thank you for your feedback!",
      });
      setReviewDialogOpen(false);
      reviewForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/reviews', 'hotel', hotelId] });
      queryClient.invalidateQueries({ queryKey: ['/api/public/hotels', hotelId] });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Review submission failed",
        description: "There was a problem submitting your review. Please try again.",
      });
      console.error('Review error:', error);
    }
  });
  
  // Handle review form submission
  const onReviewSubmit = (values: ReviewFormValues) => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "Please login to submit a review",
      });
      navigate('/vendor-auth');
      return;
    }
    
    reviewMutation.mutate(values);
  };

  // Create booking mutation
  const bookingMutation = useMutation({
    mutationFn: (values: BookingFormValues) => {
      if (!hotel) throw new Error("Hotel data not available");
      if (!selectedRoom) throw new Error("No room selected");

      const selectedRoomData = hotel.rooms.find(r => String(r.id) === values.roomId);
      if (!selectedRoomData) throw new Error("Selected room not found");
      
      // Check if room is still available before submitting
      if (!selectedRoomData.available) {
        throw new Error("This room is no longer available for booking. It may have just been booked by another traveler.");
      }

      const days = differenceInDays(values.endDate, values.startDate);
      const roomPrice = selectedRoomData.pricePerNight || selectedRoomData.price;
      // Calculate the actual total price
      const originalAmount = roomPrice * (days > 0 ? days : 1);
      
      // For Stripe, ensure the minimum amount (500 PKR)
      // But we'll keep the original amount for display purposes
      const stripeSafeAmount = Math.max(500, originalAmount);

      return apiRequest('POST', '/api/bookings', {
          serviceType: 'hotel',
          serviceId: hotel.id,
          roomId: values.roomId,
          room_No: selectedRoomData.roomNumber || `${selectedRoomData.type}-${values.roomId}`,
          startDate: values.startDate.toISOString(),
          endDate: values.endDate.toISOString(),
          guestCount: values.guestCount,
          specialRequests: values.specialRequests || '',
          amount: stripeSafeAmount, // Use the safe amount for Stripe processing
          displayAmount: originalAmount, // Keep original amount for display
          roomType: selectedRoomData.type,
          roomName: selectedRoomData.name || selectedRoomData.type,
          vendorId: hotel.userId
      });
    },
    onSuccess: async (response) => {
      try {
        const data = await response.json();
        toast({
          title: "Booking created",
          description: "Redirecting to payment page...",
        });
        setBookingDialogOpen(false);
        queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
        
        // Also invalidate hotel data to refresh room availability
        queryClient.invalidateQueries({ queryKey: ['/api/public/hotels', hotelId] });
        
        // Redirect to payment page with the booking ID using route params
        if (data && data.booking && data.booking.id) {
          navigate(`/checkout/${data.booking.id}`);
        } else if (data && data.id) {
          navigate(`/checkout/${data.id}`);
        } else {
          toast({
            variant: "destructive",
            title: "Payment Error",
            description: "Could not process payment. Try again from your bookings page.",
          });
        }
      } catch (error) {
        console.error('Error parsing booking response:', error);
        toast({
          variant: "destructive",
          title: "Payment Error",
          description: "Could not process payment. Try again from your bookings page.",
        });
      }
    },
    onError: (error: any) => {
      // Extract error message from response if available
      let errorMessage = "There was a problem with your booking. Please try again.";
      
      if (error.message) {
        errorMessage = error.message;
      } else if (error.response) {
        try {
          // Try to extract error from response
          error.response.json().then((data: any) => {
            if (data && data.message) {
              toast({
                variant: "destructive",
                title: "Booking failed",
                description: data.message,
              });
            }
          });
          return; // Don't show the generic toast if we're extracting from response
        } catch (e) {
          // Fallback to default error
        }
      }
      
      toast({
        variant: "destructive",
        title: "Booking failed",
        description: errorMessage,
      });
      console.error('Booking error:', error);
      
      // If the error is related to availability, refresh the hotel data
      if (errorMessage.includes("no longer available") || errorMessage.includes("not available")) {
        queryClient.invalidateQueries({ queryKey: ['/api/public/hotels', hotelId] });
        setBookingDialogOpen(false);
      }
    }
  });

  // Handle form submission
  const onSubmit = async (values: BookingFormValues) => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "Please login to make a booking",
      });
      navigate('/vendor-auth');
      return;
    }

    if (!selectedRoom) {
      toast({
        variant: "destructive",
        title: "Room selection required",
        description: "Please select a room to continue with booking",
      });
      return;
    }
    
    // Get the latest hotel data to ensure we have the most up-to-date availability
    try {
      const refreshedHotelData = await queryClient.fetchQuery({
        queryKey: ['/api/public/hotels', hotelId],
        queryFn: async () => {
          const response = await apiRequest('GET', `/api/public/hotels/${hotelId}`);
          return response.json();
        },
      });
      
      // Re-check room availability with latest data
      if (refreshedHotelData && refreshedHotelData.rooms) {
        const latestRoomData = refreshedHotelData.rooms.find(
          (r: Room) => String(r.id) === values.roomId
        );
        
        if (!latestRoomData || !latestRoomData.available) {
          toast({
            variant: "destructive",
            title: "Room Unavailable",
            description: "This room is no longer available for the selected dates. It may have just been booked by another traveler.",
          });
          setBookingDialogOpen(false);
          return;
        }
      }
      
      // Proceed with booking since room is confirmed available
      bookingMutation.mutate(values);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Booking error",
        description: error.message || "An unexpected error occurred",
      });
      console.error('Submit error:', error);
    }
  };

  // Handle room selection
  const handleRoomSelect = (room: Room) => {
    // First check if room is available (additional validation)
    if (!room.available) {
      toast({
        variant: "destructive",
        title: "Room Unavailable",
        description: "This room is no longer available for booking. It may have just been booked by another traveler.",
      });
      return;
    }
    
    setSelectedRoom(room);
    form.setValue('roomId', String(room.id));
    form.clearErrors('roomId');
    form.setValue('guestCount', 1);
    setBookingDialogOpen(true);
  };

  // Calculate total price for booking
  const calculateTotal = () => {
    const startDate = form.watch('startDate');
    const endDate = form.watch('endDate');
    const roomId = form.watch('roomId');

    if (!startDate || !endDate || !roomId || !hotel) return 0;

    const selectedRoom = hotel.rooms.find(r => String(r.id) === roomId);
    if (!selectedRoom) return 0;

    const days = differenceInDays(endDate, startDate);
    const price = selectedRoom.pricePerNight || selectedRoom.price;
    return price * (days > 0 ? days : 1);
  };

  // This function will run only if the user is authenticated
  // Otherwise, it will redirect to the auth page
  const handleBookNow = protectedAction(() => {
    // Actual booking logic here
    console.log('Processing booking for hotel', hotelId);
    // Navigate to checkout or continue booking flow
  }, 'book this hotel');

  // Another protected action for saving to favorites
  const handleSaveToFavorites = protectedAction(() => {
    console.log('Saving hotel to favorites', hotelId);
    // Actual save logic here
  }, 'save to favorites');

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="md:col-span-2">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
            </div>
            <div>
              <div className="h-40 bg-gray-200 rounded mb-4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="text-center p-8 bg-red-50 rounded-lg">
          <h3 className="text-xl font-medium text-red-800 mb-2">Error Loading Hotel</h3>
          <p className="text-red-600">Unable to load hotel details. Please try again later.</p>
          <Button onClick={() => navigate('/hotels')} className="mt-4">
            Return to Hotels
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Hotel Name and Rating */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{hotel.name}</h1>
          <div className="flex items-center text-gray-600 mb-2">
            <MapPin className="h-5 w-5 mr-1" />
            <span>{hotel.address}, {hotel.city}, {hotel.country}</span>
          </div>
        </div>
        <div className="flex items-center bg-blue-50 px-3 py-2 rounded-lg mt-2 md:mt-0">
          <Star className="h-5 w-5 text-yellow-500 mr-1" fill="currentColor" />
          <span className="font-bold text-lg">
            {hotel.averageRating ? hotel.averageRating.toFixed(1) : 'New'}
          </span>
          <span className="text-sm text-gray-500 ml-1">
            ({hotel.reviewCount || 0} reviews)
          </span>
        </div>
      </div>

      {/* Image Carousel */}
      <div className="mb-8">
        <Carousel className="w-full max-w-3xl mx-auto">
          <CarouselContent>
            {hotel.images && hotel.images.length > 0 ? (
              hotel.images.map((image) => (
                <CarouselItem key={image.id}>
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-lg">
                    <img
                      src={image.url}
                      alt={hotel.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </CarouselItem>
              ))
            ) : (
              <CarouselItem>
                <div className="aspect-[16/9] w-full bg-gray-200 flex items-center justify-center rounded-lg">
                  <p className="text-gray-500">No images available</p>
                </div>
              </CarouselItem>
            )}
          </CarouselContent>
          <CarouselPrevious className="left-2" />
          <CarouselNext className="right-2" />
        </Carousel>
      </div>
      
      {/* Date selection for availability check */}
      <div className="mb-8 bg-blue-50 p-6 rounded-lg border border-blue-100">
        <h2 className="text-xl font-semibold mb-4 text-blue-700">Check Room Availability</h2>
        <p className="text-sm text-blue-600 mb-4">Select your travel dates to see real-time room availability</p>
        
        <Form {...form}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Check-in Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full flex justify-between text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => 
                          date < new Date() ||
                          (form.watch('endDate') && date > form.watch('endDate'))
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Check-out Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full flex justify-between text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => 
                          date <= form.watch('startDate') || 
                          date < new Date()
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground mb-2">
              Room availability will update automatically based on your selected dates
            </p>
          </div>
        </Form>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rooms">Rooms</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <h2 className="text-2xl font-semibold mb-4">About this hotel</h2>
              <p className="text-gray-700 mb-6 whitespace-pre-line">{hotel.description}</p>
              
              <h3 className="text-xl font-semibold mb-3">Amenities</h3>
              {hotel.amenities && hotel.amenities.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  {hotel.amenities.map((amenity, index) => (
                    <div key={index} className="flex items-center">
                      {amenity.toLowerCase().includes('wifi') ? (
                        <Wifi className="h-5 w-5 mr-2 text-blue-500" />
                      ) : amenity.toLowerCase().includes('breakfast') ? (
                        <Coffee className="h-5 w-5 mr-2 text-blue-500" />
                      ) : amenity.toLowerCase().includes('parking') ? (
                        <Car className="h-5 w-5 mr-2 text-blue-500" />
                      ) : amenity.toLowerCase().includes('restaurant') ? (
                        <Utensils className="h-5 w-5 mr-2 text-blue-500" />
                      ) : (
                        <Star className="h-5 w-5 mr-2 text-blue-500" />
                      )}
                      <span className="text-gray-700">{amenity}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 mb-6">No amenities listed</p>
              )}
              
              <h3 className="text-xl font-semibold mb-3">Contact Information</h3>
              <div className="text-gray-700 mb-2">
                <strong>Phone:</strong> {hotel.contactPhone || 'Not provided'}
              </div>
              <div className="text-gray-700">
                <strong>Email:</strong> {hotel.contactEmail || 'Not provided'}
              </div>
            </div>

            <div className="border rounded-lg p-6 bg-gray-50">
              <h3 className="text-xl font-semibold mb-4">Booking Information</h3>
              <div className="mb-4">
                <div className="text-gray-500 mb-1">Starting from</div>
                <div className="text-2xl font-bold">PKR {hotel.pricePerNight.toLocaleString()} <span className="text-gray-500 text-sm font-normal">/ night</span></div>
              </div>
              
              <Separator className="my-4" />
              
              <div className="mb-4 text-gray-700">
                <div><strong>Check-in:</strong> After 3:00 PM</div>
                <div><strong>Check-out:</strong> Before 11:00 AM</div>
              </div>
              
              <Button 
                onClick={() => setActiveTab('rooms')} 
                className="w-full"
              >
                View Rooms & Availability
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Rooms Tab */}
        <TabsContent value="rooms" className="mt-6">
          <h2 className="text-2xl font-semibold mb-6">Rooms</h2>
          
          {hotel.rooms && hotel.rooms.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {hotel.rooms.map((room) => {
                // Check if room is available based on real-time data
                const isRoomAvailable = room.available !== false; // treat undefined as true for backward compatibility
                
                return (
                <Card 
                  key={room.id} 
                  className={`overflow-hidden ${!isRoomAvailable ? 'opacity-75 bg-gray-100' : ''}`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1 relative">
                      {/* Availability badge */}
                      <div className="absolute top-2 right-2 z-10">
                        {isRoomAvailable ? (
                          <div className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Available for selected dates
                          </div>
                        ) : (
                          <div className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded flex items-center">
                            <XCircle className="w-3 h-3 mr-1" />
                            Booked for selected dates
                          </div>
                        )}
                      </div>
                    
                      {/* Room image */}
                      {room.images && room.images.length > 0 ? (
                        <Carousel className="w-full">
                          <CarouselContent>
                            {room.images.map((image) => (
                              <CarouselItem key={image.id}>
                                <div className="w-full h-full object-cover aspect-[4/3]">
                                  <img 
                                    src={image.url} 
                                    alt={room.name || 'Room image'} 
                                    className={`w-full h-full object-cover ${!isRoomAvailable ? 'filter grayscale' : ''}`}
                                  />
                                </div>
                              </CarouselItem>
                            ))}
                          </CarouselContent>
                          {room.images.length > 1 && (
                            <>
                              <CarouselPrevious className="left-1 lg:left-2" />
                              <CarouselNext className="right-1 lg:right-2" />
                            </>
                          )}
                        </Carousel>
                      ) : (
                        <div className="bg-gray-200 w-full h-full flex items-center justify-center aspect-[4/3]">
                          <p className="text-gray-500">No image</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="md:col-span-2 p-6 pt-2 md:pt-6">
                      <div className="flex flex-col md:flex-row justify-between">
                        <div>
                          <h3 className="text-xl font-semibold mb-2">{room.name || room.type}</h3>
                          {room.roomNumber && (
                            <div className="text-sm text-blue-600 font-medium mb-2">
                              Room #{room.roomNumber}
                            </div>
                          )}
                          <div className="flex items-center text-gray-600 mb-3">
                            <Users className="h-4 w-4 mr-2" />
                            <span>Accommodates {room.capacity} guests</span>
                          </div>
                        </div>
                        
                        <div className="mt-4 md:mt-0 text-right">
                          <div className="text-2xl font-bold">PKR {(room.pricePerNight || room.price).toLocaleString()}</div>
                          <div className="text-gray-500 text-sm">per night</div>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 mb-4">{room.description}</p>
                      
                      {isRoomAvailable ? (
                        <Button 
                          onClick={() => handleRoomSelect(room)}
                          className="w-full md:w-auto flex items-center"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Book & Pay Now
                        </Button>
                      ) : (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button 
                                disabled
                                variant="outline"
                                className="w-full md:w-auto cursor-not-allowed flex items-center"
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                Booked for Selected Dates
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>This room is already booked for the selected dates.<br/>Try different dates or another room.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </div>
                </Card>
              )})}
            </div>
          ) : (
            <div className="text-center p-8 bg-gray-50 rounded-lg">
              <p className="text-gray-500">No rooms available at this time.</p>
            </div>
          )}
        </TabsContent>

        {/* Reviews Tab */}
        <TabsContent value="reviews" className="mt-6">
          <div className="flex flex-col md:flex-row justify-between items-start mb-6">
            <h2 className="text-2xl font-semibold">Guest Reviews</h2>
            <div className="flex items-center mt-2 md:mt-0">
              <Star className="h-5 w-5 text-yellow-500 mr-1" fill="currentColor" />
              <span className="font-bold text-lg mr-2">
                {hotel.averageRating ? hotel.averageRating.toFixed(1) : 'New'}
              </span>
              <span className="text-gray-500">
                ({hotel.reviewCount || 0} reviews)
              </span>
            </div>
          </div>
          
          {/* User review button */}
          <div className="mb-8">
            {user ? (
              <Button 
                className="mb-6"
                onClick={() => setReviewDialogOpen(true)}
              >
                Write a Review
              </Button>
            ) : (
              <Button 
                className="mb-6"
                variant="outline"
                onClick={() => navigate('/vendor-auth')}
              >
                Login to Write a Review
              </Button>
            )}
          </div>
          
          {/* Reviews list */}
          <div className="space-y-6">
            {reviews && reviews.length > 0 ? (
              reviews.map((review) => (
                <Card key={review.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {review.user?.name?.[0] || review.user?.username?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold">{review.user?.name || review.user?.username || 'Anonymous'}</div>
                          <div className="text-sm text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} 
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{review.comment}</p>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center p-8 bg-gray-50 rounded-lg">
                <p className="text-gray-500">Be the first to leave a review!</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Booking Dialog */}
      <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
        <DialogContent className="sm:max-w-[95%] md:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Book Your Stay</DialogTitle>
            <DialogDescription>
              {selectedRoom && `${selectedRoom.name || selectedRoom.type} - PKR ${(selectedRoom.pricePerNight || selectedRoom.price).toLocaleString()} per night`}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Check-in Date</FormLabel>
                      <div className="overflow-hidden">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Check-out Date</FormLabel>
                      <div className="overflow-hidden">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date <= form.watch('startDate') || date < new Date()}
                          initialFocus
                        />
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="guestCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Guests</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max={selectedRoom?.capacity || 1}
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>
                      Maximum {selectedRoom?.capacity || 1} guests allowed
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="specialRequests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Special Requests</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any special requirements or requests?"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span>Room price per night:</span>
                  <span>PKR {(selectedRoom?.pricePerNight || selectedRoom?.price || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Number of nights:</span>
                  <span>
                    {differenceInDays(
                      form.watch('endDate') || new Date(),
                      form.watch('startDate') || new Date()
                    ) || 1}
                  </span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-bold">
                  <span>Total:</span>
                  <span>PKR {calculateTotal().toLocaleString()}</span>
                </div>
              </div>

              <div className="mb-4 text-center text-sm text-muted-foreground">
                <p>You will be redirected to the payment page after confirming your booking.</p>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setBookingDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={bookingMutation.isPending || !user}
                >
                  {bookingMutation.isPending ? "Processing..." : "Book & Pay Now"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="sm:max-w-[95%] md:max-w-[550px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
            <DialogDescription>
              Share your experience at {hotel.name}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...reviewForm}>
            <form onSubmit={reviewForm.handleSubmit(onReviewSubmit)} className="space-y-6">
              <FormField
                control={reviewForm.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rating</FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-1">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            type="button"
                            className="focus:outline-none"
                            onClick={() => field.onChange(rating)}
                          >
                            <Star
                              className={`h-8 w-8 cursor-pointer ${
                                rating <= field.value
                                  ? 'text-yellow-500 fill-yellow-500'
                                  : 'text-gray-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={reviewForm.control}
                name="comment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Comment</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Share details about your experience..."
                        className="resize-none"
                        rows={5}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Your review will help other travelers make better choices
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setReviewDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={reviewMutation.isPending || !user}
                >
                  {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Booking and Favorites Buttons */}
      <div className="mt-8 flex space-x-4">
        <Button onClick={handleBookNow} className="w-full md:w-auto">
          Book Now
        </Button>
        <Button onClick={handleSaveToFavorites} className="w-full md:w-auto">
          {isAuthenticated ? 'Save to Favorites' : 'Save'}
        </Button>
      </div>
    </div>
  );
};

export default HotelDetailPage;