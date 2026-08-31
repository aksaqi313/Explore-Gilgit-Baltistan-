import { useEffect, useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, CalendarDays, DollarSign, Info, Loader2, MapPin, User, ShieldCheck, KeyRound, Check, Hotel, Utensils } from 'lucide-react';
import Loader from '@/components/Loader';
import { formatDate } from '@/lib/format';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

// Make sure to call loadStripe outside of a component
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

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
  displayAmount?: number; // Original amount for display purposes
  vendorId?: number;
  vendorName?: string;
  serviceLocation?: string;
  serviceAddress?: string;
  room_No?: string | null; // New field for room number
  menu?: { // New field for restaurant menu items
    items: Array<{
      itemId: string;
      quantity: number;
    }>;
    estimatedTotal: number;
  } | null;
}

// Payment form component
const CheckoutForm = ({ bookingDetails }: { bookingDetails: BookingDetails }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [showOtpDialog, setShowOtpDialog] = useState(false);
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [paymentIntent, setPaymentIntent] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setPaymentError(null);

    try {
      // First prepare the payment but don't confirm yet
      const { error, paymentIntent: intent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment-success`,
          payment_method_data: {
            billing_details: {
              address: {
                country: 'PK', // Use Pakistan as default country since we're using PKR
              }
            }
          }
        },
        redirect: 'if_required',
      });

      if (error) {
        console.error('Stripe error:', error);
        let errorMessage = 'An error occurred during payment processing';
        
        // Handle specific error types with more user-friendly messages
        if (error.type === 'card_error') {
          if (error.code === 'card_declined') {
            errorMessage = 'Your card was declined. Please try another payment method.';
          } else if (error.code === 'expired_card') {
            errorMessage = 'Your card has expired. Please try another card.';
          } else if (error.code === 'incorrect_cvc') {
            errorMessage = 'The security code (CVC) is incorrect. Please check and try again.';
          } else if (error.code === 'processing_error') {
            errorMessage = 'An error occurred while processing your card. Please try again later.';
          } else if (error.code === 'insufficient_funds') {
            errorMessage = 'Your card has insufficient funds. Please try another payment method.';
          }
        } else if (error.type === 'validation_error') {
          errorMessage = 'Please check your card details and try again.';
        } else if (error.type === 'api_error') {
          errorMessage = 'Our payment system is experiencing technical difficulties. Please try again later.';
        }
        
        setPaymentError(error.message || errorMessage);
        toast({
          title: 'Payment Failed',
          description: error.message || errorMessage,
          variant: 'destructive',
        });
      } else if (intent) {
        // Store the payment intent for later confirmation
        setPaymentIntent(intent);
        // Show OTP verification dialog
        setShowOtpDialog(true);
        toast({
          title: 'Verification Required',
          description: 'Please check your phone for a verification code',
        });
      } else {
        // Handle unexpected case where neither error nor intent is returned
        throw new Error('Payment response invalid: no error or payment intent returned');
      }
    } catch (e: any) {
      console.error('Payment error:', e);
      const errorMessage = e.message || 'An unexpected error occurred with your payment. Please try again or contact support.';
      setPaymentError(errorMessage);
      toast({
        title: 'Payment Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const verifyOtp = async () => {
    if (!paymentIntent) return;
    
    setIsVerifying(true);
    
    try {
      // In a real application, this would validate the OTP with the payment provider
      // For this demo, we'll accept any 6-digit code
      if (otp.length !== 6) {
        toast({
          title: 'Invalid Code',
          description: 'Please enter a valid 6-digit verification code',
          variant: 'destructive',
        });
        return;
      }
      
      // Simulate OTP verification delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Complete the payment process
      await apiRequest('POST', '/api/payment/confirm-payment', {
        bookingId: bookingDetails.id,
        paymentIntentId: paymentIntent.id,
      });

      // Close the dialog and show success message
      setShowOtpDialog(false);
      toast({
        title: 'Payment Successful',
        description: 'Your booking has been confirmed',
        variant: 'default',
      });

      // Redirect to success page
      setLocation(`/payment-success?payment_intent=${paymentIntent.id}&redirect_status=succeeded`);
    } catch (error) {
      console.error('OTP verification error:', error);
      toast({
        title: 'Verification Failed',
        description: 'We couldn\'t verify your payment. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-4 bg-muted/50 rounded-lg max-h-[400px] overflow-y-auto">
          <PaymentElement options={{ 
            layout: { 
              type: 'accordion',
              defaultCollapsed: false,
              radios: false,
              spacedAccordionItems: true
            },
            fields: {
              billingDetails: {
                address: {
                  country: 'never'
                }
              }
            }
          }} />
        </div>

        {paymentError && (
          <div className="bg-destructive/10 border border-destructive text-destructive p-3 rounded-md text-sm">
            {paymentError}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Button 
            type="submit" 
            className="w-full sm:w-auto" 
            size="lg"
            disabled={!stripe || isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                Pay PKR {(bookingDetails.displayAmount && bookingDetails.displayAmount > 0) ? bookingDetails.displayAmount.toFixed(2) : (bookingDetails.amount > 0 ? bookingDetails.amount.toFixed(2) : '0.00')}
              </>
            )}
          </Button>
          
          <Button 
            type="button" 
            variant="outline" 
            className="w-full sm:w-auto" 
            onClick={() => window.history.back()}
            disabled={isProcessing}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>

        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4" />
          <span>All payments are secure and encrypted</span>
        </div>
      </form>

      {/* OTP Verification Dialog */}
      <Dialog open={showOtpDialog} onOpenChange={isVerifying ? undefined : setShowOtpDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="h-16 w-16 bg-primary/10 flex items-center justify-center rounded-full">
                <KeyRound className="h-8 w-8 text-primary" />
              </div>
            </div>
            <DialogTitle className="text-center text-xl mb-2">Security Verification</DialogTitle>
            <DialogDescription className="text-center">
              We've sent a verification code to your phone. Please enter the 6-digit code below to complete your payment.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-full">
                <Input 
                  id="otp" 
                  value={otp} 
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').substring(0, 6))}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  className="text-center tracking-widest text-xl font-medium py-6"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  disabled={isVerifying}
                  autoFocus
                />
              </div>
              <div className="text-sm text-center mt-2 text-muted-foreground">
                <p className="mb-1">Code expires in 5:00 minutes</p>
                <p className="text-xs mt-3 italic">
                  For this demo, enter any 6-digit code (e.g., 123456)
                </p>
              </div>
            </div>
          </div>
          
          <DialogFooter className="flex flex-col sm:flex-row sm:justify-center sm:space-x-4">
            <Button
              variant="outline"
              disabled={isVerifying}
              onClick={() => setShowOtpDialog(false)}
              className="mb-2 sm:mb-0 w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button 
              onClick={verifyOtp}
              disabled={otp.length !== 6 || isVerifying}
              className="w-full sm:w-auto"
              size="lg"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <Check className="mr-2 h-5 w-5" />
                  Complete Payment
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Main checkout page component
const CheckoutPage = () => {
  const [match, params] = useRoute('/checkout/:bookingId');
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  // Fetch booking details and create payment intent
  useEffect(() => {
    if (!user) {
      setError('Please log in to proceed with payment');
      setLoading(false);
      return;
    }
    
    // Support both URL formats: /checkout/:bookingId and /checkout?bookingId=X
    const searchParams = new URLSearchParams(window.location.search);
    const queryBookingId = searchParams.get('bookingId');
    
    let bookingId: number;
    
    if (queryBookingId) {
      // Handle query parameter format /checkout?bookingId=123
      bookingId = parseInt(queryBookingId, 10);
    } else if (match && params) {
      // Handle route parameter format /checkout/123
      bookingId = parseInt(params.bookingId, 10);
    } else {
      setError('Invalid booking ID');
      setLoading(false);
      return;
    }
    
    if (isNaN(bookingId) || bookingId <= 0) {
      setError('Invalid booking ID format');
      setLoading(false);
      return;
    }
    
    const loadBookingAndCreatePayment = async () => {
      try {
        // 1. Fetch booking details
        const bookingResponse = await apiRequest(
          'GET',
          `/api/payment/booking/${bookingId}`
        );
        
        if (!bookingResponse.ok) {
          throw new Error('Failed to load booking details');
        }
        
        const bookingData = await bookingResponse.json();
        
        // Ensure we have a valid booking with amount
        if (!bookingData.booking || typeof bookingData.booking.amount === 'undefined') {
          throw new Error('Booking details missing or invalid amount');
        }
        
        // Store the original amount for display purposes
        // Check if displayAmount exists first, otherwise use amount
        const originalAmount = bookingData.booking.displayAmount || bookingData.booking.amount || 0;
        
        // Set a minimum amount of 500 PKR for the payment (this is just for payment processing)
        const paymentAmount = Math.max(originalAmount, 500);
        
        // Update state with booking details - keep original amount for display
        setBookingDetails({
          ...bookingData.booking,
          displayAmount: originalAmount, // Original amount for display
          amount: paymentAmount // Actual payment amount (min 500 PKR for Stripe)
        });
        
        // 2. Create payment intent with validated amount
        console.log('Creating payment intent with data:', {
          bookingId,
          amount: paymentAmount
        });
        
        const paymentResponse = await apiRequest(
          'POST',
          '/api/payment/create-payment-intent',
          {
            bookingId,
            amount: paymentAmount
          }
        );
        
        if (!paymentResponse.ok) {
          throw new Error('Failed to create payment intent');
        }
        
        const paymentData = await paymentResponse.json();
        
        // Set the client secret for Stripe
        setClientSecret(paymentData.clientSecret);
        
        // If the API returned originalAmount, update it in the booking details
        if (paymentData.originalAmount !== undefined) {
          setBookingDetails(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              displayAmount: paymentData.originalAmount
            };
          });
        }
      } catch (err) {
        console.error('Error preparing checkout:', err);
        setError('We encountered an error preparing your payment. Please try again.');
        toast({
          title: 'Checkout Error',
          description: 'We encountered an error preparing your payment. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    
    loadBookingAndCreatePayment();
  }, [match, params, user, toast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <Loader size="lg" />
      </div>
    );
  }

  if (error || !bookingDetails) {
    return (
      <div className="container mx-auto max-w-4xl py-12 px-4">
        <Card>
          <CardHeader>
            <CardTitle>Checkout Error</CardTitle>
            <CardDescription>
              We couldn't process your checkout request
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-destructive">
              {error || 'Booking information not found'}
            </p>
            <Button onClick={() => setLocation('/bookings')}>
              Return to Bookings
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Service type mapping for display
  const serviceTypeMap: Record<string, string> = {
    hotel: 'Hotel Stay',
    restaurant: 'Restaurant Reservation',
    car: 'Car Rental',
    guide: 'Tour Guide',
    package: 'Travel Package',
  };

  return (
    <div className="container mx-auto max-w-4xl py-6 sm:py-12 px-4">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-8 text-center">Checkout</h1>
      
      <div className="grid grid-cols-1 gap-6">
        {/* Order Summary for Mobile View - Shown only on small screens */}
        <div className="lg:hidden">
          <Card className="mb-4">
            <CardHeader className="py-4">
              <CardTitle className="text-base">Booking Summary</CardTitle>
              <CardDescription className="text-sm">
                {bookingDetails.serviceName || serviceTypeMap[bookingDetails.serviceType] || bookingDetails.serviceType}
              </CardDescription>
            </CardHeader>
            <CardContent className="py-2 px-4">
              <div className="flex justify-between items-center">
                <span className="font-medium text-sm">Total Amount:</span>
                <span className="text-lg font-bold">PKR {(bookingDetails.displayAmount !== undefined ? bookingDetails.displayAmount : bookingDetails.amount).toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader className="py-4 sm:py-5">
                <CardTitle>Payment</CardTitle>
                <CardDescription>
                  Complete your payment securely
                </CardDescription>
              </CardHeader>
              <CardContent>
                {clientSecret ? (
                  <Elements stripe={stripePromise} options={{ clientSecret }}>
                    <CheckoutForm bookingDetails={bookingDetails} />
                  </Elements>
                ) : (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Desktop Summary - Hidden on mobile */}
          <div className="hidden lg:block">
            <Card className="sticky top-4">
              <CardHeader className="py-4 sm:py-5">
                <CardTitle>Booking Summary</CardTitle>
                <CardDescription>
                  {bookingDetails.serviceName || serviceTypeMap[bookingDetails.serviceType] || bookingDetails.serviceType}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <CalendarDays className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Dates</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(bookingDetails.startDate)} - {formatDate(bookingDetails.endDate)}
                    </p>
                  </div>
                </div>
                
                {bookingDetails.guestCount && (
                  <div className="flex items-start gap-3">
                    <User className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Guests</p>
                      <p className="text-sm text-muted-foreground">
                        {bookingDetails.guestCount} {bookingDetails.guestCount === 1 ? 'Guest' : 'Guests'}
                      </p>
                    </div>
                  </div>
                )}
                
                {/* Display room number for hotel bookings */}
                {bookingDetails.serviceType === 'hotel' && bookingDetails.room_No && (
                  <div className="flex items-start gap-3">
                    <Hotel className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Room Number</p>
                      <p className="text-sm text-muted-foreground">
                        {bookingDetails.room_No}
                      </p>
                    </div>
                  </div>
                )}
                
                {/* Display menu items for restaurant bookings */}
                {bookingDetails.serviceType === 'restaurant' && bookingDetails.menu && (
                  <div className="flex items-start gap-3">
                    <Utensils className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Menu Items</p>
                      <div className="text-sm text-muted-foreground">
                        {bookingDetails.menu.items.map((item, index) => (
                          <p key={index}>{item.itemId} x {item.quantity}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                
                {(bookingDetails.serviceLocation || bookingDetails.serviceAddress) && (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">
                        {bookingDetails.serviceAddress || bookingDetails.serviceLocation}
                      </p>
                    </div>
                  </div>
                )}
                
                {bookingDetails.specialRequests && (
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Special Requests</p>
                      <p className="text-sm text-muted-foreground">
                        {bookingDetails.specialRequests}
                      </p>
                    </div>
                  </div>
                )}
                
                <Separator className="my-2" />
                
                <div className="flex items-center justify-between pt-2">
                  <div className="font-medium flex items-center">
                    <DollarSign className="h-4 w-4 mr-1" />
                    Total
                  </div>
                  <div className="text-xl font-bold">
                    PKR {(bookingDetails.displayAmount !== undefined ? bookingDetails.displayAmount : bookingDetails.amount).toFixed(2)}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="text-sm text-muted-foreground">
                By proceeding with payment, you agree to our terms of service and cancellation policy.
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;