import React, { useState } from 'react';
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
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format, addDays } from 'date-fns';
import { Star, MapPin, Utensils, Clock, Users, Calendar as CalendarIcon, Phone, Mail } from 'lucide-react';

// Define restaurant and menu interfaces
interface RestaurantImage {
  id: string;
  url: string;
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

interface Restaurant {
  id: number;
  userId: number;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  cuisine: string[];
  priceRange: string;
  openingHours: Array<{day: string; open: string; close: string}> | string;
  contactPhone?: string;
  contactEmail?: string;
  menuItems: MenuItem[]; // Updated from menu to menuItems to match DB schema
  images: RestaurantImage[];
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

// Define reservation form schema
const reservationSchema = z.object({
  date: z.date({
    required_error: "Reservation date is required",
  }),
  time: z.string({
    required_error: "Reservation time is required",
  }),
  partySize: z.number({
    required_error: "Number of guests is required",
  }).min(1, "At least one guest is required").max(20, "Maximum 20 guests allowed"),
  specialRequests: z.string().optional(),
  selectedMenuItems: z.array(z.object({
    itemId: z.string(),
    quantity: z.number().min(0)
  })).optional()
});

type ReservationFormValues = z.infer<typeof reservationSchema>;

// Add a function to format the opening hours display better
const formatOpeningHours = (openingHours: Array<{day: string; open: string; close: string}> | string) => {
  if (typeof openingHours === 'string') {
    return openingHours;
  }
  
  if (Array.isArray(openingHours) && openingHours.length > 0) {
    // Order days of the week
    const dayOrder = {
      'Monday': 1,
      'Tuesday': 2,
      'Wednesday': 3,
      'Thursday': 4,
      'Friday': 5,
      'Saturday': 6,
      'Sunday': 7
    };
    
    // Sort the hours by day of the week
    const sortedHours = [...openingHours].sort((a, b) => {
      return dayOrder[a.day as keyof typeof dayOrder] - dayOrder[b.day as keyof typeof dayOrder];
    });
    
    return (
      <div className="grid grid-cols-1 gap-1">
        {sortedHours.map((hour, index) => (
          <div key={index} className="flex justify-between">
            <span className="font-medium w-24">{hour.day}</span>
            <span>{hour.open} - {hour.close}</span>
          </div>
        ))}
      </div>
    );
  }
  
  return 'Hours not available';
};

const RestaurantDetailPage: React.FC = () => {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const params = useParams<{ id: string }>();
  const restaurantId = parseInt(params.id);

  const [activeTab, setActiveTab] = useState('overview');
  const [reservationDialogOpen, setReservationDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);

  // Form setup for reservation
  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      date: addDays(new Date(), 1),
      time: "19:00",
      partySize: 2,
      specialRequests: "",
      selectedMenuItems: [],
    },
  });

  // Setup review form
  const reviewForm = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: '',
    },
  });

  // Fetch restaurant details
  const { data: restaurant, isLoading, error } = useQuery<Restaurant>({
    queryKey: ['/api/public/restaurants', restaurantId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/public/restaurants/${restaurantId}`);
      return response.json();
    },
    enabled: !isNaN(restaurantId),
  });
  
  // Fetch reviews
  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ['/api/reviews', 'restaurant', restaurantId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/reviews/restaurant/${restaurantId}`);
      return response.json();
    },
    enabled: !isNaN(restaurantId),
  });
  
  // Helper function to organize menu items by category
  const menuByCategory = () => {
    if (!restaurant?.menuItems) return {};
    
    return restaurant.menuItems.reduce((acc: Record<string, MenuItem[]>, item) => {
      const category = item.category || 'Other';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(item);
      return acc;
    }, {});
  };

  // Create review mutation
  const reviewMutation = useMutation({
    mutationFn: (values: ReviewFormValues) => {
      if (!restaurant) throw new Error("Restaurant data not available");
      
      return apiRequest('POST', '/api/reviews', {
        serviceType: 'restaurant',
        serviceId: restaurant.id,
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
      queryClient.invalidateQueries({ queryKey: ['/api/reviews', 'restaurant', restaurantId] });
      queryClient.invalidateQueries({ queryKey: ['/api/public/restaurants', restaurantId] });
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

  // Calculate total bill based on selected menu items
  const calculateTotalBill = () => {
    const selectedItems = form.getValues('selectedMenuItems') || [];
    if (!restaurant?.menuItems || selectedItems.length === 0) return 0;
    
    let total = 0;
    selectedItems.forEach(selected => {
      if (selected.quantity > 0) {
        const menuItem = restaurant.menuItems.find(item => item.name === selected.itemId);
        if (menuItem) {
          total += menuItem.price * selected.quantity;
        }
      }
    });
    
    return total;
  };
  
  // Create reservation mutation
  const reservationMutation = useMutation({
    mutationFn: (values: ReservationFormValues) => {
      if (!restaurant) throw new Error("Restaurant data not available");

      // Include selected menu items and total bill in booking data
      const selectedItems = values.selectedMenuItems?.filter(item => item.quantity > 0) || [];
      const totalBill = calculateTotalBill();
      
      // Ensure minimum Stripe PKR amount (500 PKR) is met
      const amount = Math.max(500, totalBill);
      
      return apiRequest('POST', '/api/bookings', {
        serviceType: 'restaurant',
        serviceId: restaurant.id,
        startDate: new Date(`${format(values.date, 'yyyy-MM-dd')}T${values.time}`).toISOString(),
        endDate: new Date(`${format(values.date, 'yyyy-MM-dd')}T${values.time}`).toISOString(),
        guestCount: values.partySize,
        specialRequests: values.specialRequests,
        // Use the new menu field to store selected items and quantities
        menu: {
          items: selectedItems,
          estimatedTotal: totalBill
        },
        amount: amount, // Use amount with minimum applied
        vendorId: restaurant.userId // Include vendor ID for payment processing
      });
    },
    onSuccess: async (response) => {
      try {
        // Parse the response to get the booking ID
        const data = await response.json();
        // Handle different response formats
        if (data && data.booking && data.booking.id) {
          // Redirect to checkout page with the booking ID
          navigate(`/checkout?bookingId=${data.booking.id}`);
        } else if (data && data.id) {
          // Redirect to checkout page with the booking ID
          navigate(`/checkout?bookingId=${data.id}`);
        } else {
          // Show success message if no booking ID is returned
          toast({
            title: "Reservation successful",
            description: "Your table has been reserved successfully.",
          });
          setReservationDialogOpen(false);
          queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
        }
      } catch (error) {
        console.error("Error parsing booking response:", error);
        toast({
          title: "Reservation successful",
          description: "Your table has been reserved successfully.",
        });
        setReservationDialogOpen(false);
        queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Reservation failed",
        description: "There was a problem with your reservation. Please try again.",
      });
      console.error('Reservation error:', error);
    }
  });

  // Handle form submission
  const onSubmit = (values: ReservationFormValues) => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "Please login to make a reservation",
      });
      navigate('/vendor-auth');
      return;
    }

    reservationMutation.mutate(values);
  };

  // This is a duplicate menuByCategory function, removing it as we already have one above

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

  if (error || !restaurant) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="text-center p-8 bg-red-50 rounded-lg">
          <h3 className="text-xl font-medium text-red-800 mb-2">Error Loading Restaurant</h3>
          <p className="text-red-600">Unable to load restaurant details. Please try again later.</p>
          <Button onClick={() => navigate('/restaurants')} className="mt-4">
            Return to Restaurants
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Restaurant Name and Rating */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{restaurant.name}</h1>
          <div className="flex items-center text-gray-600 mb-2">
            <MapPin className="h-5 w-5 mr-1" />
            <span>{restaurant.address}, {restaurant.city}, {restaurant.country}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            {Array.isArray(restaurant.cuisine) ? (
              restaurant.cuisine.map((type, index) => (
                <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                  {type}
                </span>
              ))
            ) : restaurant.cuisine ? (
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                {restaurant.cuisine}
              </span>
            ) : null}
            <span className="text-gray-600 text-sm">• {restaurant.priceRange}</span>
          </div>
        </div>
        <div className="flex items-center bg-blue-50 px-3 py-2 rounded-lg mt-2 md:mt-0">
          <Star className="h-5 w-5 text-yellow-500 mr-1" fill="currentColor" />
          <span className="font-bold text-lg">
            {restaurant.averageRating ? restaurant.averageRating.toFixed(1) : 'New'}
          </span>
          <span className="text-sm text-gray-500 ml-1">
            ({restaurant.reviewCount || 0} reviews)
          </span>
        </div>
      </div>

      {/* Image Carousel */}
      <div className="mb-8">
        <Carousel className="w-full">
          <CarouselContent>
            {restaurant.images && restaurant.images.length > 0 ? (
              restaurant.images.map((image) => (
                <CarouselItem key={image.id}>
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-lg">
                    <img
                      src={image.url}
                      alt={restaurant.name}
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

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="menu">Menu</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-1">
            <div>
              <h2 className="text-2xl font-semibold mb-4">About this restaurant</h2>
              <p className="text-gray-700 mb-6 whitespace-pre-line">{restaurant.description}</p>
              
              <h3 className="text-xl font-semibold mb-3">Hours & Location</h3>
              <div className="flex items-start mb-4">
                <Clock className="h-5 w-5 mr-2 mt-0.5 text-blue-500" />
                <div>
                  <div className="font-medium">Opening Hours</div>
                  <div className="text-gray-700 mt-1">
                    {typeof restaurant.openingHours === 'string' 
                      ? restaurant.openingHours 
                      : formatOpeningHours(restaurant.openingHours)}
                  </div>
                </div>
              </div>
              
              <div className="flex items-start mb-6">
                <MapPin className="h-5 w-5 mr-2 mt-0.5 text-blue-500" />
                <div>
                  <div className="font-medium">Location</div>
                  <div className="text-gray-700">{restaurant.address}</div>
                  <div className="text-gray-700">{restaurant.city}, {restaurant.country}</div>
                </div>
              </div>
              
              <h3 className="text-xl font-semibold mb-3">Contact Information</h3>
              <div className="flex items-center mb-2">
                <Phone className="h-5 w-5 mr-2 text-blue-500" />
                <div className="text-gray-700">{restaurant.contactPhone || 'Not provided'}</div>
              </div>
              <div className="flex items-center">
                <Mail className="h-5 w-5 mr-2 text-blue-500" />
                <div className="text-gray-700">{restaurant.contactEmail || 'Not provided'}</div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Menu Tab */}
        <TabsContent value="menu" className="mt-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Menu</h2>
            <Button 
              onClick={() => setReservationDialogOpen(true)} 
              className="mt-2 md:mt-0"
            >
              Reserve a Table
            </Button>
          </div>
          
          {restaurant.menuItems && restaurant.menuItems.length > 0 ? (
            <div className="space-y-8">
              {Object.entries(menuByCategory()).map(([category, items]) => (
                <div key={category}>
                  <h3 className="text-xl font-semibold mb-3 border-b pb-2">{category}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {items.map((item) => (
                      <Card key={item.name} className="overflow-hidden">
                        <div className="grid grid-cols-3 p-0">
                          {item.images && item.images.length > 0 && (
                            <div className="col-span-1">
                              <Carousel className="w-full">
                                <CarouselContent>
                                  {item.images.map((image) => (
                                    <CarouselItem key={image.id}>
                                      <div className="w-full h-full aspect-square">
                                        <img 
                                          src={image.url} 
                                          alt={item.name} 
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                    </CarouselItem>
                                  ))}
                                </CarouselContent>
                                {item.images.length > 1 && (
                                  <>
                                    <CarouselPrevious className="left-0 w-6 h-6" />
                                    <CarouselNext className="right-0 w-6 h-6" />
                                  </>
                                )}
                              </Carousel>
                            </div>
                          )}
                          <div className={`p-4 ${item.images && item.images.length > 0 ? 'col-span-2' : 'col-span-3'}`}>
                            <div className="flex justify-between mb-1">
                              <h4 className="font-semibold">{item.name}</h4>
                              <span className="font-semibold">PKR {item.price.toFixed(2)}</span>
                            </div>
                            <p className="text-gray-600 text-sm">{item.description}</p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-8 bg-gray-50 rounded-lg">
              <p className="text-gray-500">Menu not available at this time.</p>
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
                {restaurant.averageRating ? restaurant.averageRating.toFixed(1) : 'New'}
              </span>
              <span className="text-gray-500">
                ({restaurant.reviewCount || 0} reviews)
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
                            {review.user?.name?.charAt(0) || review.user?.username?.charAt(0) || 'G'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold">{review.user?.name || review.user?.username || 'Guest'}</div>
                          <div className="text-sm text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                          />
                        ))}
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
                <p className="text-gray-500">No reviews yet. Be the first to leave a review!</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Reservation Dialog */}
      <Dialog open={reservationDialogOpen} onOpenChange={setReservationDialogOpen}>
        <DialogContent className="sm:max-w-[95%] md:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Reserve a Table</DialogTitle>
            <DialogDescription>
              Complete the form below to make a reservation at {restaurant.name}.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <div className="overflow-hidden">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date()}
                          className="border rounded-md"
                        />
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time</FormLabel>
                        <FormControl>
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="11:00">11:00 AM</option>
                            <option value="12:00">12:00 PM</option>
                            <option value="13:00">1:00 PM</option>
                            <option value="14:00">2:00 PM</option>
                            <option value="17:00">5:00 PM</option>
                            <option value="18:00">6:00 PM</option>
                            <option value="19:00">7:00 PM</option>
                            <option value="20:00">8:00 PM</option>
                            <option value="21:00">9:00 PM</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="partySize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Party Size</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            max={20}
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value))}
                          />
                        </FormControl>
                        <FormDescription>
                          Number of guests in your party
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              
              {restaurant.menuItems && restaurant.menuItems.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-lg font-medium">Pre-order Menu Items (Optional)</h3>
                  <div className="border rounded-md p-4 space-y-4 max-h-60 overflow-y-auto">
                    {Object.entries(menuByCategory()).map(([category, items]) => (
                      <div key={category}>
                        <h4 className="font-medium text-sm mb-2">{category}</h4>
                        <div className="space-y-2">
                          {items.map((item) => (
                            <div key={item.name} className="flex justify-between items-center">
                              <div>
                                <div className="font-medium">{item.name}</div>
                                <div className="text-sm text-gray-500">PKR {item.price.toFixed(2)}</div>
                              </div>
                              <Input
                                type="number"
                                min={0}
                                max={10}
                                defaultValue={0}
                                className="w-16"
                                onChange={(e) => {
                                  const selectedItems = form.getValues('selectedMenuItems') || [];
                                  const existingItemIndex = selectedItems.findIndex(
                                    (selectedItem) => selectedItem.itemId === item.name
                                  );
                                  
                                  if (existingItemIndex >= 0) {
                                    selectedItems[existingItemIndex].quantity = parseInt(e.target.value);
                                  } else {
                                    selectedItems.push({
                                      itemId: item.name,
                                      quantity: parseInt(e.target.value)
                                    });
                                  }
                                  
                                  form.setValue('selectedMenuItems', selectedItems);
                                  // Force re-render to update bill total
                                  form.trigger();
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between font-bold">
                      <span>Estimated Bill Total:</span>
                      <span>PKR {calculateTotalBill().toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">This is an estimated amount based on your pre-order selections.</p>
                  </div>
                </div>
              )}
              
              <FormField
                control={form.control}
                name="specialRequests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Special Requests</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any special requests or dietary requirements..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" disabled={reservationMutation.isPending}>
                  {reservationMutation.isPending ? "Making reservation..." : "Make Reservation"}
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
              Share your experience at {restaurant.name} with other users.
            </DialogDescription>
          </DialogHeader>
          <Form {...reviewForm}>
            <form onSubmit={reviewForm.handleSubmit(onReviewSubmit)} className="space-y-4">
              <FormField
                control={reviewForm.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rating</FormLabel>
                    <FormControl>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-8 w-8 cursor-pointer ${star <= field.value ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                            onClick={() => field.onChange(star)}
                          />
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
                    <FormLabel>Review</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Share your experience with this restaurant..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" disabled={reviewMutation.isPending}>
                  {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RestaurantDetailPage;