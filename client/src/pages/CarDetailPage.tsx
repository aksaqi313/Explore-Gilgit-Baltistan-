import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format, addDays } from "date-fns";
import {
  Star,
  MapPin,
  Car as CarIcon,
  Users,
  Calendar as CalendarIcon,
  Phone,
  Mail,
  Fuel,
  Cog,
} from "lucide-react";

// Define car and review interfaces
interface CarImage {
  id: string;
  url: string;
}

interface Car {
  id: number;
  userId: number;
  make: string;
  model: string;
  year: number;
  description: string;
  pricePerDay: number;
  transmission: string;
  fuelType: string;
  seats: number;
  location?: string;
  city: string;
  country: string;
  features: string[];
  isAvailable: boolean;
  availability?: any;
  contactPhone?: string;
  contactEmail?: string;
  images: CarImage[];
  averageRating?: number;
  reviewCount?: number;
  createdAt?: string;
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
  rating: z
    .number({
      required_error: "Rating is required",
    })
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  comment: z
    .string({
      required_error: "Comment is required",
    })
    .min(3, "Comment must be at least 3 characters long")
    .max(500, "Comment must be at most 500 characters long"),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

// Define reservation form schema
const reservationSchema = z.object({
  startDate: z.date({
    required_error: "Pickup date is required",
  }),
  endDate: z.date({
    required_error: "Return date is required",
  }),
  specialRequests: z.string().optional(),
});

type ReservationFormValues = z.infer<typeof reservationSchema>;

const CarDetailPage: React.FC = () => {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const params = useParams<{ id: string }>();
  const carId = parseInt(params.id);

  const [activeTab, setActiveTab] = useState("overview");
  const [reservationDialogOpen, setReservationDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);

  // Form setup for reservation
  const calculateBill = () => {
    const startDate = form.getValues("startDate");
    const endDate = form.getValues("endDate");
    if (!startDate || !endDate || !car?.pricePerDay) return 0;

    const days = Math.max(
      1,
      Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    );
    return days * car.pricePerDay;
  };

  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      startDate: addDays(new Date(), 1),
      endDate: addDays(new Date(), 3),
      specialRequests: "",
    },
  });

  // Setup review form
  const reviewForm = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: "",
    },
  });

  // Fetch car details
  const {
    data: car,
    isLoading,
    error,
  } = useQuery<Car>({
    queryKey: ["/api/public/cars", carId],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/public/cars/${carId}`);
      const data = await response.json();
      return data;
    },
    enabled: !isNaN(carId),
  });

  // Fetch reviews
  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ["/api/reviews", "car", carId],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/reviews/car/${carId}`);
      return response.json();
    },
    enabled: !isNaN(carId),
  });

  // Create review mutation
  const reviewMutation = useMutation({
    mutationFn: (values: ReviewFormValues) => {
      if (!car) throw new Error("Car data not available");

      return apiRequest("POST", "/api/reviews", {
        serviceType: "car",
        serviceId: car.id,
        rating: values.rating,
        comment: values.comment,
      });
    },
    onSuccess: () => {
      toast({
        title: "Review submitted",
        description:
          "Your review has been submitted successfully. Thank you for your feedback!",
      });
      setReviewDialogOpen(false);
      reviewForm.reset();
      queryClient.invalidateQueries({
        queryKey: ["/api/reviews", "car", carId],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/public/cars", carId] });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Review submission failed",
        description:
          "There was a problem submitting your review. Please try again.",
      });
      console.error("Review error:", error);
    },
  });

  // Handle review form submission
  const onReviewSubmit = (values: ReviewFormValues) => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "Please login to submit a review",
      });
      navigate("/vendor-auth");
      return;
    }

    reviewMutation.mutate(values);
  };

  // Create reservation mutation
  const reservationMutation = useMutation({
    mutationFn: (values: ReservationFormValues) => {
      if (!car) throw new Error("Car data not available");

      // Calculate the reservation amount and ensure it meets Stripe's minimum
      const amount = Math.max(500, calculateBill()); // Minimum 500 PKR for Stripe

      return apiRequest("POST", "/api/bookings", {
        serviceType: "car",
        serviceId: car.id,
        startDate: values.startDate.toISOString(),
        endDate: values.endDate.toISOString(),
        specialRequests: values.specialRequests,
        amount: amount, // Include the calculated amount with minimum
        vendorId: car.userId, // Include vendor ID for payment processing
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
            description: "Your car has been reserved successfully.",
          });
          setReservationDialogOpen(false);
          queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
        }
      } catch (error) {
        console.error("Error parsing booking response:", error);
        toast({
          title: "Reservation successful",
          description: "Your car has been reserved successfully.",
        });
        setReservationDialogOpen(false);
        queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Reservation failed",
        description:
          "There was a problem with your reservation. Please try again.",
      });
      console.error("Reservation error:", error);
    },
  });

  // Handle form submission
  const onSubmit = (values: ReservationFormValues) => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "Please login to make a reservation",
      });
      navigate("/vendor-auth");
      return;
    }

    reservationMutation.mutate(values);
  };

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

  if (error || !car) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="text-center p-8 bg-red-50 rounded-lg">
          <h3 className="text-xl font-medium text-red-800 mb-2">
            Error Loading Car Details
          </h3>
          <p className="text-red-600">
            Unable to load car details. Please try again later.
          </p>
          <Button onClick={() => navigate("/cars")} className="mt-4">
            Return to Cars
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Car Name and Rating */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {car.year} {car.make} {car.model}
          </h1>
          <div className="flex items-center text-gray-600 mb-2">
            <MapPin className="h-5 w-5 mr-1" />
            <span>
              {car.location ? car.location : `${car.city}, ${car.country}`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
              {car.transmission}
            </span>
            <span className="text-gray-600 text-sm">• PKR {car.pricePerDay}/day</span>
          </div>
        </div>
        <div className="flex items-center bg-blue-50 px-3 py-2 rounded-lg mt-2 md:mt-0">
          <Star className="h-5 w-5 text-yellow-500 mr-1" fill="currentColor" />
          <span className="font-bold text-lg">
            {car.averageRating ? car.averageRating.toFixed(1) : "New"}
          </span>
          <span className="text-sm text-gray-500 ml-1">
            ({car.reviewCount || 0} reviews)
          </span>
        </div>
      </div>

      {/* Image Carousel */}
      <div className="mb-8">
        <Carousel className="w-full">
          <CarouselContent>
            {car.images && car.images.length > 0 ? (
              car.images.map((image) => (
                <CarouselItem key={image.id}>
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-lg">
                    <img
                      src={image.url}
                      alt={`${car.make} ${car.model}`}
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
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <h2 className="text-2xl font-semibold mb-4">About this car</h2>
              <p className="text-gray-700 mb-6 whitespace-pre-line">
                {car.description}
              </p>

              <h3 className="text-xl font-semibold mb-3">Specifications</h3>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-start">
                  <Cog className="h-5 w-5 mr-2 mt-0.5 text-blue-500" />
                  <div>
                    <div className="font-medium">Transmission</div>
                    <div className="text-gray-700">{car.transmission}</div>
                  </div>
                </div>

                <div className="flex items-start">
                  <Fuel className="h-5 w-5 mr-2 mt-0.5 text-blue-500" />
                  <div>
                    <div className="font-medium">Fuel Type</div>
                    <div className="text-gray-700">{car.fuelType}</div>
                  </div>
                </div>

                <div className="flex items-start">
                  <Users className="h-5 w-5 mr-2 mt-0.5 text-blue-500" />
                  <div>
                    <div className="font-medium">Seating Capacity</div>
                    <div className="text-gray-700">{car.seats} people</div>
                  </div>
                </div>

                <div className="flex items-start">
                  <MapPin className="h-5 w-5 mr-2 mt-0.5 text-blue-500" />
                  <div>
                    <div className="font-medium">Location</div>
                    <div className="text-gray-700">
                      {car.city}, {car.country}
                    </div>
                  </div>
                </div>
              </div>

              {car.features && car.features.length > 0 && (
                <>
                  <h3 className="text-xl font-semibold mb-3">Features</h3>
                  <div className="grid grid-cols-2 gap-2 mb-6">
                    {car.features.map((feature, index) => (
                      <div key={index} className="flex items-center">
                        <div className="h-2 w-2 rounded-full bg-blue-500 mr-2"></div>
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <h3 className="text-xl font-semibold mb-3">
                Contact Information
              </h3>
              <div className="flex items-center mb-2">
                <Phone className="h-5 w-5 mr-2 text-blue-500" />
                <div className="text-gray-700">
                  {car.contactPhone || "Not provided"}
                </div>
              </div>
              <div className="flex items-center">
                <Mail className="h-5 w-5 mr-2 text-blue-500" />
                <div className="text-gray-700">
                  {car.contactEmail || "Not provided"}
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-6 bg-gray-50">
              <h3 className="text-xl font-semibold mb-4">Reserve this Car</h3>

              <div className="overflow-x-auto pb-2 -mx-2 px-2 md:overflow-visible">
                <div className="flex space-x-4 mb-4 min-w-[400px] md:min-w-0 md:grid md:grid-cols-3 md:gap-4">
                  <div className="flex-1 border rounded-lg p-3 bg-white">
                    <div className="flex items-center mb-1">
                      <CarIcon className="h-4 w-4 mr-2 text-blue-500" />
                      <span className="text-sm text-gray-800">
                        {car.transmission}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">Transmission</div>
                  </div>

                  <div className="flex-1 border rounded-lg p-3 bg-white">
                    <div className="flex items-center mb-1">
                      <Fuel className="h-4 w-4 mr-2 text-blue-500" />
                      <span className="text-sm text-gray-800">
                        {car.fuelType}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">Fuel Type</div>
                  </div>

                  <div className="flex-1 border rounded-lg p-3 bg-white">
                    <div className="flex items-center mb-1">
                      <Users className="h-4 w-4 mr-2 text-blue-500" />
                      <span className="text-sm text-gray-800">
                        {car.seats} seats
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">Capacity</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center mb-2">
                <CalendarIcon className="h-4 w-4 mr-2 text-blue-500" />
                <span className="text-gray-800">
                  {car.isAvailable ? "Available now" : "Currently unavailable"}
                </span>
              </div>

              <Separator className="my-4" />

              <div className="text-xl font-bold mb-2">
                <h3 className="text-xl font-semibold">PKR {car.pricePerDay}</h3>
              </div>

              <div className="mb-4 text-gray-700">
                <p>
                  Reserve this {car.year} {car.make} {car.model} now.
                </p>
              </div>

              <Button
                onClick={() => setReservationDialogOpen(true)}
                className="w-full"
                disabled={!car.isAvailable}
              >
                {car.isAvailable ? "Book Now" : "Currently Unavailable"}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Reviews Tab */}
        <TabsContent value="reviews" className="mt-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Reviews & Ratings</h2>
            <Button onClick={() => setReviewDialogOpen(true)}>
              Write a Review
            </Button>
          </div>

          <div className="space-y-6">
            {reviews && reviews.length > 0 ? (
              reviews.map((review) => (
                <Card key={review.id} className="mb-4">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {review.user?.name?.charAt(0) ||
                              review.user?.username?.charAt(0) ||
                              "G"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold">
                            {review.user?.name ||
                              review.user?.username ||
                              "Guest"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < review.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`}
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
                <p className="text-gray-500">
                  No reviews yet. Be the first to leave a review!
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Booking Dialog */}
      <Dialog
        open={reservationDialogOpen}
        onOpenChange={setReservationDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Reserve the Car</DialogTitle>
            <DialogDescription>
              Complete the form below to reserve the {car.year} {car.make}{" "}
              {car.model}.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Pickup Date</FormLabel>
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                        // Recalculate bill when dates change
                        calculateBill();
                      }}
                      disabled={(date) => date < new Date()}
                      className="border rounded-md p-2"
                    />
                    <FormDescription>
                      Select the date you want to pick up the car
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Return Date</FormLabel>
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < form.getValues("startDate")}
                      className="border rounded-md p-2"
                    />
                    <FormDescription>
                      Select the date you plan to return the car
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="p-4 border rounded-md bg-muted/50">
                <h3 className="font-medium mb-2">Reservation Summary</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Daily Rate:</span>
                    <span>PKR {car.pricePerDay}/day</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>
                      {Math.max(
                        1,
                        Math.ceil(
                          (form.getValues("endDate").getTime() - 
                           form.getValues("startDate").getTime()) /
                            (1000 * 60 * 60 * 24)
                        )
                      )}{" "}
                      days
                    </span>
                  </div>
                  <div className="border-t pt-1 mt-1 font-medium flex justify-between">
                    <span>Total:</span>
                    <span>PKR {calculateBill()}</span>
                  </div>
                </div>
              </div>

              <FormField
                control={form.control}
                name="specialRequests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Special Requests</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any special requests or requirements..."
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
                  {reservationMutation.isPending
                    ? "Making reservation..."
                    : "Reserve Car"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
            <DialogDescription>
              Share your experience with this {car.make} {car.model} with other
              users.
            </DialogDescription>
          </DialogHeader>
          <Form {...reviewForm}>
            <form
              onSubmit={reviewForm.handleSubmit(onReviewSubmit)}
              className="space-y-4"
            >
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
                            className={`h-8 w-8 cursor-pointer ${star <= field.value ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`}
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
                        placeholder="Share your experience with this car..."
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

export default CarDetailPage;
