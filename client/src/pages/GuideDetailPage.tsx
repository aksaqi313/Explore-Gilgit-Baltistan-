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
import { Badge } from "@/components/ui/badge";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format, addDays } from "date-fns";
import {
  Star,
  MapPin,
  UserRound,
  Clock,
  Calendar as CalendarIcon,
  Phone,
  Mail,
  Languages,
  Award,
} from "lucide-react";

// Define guide and review interfaces
interface GuideImage {
  id: string;
  url: string;
}

interface Guide {
  id: number;
  userId: number;
  name: string;
  description: string;
  languages: string[];
  specialties: string[];
  experience: number;
  pricePerDay: number;
  city: string;
  country: string;
  availability?: string;
  isAvailable: boolean;
  contactPhone?: string;
  contactEmail?: string;
  images: GuideImage[];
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

// Define booking form schema
const bookingSchema = z.object({
  startDate: z.date({
    required_error: "Start date is required",
  }),
  endDate: z.date({
    required_error: "End date is required",
  }),
  guestCount: z
    .number({
      required_error: "Number of people is required",
    })
    .min(1, "At least one person is required")
    .max(20, "Maximum 20 people allowed"),
  specialRequests: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

const GuideDetailPage: React.FC = () => {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const params = useParams<{ id: string }>();
  const guideId = parseInt(params.id);

  const [activeTab, setActiveTab] = useState("overview");
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);

  // Form setup for booking
  const calculateBill = () => {
    const startDate = form.getValues("startDate");
    const endDate = form.getValues("endDate");
    const guestCount = form.getValues("guestCount") || 1;
    
    if (!startDate || !endDate || !guide?.pricePerDay) {
      return 0;
    }

    try {
      const days = Math.max(
        1,
        Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
      );
      return days * guide.pricePerDay * guestCount;
    } catch (error) {
      return 0;
    }
  };

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      startDate: addDays(new Date(), 1),
      endDate: addDays(new Date(), 2),
      guestCount: 2,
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

  // Fetch guide details
  const {
    data: guide,
    isLoading,
    error,
  } = useQuery<Guide>({
    queryKey: ["/api/public/guides", guideId],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/public/guides/${guideId}`);
      return response.json();
    },
    enabled: !isNaN(guideId),
  });

  // Fetch reviews
  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ["/api/reviews", "guide", guideId],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/reviews/guide/${guideId}`);
      return response.json();
    },
    enabled: !isNaN(guideId),
  });

  // Create review mutation
  const reviewMutation = useMutation({
    mutationFn: (values: ReviewFormValues) => {
      if (!guide) throw new Error("Guide data not available");

      return apiRequest("POST", "/api/reviews", {
        serviceType: "guide",
        serviceId: guide.id,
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
        queryKey: ["/api/reviews", "guide", guideId],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/public/guides", guideId],
      });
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

  // Calculate booking price
  const calculateBookingPrice = () => {
    if (!guide || !form.getValues("startDate") || !form.getValues("endDate")) {
      return 0;
    }
    
    const days = Math.max(
      1,
      Math.ceil(
        (form.getValues("endDate").getTime() - form.getValues("startDate").getTime()) /
        (1000 * 60 * 60 * 24)
      )
    );
    
    return days * guide.pricePerDay;
  };

  // Create booking mutation
  const bookingMutation = useMutation({
    mutationFn: (values: BookingFormValues) => {
      if (!guide) throw new Error("Guide data not available");

      // Calculate booking price with minimum for Stripe
      const amount = Math.max(500, calculateBookingPrice()); // Minimum 500 PKR for Stripe

      return apiRequest("POST", "/api/bookings", {
        serviceType: "guide",
        serviceId: guide.id,
        startDate: values.startDate.toISOString(),
        endDate: values.endDate.toISOString(),
        guestCount: values.guestCount,
        specialRequests: values.specialRequests,
        amount: amount, // Use amount with minimum applied
        vendorId: guide.userId // Include vendor ID for payment processing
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
            title: "Booking successful",
            description: "Your tour guide has been booked successfully.",
          });
          setBookingDialogOpen(false);
          queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
        }
      } catch (error) {
        console.error("Error parsing booking response:", error);
        toast({
          title: "Booking successful",
          description: "Your tour guide has been booked successfully.",
        });
        setBookingDialogOpen(false);
        queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Booking failed",
        description: "There was a problem with your booking. Please try again.",
      });
      console.error("Booking error:", error);
    },
  });

