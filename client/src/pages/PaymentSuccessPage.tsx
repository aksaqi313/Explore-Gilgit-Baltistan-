import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import Loader from '@/components/Loader';
import { CheckCircle, Calendar, MapPin, User, AlertCircle, ChevronRight, ArrowLeft } from 'lucide-react';

// Define booking details interface
interface BookingDetails {
  id: number;
  serviceType: string;
  serviceName?: string;
  startDate: string | Date;
  endDate: string | Date;
  guestCount?: number | null;
  specialRequests?: string | null;
  amount: number;
  status: string;
  paymentStatus: string;
  vendorName?: string;
  vendorId: number;
  serviceAddress?: string;
  serviceLocation?: string;
}

const PaymentSuccessPage = () => {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Parse URL for payment intent result
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentIntentId = params.get('payment_intent');
    const redirectStatus = params.get('redirect_status');

    const fetchBookingDetails = async () => {
      if (!paymentIntentId || redirectStatus !== 'succeeded') {
        setError('Payment information not found or payment was not successful.');
        setLoading(false);
        return;
      }

      try {
        // Use payment intent ID to get booking details
        const response = await apiRequest(
          'GET',
          `/api/payment/confirmation/${paymentIntentId}`
        );

        if (!response.ok) {
          throw new Error('Could not fetch booking confirmation details');
        }

        const data = await response.json();
        setBookingDetails(data.booking);
        
        // Auto-redirect to homepage after 5 seconds
        const redirectTimer = setTimeout(() => {
          setLocation('/');
        }, 5000);
        
        return () => clearTimeout(redirectTimer);
      } catch (err) {
        console.error('Error fetching booking details:', err);
        setError('Could not load booking details. Your payment may have been successful, please check your bookings.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchBookingDetails();
    } else {
      setLoading(false);
      setError('Please log in to view your booking details');
    }
  }, [user, setLocation]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto max-w-4xl py-12 px-4">
        <Card className="border-yellow-300 border-2">
          <CardHeader className="bg-yellow-50 dark:bg-yellow-900/20">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-6 w-6 text-yellow-500" />
              <CardTitle>Payment Status Uncertain</CardTitle>
            </div>
            <CardDescription>
              {error}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="mb-4">
              There was an issue retrieving your booking details. If you believe your payment was successful, please check your bookings or contact customer support.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button 
                variant="outline" 
                onClick={() => setLocation('/bookings')}
              >
                View My Bookings
              </Button>
              <Button
                onClick={() => setLocation('/help-center')}
              >
                Contact Support
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!bookingDetails) {
    return (
      <div className="container mx-auto max-w-4xl py-12 px-4">
        <Card>
          <CardHeader>
            <CardTitle>No Booking Found</CardTitle>
            <CardDescription>
              We couldn't find any booking information associated with this payment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button 
                variant="outline" 
                onClick={() => setLocation('/bookings')}
              >
                View My Bookings
              </Button>
              <Button
                onClick={() => setLocation('/')}
              >
                Return Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Payment details to display
  const serviceTypeMap: Record<string, string> = {
    hotel: 'Hotel Stay',
    restaurant: 'Restaurant Reservation',
    car: 'Car Rental',
    guide: 'Tour Guide',
    package: 'Travel Package',
  };

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  };

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="mb-8 text-center">
        <div className="inline-flex justify-center items-center bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full p-4 mb-4">
          <CheckCircle className="h-10 w-10" />
        </div>
        <h1 className="text-3xl font-bold">Payment Successful!</h1>
        <p className="text-muted-foreground mt-2 max-w-md mx-auto">
          Your booking has been confirmed and your payment of PKR {bookingDetails.amount.toFixed(2)} has been processed successfully.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Booking Details</CardTitle>
          <CardDescription>
            Reference ID: {bookingDetails.id}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex-shrink-0 text-muted-foreground">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium">Dates</h3>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(bookingDetails.startDate)} - {formatDate(bookingDetails.endDate)}
                  </p>
                </div>
              </div>

              {bookingDetails.guestCount && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0 text-muted-foreground">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-medium">Guests</h3>
                    <p className="text-sm text-muted-foreground">
                      {bookingDetails.guestCount} {bookingDetails.guestCount === 1 ? 'Guest' : 'Guests'}
                    </p>
                  </div>
                </div>
              )}

              {(bookingDetails.serviceAddress || bookingDetails.serviceLocation) && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0 text-muted-foreground">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-medium">Location</h3>
                    <p className="text-sm text-muted-foreground">
                      {bookingDetails.serviceAddress || bookingDetails.serviceLocation}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div>
              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-medium mb-2">Service Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type:</span>
                    <span className="font-medium">{serviceTypeMap[bookingDetails.serviceType] || bookingDetails.serviceType}</span>
                  </div>
                  {bookingDetails.serviceName && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name:</span>
                      <span className="font-medium">{bookingDetails.serviceName}</span>
                    </div>
                  )}
                  {bookingDetails.vendorName && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Provider:</span>
                      <span className="font-medium">{bookingDetails.vendorName}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="font-medium text-green-600">{bookingDetails.status}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {bookingDetails.specialRequests && (
            <div>
              <h3 className="font-medium mb-2">Special Requests</h3>
              <p className="text-sm text-muted-foreground p-3 bg-muted rounded-md">
                {bookingDetails.specialRequests}
              </p>
            </div>
          )}

          <Separator />
          
          <div className="flex justify-between items-center pt-2">
            <div className="text-sm font-medium">Total Amount Paid</div>
            <div className="text-xl font-bold">PKR {bookingDetails.amount.toFixed(2)}</div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3 pt-0">
          <Button
            onClick={() => setLocation('/bookings')}
            className="w-full sm:w-auto"
          >
            View All Bookings
          </Button>
          
          <Button 
            variant="outline" 
            onClick={() => setLocation('/')}
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Return to Home
          </Button>
        </CardFooter>
      </Card>

      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-2">Need help with your booking?</p>
        <Button 
          variant="link" 
          onClick={() => setLocation('/help-center')}
          className="text-sm"
        >
          Contact our support team
          <ChevronRight className="ml-1 h-3 w-3" />
        </Button>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;