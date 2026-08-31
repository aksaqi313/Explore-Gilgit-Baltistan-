import React, { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, User } from "lucide-react";
import { apiRequest } from '@/lib/queryClient';
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

// Types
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
    avatar_url?: string;
  };
}

interface Testimonial {
  name: string;
  role: string;
  image?: string;
  review: string;
  rating: number;
  userId: number;
}

interface CarouselArrowProps {
  direction: "left" | "right";
  onClick: () => void;
}

interface CarouselDotProps {
  active: boolean;
  onClick: () => void;
}

// CarouselArrow Component
const CarouselArrow: React.FC<CarouselArrowProps> = ({
  direction,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center p-2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/30 hover:bg-white/20 transition-all duration-200 group"
      aria-label={`${direction} arrow`}
    >
      {direction === "left" ? (
        <ChevronLeft className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
      ) : (
        <ChevronRight className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
      )}
    </button>
  );
};

// CarouselDot Component
const CarouselDot: React.FC<CarouselDotProps> = ({ active, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
        active ? "bg-white scale-125" : "bg-white/50 hover:bg-white/70"
      }`}
      aria-label="carousel dot"
    />
  );
};

// Main TouristReview Component
const TouristReview: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch reviews from different service types
  useEffect(() => {
    const fetchReviews = async () => {
      setIsLoading(true);
      try {
        // Fetch reviews from different service types
        const serviceTypes = ['hotel', 'restaurant', 'car', 'guide', 'travel_package'];
        let allReviews: Review[] = [];
        
        console.log('Fetching reviews from individual services');
        // Try to get reviews from multiple service IDs for each type
        for (const type of serviceTypes) {
          // Try first 10 service IDs for each type to ensure we get enough reviews
          for (let serviceId = 1; serviceId <= 10; serviceId++) {
            try {
              const reviewsResponse = await apiRequest(
                'GET', 
                `/api/public/reviews/${type}/${serviceId}`
              );
              
              if (!reviewsResponse.ok) {
                continue; // Skip to next ID if this request fails
              }
              
              const reviews = await reviewsResponse.json();
              
              if (reviews && Array.isArray(reviews) && reviews.length > 0) {
                console.log(`Found ${reviews.length} reviews for ${type} ID ${serviceId}`);
                // Add service type info to distinguish where the review came from
                const enhancedReviews = reviews.map((review: Review) => ({
                  ...review,
                  serviceType: type,
                  serviceName: type === 'car' ? 'Car Rental' : 
                              type === 'guide' ? 'Tour Guide' : 
                              type === 'travel_package' ? 'Travel Package' :
                              type.charAt(0).toUpperCase() + type.slice(1)
                }));
                allReviews = [...allReviews, ...enhancedReviews];
              }
            } catch (error) {
              console.error(`Error fetching ${type} reviews for ID ${serviceId}:`, error);
            }
          }
        }
        
        console.log(`Total reviews gathered: ${allReviews.length}`);
        
        // Remove duplicates by ID
        const uniqueReviews = allReviews.filter((review, index, self) => 
          index === self.findIndex(r => r.id === review.id)
        );
        
        // First try to get high-rated reviews (rating >= 4)
        let highRatedReviews = uniqueReviews
          .filter(review => review.rating >= 4)
          .sort((a, b) => b.rating - a.rating);
          
        console.log(`Found ${highRatedReviews.length} high-rated reviews (rating >= 4)`);
        
        // If we have enough high-rated reviews, use only those
        let displayReviews = highRatedReviews;
        
        // If we don't have 5 high-rated reviews, add some lower-rated ones to fill the slots
        if (highRatedReviews.length < 5) {
          console.log('Not enough high-rated reviews, adding some lower-rated ones');
          const lowerRatedReviews = uniqueReviews
            .filter(review => review.rating < 4)
            .sort((a, b) => b.rating - a.rating);
            
          // Combine high-rated and lower-rated reviews, but keep high-rated ones first
          displayReviews = [...highRatedReviews, ...lowerRatedReviews].slice(0, 5);
        } else {
          // If we have more than 5 high-rated reviews, just take the top 5
          displayReviews = highRatedReviews.slice(0, 5);
        }
        
        console.log(`Final display reviews: ${displayReviews.length}`);
        
        // Map to testimonial format
        if (displayReviews.length > 0) {
          const mappedTestimonials = displayReviews.map(review => ({
            name: review.user?.name || review.user?.username || 'Tourist',
            role: getServiceTypeLabel(review.serviceType),
            image: review.user?.avatar_url || undefined,
            review: review.comment || "Great experience!", // Fallback if comment is empty
            rating: review.rating,
            userId: review.userId
          }));
          
          console.log(`Setting ${mappedTestimonials.length} testimonials`);
          setTestimonials(mappedTestimonials);
        } else {
          console.log('No reviews found after processing');
        }
      } catch (error) {
        console.error('Error in main fetchReviews function:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchReviews();
  }, []);

  // Helper function to get a friendly label for the service type
  const getServiceTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      'hotel': 'Hotel Guest',
      'restaurant': 'Restaurant Visitor',
      'car': 'Car Rental Customer',
      'guide': 'Tour Participant',
      'travel_package': 'Package Tourist'
    };
    
    return labels[type] || 'Tourist';
  };

  const goToNext = useCallback(() => {
    if (!isTransitioning && testimonials.length > 0) {
      setIsTransitioning(true);
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }
  }, [isTransitioning, testimonials.length]);

  const goToPrev = () => {
    if (!isTransitioning && testimonials.length > 0) {
      setIsTransitioning(true);
      setCurrentIndex(
        (prev) => (prev - 1 + testimonials.length) % testimonials.length,
      );
    }
  };

  const goToSlide = (index: number) => {
    if (!isTransitioning && index !== currentIndex) {
      setIsTransitioning(true);
      setCurrentIndex(index);
    }
  };

  useEffect(() => {
    const timer = setInterval(goToNext, 5000);
    return () => clearInterval(timer);
  }, [goToNext]);

  const handleTransitionEnd = () => {
    setIsTransitioning(false);
  };

  if (isLoading) {
    return (
      <div className="relative w-full min-h-[600px] overflow-hidden bg-gray-900 flex items-center justify-center">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="relative z-10">
          <div className="w-16 h-16 border-4 border-t-white border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-[600px] overflow-hidden bg-gray-900">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop')] bg-cover bg-center opacity-20" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-16">
        <h1 className="text-5xl font-bold text-white text-center mb-16">
          Tourist Satisfaction Review
        </h1>

        {testimonials.length > 0 ? (
          <>
            <div
              className="relative"
              style={{
                transform: `translateX(-${currentIndex * 100}%)`,
                transition: "transform 0.5s ease-in-out",
              }}
              onTransitionEnd={handleTransitionEnd}
            >
              <div className="flex">
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="w-full flex-shrink-0 px-4">
                    <div className="bg-white rounded-2xl p-8 shadow-xl max-w-2xl mx-auto">
                      <div className="flex items-center gap-4 mb-6">
                        <Avatar className="w-16 h-16">
                          {testimonial.image ? (
                            <AvatarImage 
                              src={testimonial.image.startsWith('/') ? testimonial.image : `/${testimonial.image}`} 
                              alt={testimonial.name}
                              onError={(e) => {
                                // If image fails to load, show the fallback
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : null}
                          <AvatarFallback className="bg-gray-200 text-gray-700">
                            {testimonial.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900">
                            {testimonial.name}
                          </h3>
                          <p className="text-gray-600">{testimonial.role}</p>
                        </div>
                        <div className="ml-auto flex gap-1">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <svg
                              key={i}
                              className="w-5 h-5 text-yellow-400"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-700 text-lg">{testimonial.review}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 md:px-8">
              <CarouselArrow direction="left" onClick={goToPrev} />
              <CarouselArrow direction="right" onClick={goToNext} />
            </div>

            {/* Dots */}
            <div className="flex justify-center gap-3 mt-8">
              {testimonials.map((_, index) => (
                <CarouselDot
                  key={index}
                  active={currentIndex === index}
                  onClick={() => goToSlide(index)}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center p-8 bg-white/10 backdrop-blur-sm rounded-xl max-w-lg mx-auto">
            <p className="text-white text-lg">No reviews available at the moment. Be the first to share your experience!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TouristReview;