  // Handle form submission
  const onSubmit = (values: BookingFormValues) => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "Please login to make a booking",
      });
      navigate("/vendor-auth");
      return;
    }

    bookingMutation.mutate(values);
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

  if (error || !guide) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="text-center p-8 bg-red-50 rounded-lg">
          <h3 className="text-xl font-medium text-red-800 mb-2">
            Error Loading Guide
          </h3>
          <p className="text-red-600">
            Unable to load guide details. Please try again later.
          </p>
          <Button onClick={() => navigate("/guides")} className="mt-4">
            Return to Guides
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Guide Name and Rating */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{guide.name}</h1>
          <div className="flex items-center text-gray-600 mb-2">
            <MapPin className="h-5 w-5 mr-1" />
            <span>
              {guide.city}, {guide.country}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="bg-green-50 text-green-700 border-green-200"
            >
              {guide.experience} years experience
            </Badge>
            {guide.languages &&
              guide.languages.map((language, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="bg-blue-50 text-blue-700 border-blue-200"
                >
                  {language}
                </Badge>
              ))}
          </div>
        </div>
        <div className="flex items-center bg-blue-50 px-3 py-2 rounded-lg mt-2 md:mt-0">
          <Star className="h-5 w-5 text-yellow-500 mr-1" fill="currentColor" />
          <span className="font-bold text-lg">
            {guide.averageRating ? guide.averageRating.toFixed(1) : "New"}
          </span>
          <span className="text-sm text-gray-500 ml-1">
            ({guide.reviewCount || 0} reviews)
          </span>
        </div>
      </div>

      {/* Image Carousel */}
      <div className="mb-8">
        <Carousel className="w-full">
          <CarouselContent>
            {guide.images && guide.images.length > 0 ? (
              guide.images.map((image) => (
                <CarouselItem key={image.id}>
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-lg">
                    <img
                      src={image.url}
                      alt={guide.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </CarouselItem>
              ))
            ) : (
              <CarouselItem>
                <div className="aspect-[16/9] w-full bg-gray-200 flex items-center justify-center rounded-lg">
                  <UserRound className="h-20 w-20 text-gray-400" />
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
              <h2 className="text-2xl font-semibold mb-4">About this Guide</h2>
              <p className="text-gray-700 mb-6 whitespace-pre-line">
                {guide.description}
              </p>

              <h3 className="text-xl font-semibold mb-3">Specialties</h3>
              <div className="overflow-x-auto pb-2 -mx-2 px-2">
                <div className="flex space-x-2 mb-6 whitespace-nowrap">
                  {guide.specialties &&
                    guide.specialties.map((specialty, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-sm py-1 px-3"
                      >
                        {specialty}
                      </Badge>
                    ))}
                </div>
              </div>

              <h3 className="text-xl font-semibold mb-3">Languages</h3>
              <div className="overflow-x-auto pb-2 -mx-2 px-2 mb-6">
                <div className="flex space-x-2 whitespace-nowrap">
                  {guide.languages && guide.languages.length > 0 ? (
                    guide.languages.map((language, index) => (
                      <Badge
                        key={index}
                        className="text-sm py-1 px-3 bg-blue-100 text-blue-800 hover:bg-blue-200"
                      >
                        {language}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-gray-700">Not specified</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-start">
                  <Award className="h-5 w-5 mr-2 mt-0.5 text-blue-500" />
                  <div>
                    <div className="font-medium">Experience</div>
                    <div className="text-gray-700">
                      {guide.experience} years
                    </div>
                  </div>
                </div>

                <div className="flex items-start">
                  <Clock className="h-5 w-5 mr-2 mt-0.5 text-blue-500" />
                  <div>
                    <div className="font-medium">Availability</div>
                    <div className="text-gray-700">
                      {guide.availability || "Contact for availability"}
                    </div>
                  </div>
                </div>

                <div className="flex items-start">
                  <MapPin className="h-5 w-5 mr-2 mt-0.5 text-blue-500" />
                  <div>
                    <div className="font-medium">Based in</div>
                    <div className="text-gray-700">
                      {guide.city}, {guide.country}
                    </div>
                  </div>
                </div>
              </div>

              <h3 className="text-xl font-semibold mb-3">
                Contact Information
              </h3>
              <div className="flex items-center mb-2">
                <Phone className="h-5 w-5 mr-2 text-blue-500" />
                <div className="text-gray-700">
                  {guide.contactPhone || "Not provided"}
                </div>
              </div>
              <div className="flex items-center">
                <Mail className="h-5 w-5 mr-2 text-blue-500" />
                <div className="text-gray-700">
                  {guide.contactEmail || "Not provided"}
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-6 bg-gray-50">
              <h3 className="text-xl font-semibold mb-4">Book this Guide</h3>

              <div className="overflow-x-auto pb-2 -mx-2 px-2 md:overflow-visible">
                <div className="flex space-x-4 mb-4 min-w-[400px] md:min-w-0 md:grid md:grid-cols-3 md:gap-4">
                  <div className="flex-1 border rounded-lg p-3 bg-white">
                    <div className="flex items-center mb-1">
                      <UserRound className="h-4 w-4 mr-2 text-blue-500" />
                      <span className="text-sm text-gray-800">
                        {guide.experience} years
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">Experience</div>
                  </div>

                  <div className="flex-1 border rounded-lg p-3 bg-white">
                    <div className="flex items-center mb-1">
                      <Languages className="h-4 w-4 mr-2 text-blue-500" />
                      <span className="text-sm text-gray-800">
                        {guide.languages?.length || 0} languages
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">Languages</div>
                  </div>

                  <div className="flex-1 border rounded-lg p-3 bg-white">
                    <div className="flex items-center mb-1">
                      <MapPin className="h-4 w-4 mr-2 text-blue-500" />
                      <span className="text-sm text-gray-800">
                        {guide.city}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">Location</div>
                  </div>
                </div>
              </div>

              {guide.availability && (
                <div className="mb-2 flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-blue-500" />
                  <span className="text-gray-800">{guide.availability}</span>
                </div>
              )}

              <Separator className="my-4" />

              <div className="text-xl font-bold mb-2">
                PKR {guide.pricePerDay}
                <span className="text-sm font-normal text-gray-500">
                  {" "}
                  / day
                </span>
              </div>

              <div className="mb-4 text-gray-700">
                <p>
                  Book {guide.name} as your guide for an unforgettable
                  experience.
                </p>
              </div>

              <Button
                onClick={() => setBookingDialogOpen(true)}
                className="w-full"
                disabled={guide.isAvailable === false}
              >
                {guide.isAvailable === false
                  ? "Currently Unavailable"
                  : "Book Now"}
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
      <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
        <DialogContent className="sm:max-w-[425px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Book a Tour Guide</DialogTitle>
            <DialogDescription>
              Complete the form below to book {guide.name} as your guide.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Start Date</FormLabel>
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date()}
                      className="border rounded-md p-2"
                    />
                    <FormDescription>
                      Select the first day of your tour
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
                    <FormLabel>End Date</FormLabel>
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < form.getValues("startDate")}
                      className="border rounded-md p-2"
                    />
                    <FormDescription>
                      Select the last day of your tour
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="guestCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of People</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={20}
                        {...field}
                        onChange={(e) => {
                          field.onChange(parseInt(e.target.value));
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      Number of people in your group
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
                    <span>PKR {guide.pricePerDay}/day</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>
                      {(() => {
                        const startDate = form.getValues("startDate");
                        const endDate = form.getValues("endDate");
                        if (!startDate || !endDate) return 1;
                        return Math.max(
                          1,
                          Math.ceil(
                            (endDate.getTime() - startDate.getTime()) /
                              (1000 * 60 * 60 * 24)
                          )
                        );
                      })()}{" "}
                      days
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Guests:</span>
                    <span>{form.getValues("guestCount") || 1} people</span>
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
                        placeholder="Any special interests or requirements..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" disabled={bookingMutation.isPending}>
                  {bookingMutation.isPending
                    ? "Making booking..."
                    : "Book Guide"}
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
              Share your experience with {guide.name} with other travelers.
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
                        placeholder="Share your experience with this guide..."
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

export default GuideDetailPage;
