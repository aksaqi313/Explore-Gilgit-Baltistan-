import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { apiRequest } from '@/lib/queryClient';
import { format } from 'date-fns';
import { Star, StarHalf, User, Loader2 } from 'lucide-react';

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

interface ReviewsSectionProps {
  serviceType: 'hotel' | 'restaurant' | 'car' | 'guide' | 'travel_package';
  serviceId: number;
  isOwner?: boolean;
}

const ReviewsSection: React.FC<ReviewsSectionProps> = ({ serviceType, serviceId, isOwner = false }) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const queryClient = useQueryClient();

  // Fetch reviews for the service
  const { data: reviews, isLoading } = useQuery<Review[]>({
    queryKey: ['/api/reviews', serviceType, serviceId],
    queryFn: async () => {
      // Use different endpoint for travel packages
      if (serviceType === 'travel_package') {
        const response = await apiRequest('GET', `/api/travel-packages/${serviceId}/reviews`);
        const responseData = await response.json();
        
        // Transform the travel package reviews to match the expected format with user object
        return responseData.map((review: any) => ({
          ...review,
          userId: review.user_id,
          createdAt: review.created_at,
          // Add the user object for consistent structure with other review types
          user: {
            name: review.name,
            username: review.username,
            avatar_url: review.avatar_url
          }
        }));
      } else {
        const response = await apiRequest('GET', `/api/public/reviews/${serviceType}/${serviceId}`);
        const responseData = await response.json();
        return responseData as Review[];
      }
    },
    enabled: !!serviceId,
  });

  // Create a new review
  const createReviewMutation = useMutation({
    mutationFn: async (reviewData: { serviceType: string; serviceId: number; rating: number; comment: string }) => {
      // Use different endpoint for travel packages
      if (serviceType === 'travel_package') {
        const response = await apiRequest('POST', `/api/travel-packages/${serviceId}/reviews`, {
          rating: reviewData.rating,
          comment: reviewData.comment
        });
        return response.json();
      } else {
        const response = await apiRequest('POST', '/api/reviews', reviewData);
        return response.json();
      }
    },
    onSuccess: () => {
      toast({
        title: 'Review Submitted',
        description: 'Thank you for sharing your experience!',
        variant: 'default',
      });
      setDialogOpen(false);
      setRating(5);
      setComment('');
      queryClient.invalidateQueries({ queryKey: ['/api/reviews', serviceType, serviceId] });
    },
    onError: (error: any) => {
      toast({
        title: 'Submission Failed',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleSubmitReview = () => {
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to submit a review.',
        variant: 'destructive',
      });
      return;
    }

    if (rating < 1 || rating > 5) {
      toast({
        title: 'Invalid Rating',
        description: 'Please provide a rating between 1 and 5.',
        variant: 'destructive',
      });
      return;
    }

    if (!comment.trim()) {
      toast({
        title: 'Review Required',
        description: 'Please provide a comment for your review.',
        variant: 'destructive',
      });
      return;
    }

    createReviewMutation.mutate({
      serviceType,
      serviceId,
      rating,
      comment,
    });
  };

  // Render star rating
  const renderStarRating = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`star-${i}`} className="h-5 w-5 fill-yellow-400 text-yellow-400" />);
    }

    if (hasHalfStar) {
      stars.push(<StarHalf key="half-star" className="h-5 w-5 fill-yellow-400 text-yellow-400" />);
    }

    // Add empty stars
    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-star-${i}`} className="h-5 w-5 text-gray-300" />);
    }

    return stars;
  };

  // Star rating UI for review form
  const StarRatingInput = () => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={`rating-star-${star}`}
            type="button"
            onClick={() => setRating(star)}
            className={`focus:outline-none ${
              rating >= star ? 'text-yellow-400' : 'text-gray-300'
            }`}
          >
            <Star className={`h-8 w-8 ${rating >= star ? 'fill-yellow-400' : ''}`} />
          </button>
        ))}
      </div>
    );
  };

  // Format date string
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'PPP');
    } catch (e) {
      return dateString;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          Reviews {reviews && reviews.length > 0 ? `(${reviews.length})` : ''}
        </h2>
        {!isOwner && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>Write a Review</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Share Your Experience</DialogTitle>
                <DialogDescription>
                  Tell others about your experience. Your review will help others make better decisions.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="rating">Rating</Label>
                  <StarRatingInput />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="comment">Your Review</Label>
                  <Textarea
                    id="comment"
                    placeholder="What did you like or dislike? How was the service?"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={5}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  onClick={handleSubmitReview}
                  disabled={createReviewMutation.isPending}
                >
                  {createReviewMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Review'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {reviews && reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id} className="mb-4">
              <CardContent className="pt-6">
                <div className="flex justify-between mb-2">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 mr-3">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-medium">{review.user?.name || review.user?.username || 'User'}</h4>
                      <p className="text-gray-500 text-sm">{formatDate(review.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    {renderStarRating(review.rating)}
                  </div>
                </div>
                <Separator className="my-3" />
                <p className="text-gray-700 whitespace-pre-line">{review.comment}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border rounded-lg bg-gray-50">
          <p className="text-gray-500">No reviews yet. Be the first to leave a review!</p>
        </div>
      )}
    </div>
  );
};

export default ReviewsSection;