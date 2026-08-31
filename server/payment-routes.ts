import { Request, Response, Router } from 'express';
import Stripe from 'stripe';
import { storage } from './storage';

// Initialize Stripe with the secret key
if (!process.env.STRIPE_SECRET_KEY) {
  console.warn("STRIPE_SECRET_KEY is not set. Payments will not work.");
}

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16' as any,
    })
  : null;

const router = Router();

// Middleware to check if Stripe is configured
const requireStripe = (_req: Request, res: Response, next: Function) => {
  if (!stripe) {
    return res.status(503).json({ message: 'Payment service is not configured. STRIPE_SECRET_KEY is missing.' });
  }
  next();
};

// Authentication middleware for payment routes
const requireAuth = (req: Request, res: Response, next: Function) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: 'You must be logged in to make payments' });
  }
  next();
};

// Middleware to check if booking belongs to authenticated user
const isBookingOwner = async (req: Request, res: Response, next: Function) => {
  const bookingId = req.params.bookingId || req.body.bookingId;
  
  if (!bookingId) {
    return res.status(400).json({ message: 'No booking ID provided' });
  }

  try {
    const booking = await storage.getBookingById(parseInt(bookingId, 10));
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId !== req.user?.id) {
      return res.status(403).json({ message: 'You do not have permission to access this booking' });
    }

    next();
  } catch (error) {
    console.error('Error checking booking ownership:', error);
    res.status(500).json({ message: 'Error processing request' });
  }
};

// Get booking details for payment
router.get('/booking/:bookingId', requireAuth, isBookingOwner, async (req: Request, res: Response) => {
  const bookingId = parseInt(req.params.bookingId, 10);

  try {
    const booking = await storage.getBookingById(bookingId);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Return booking details and payment status
    res.json({
      booking,
      paymentStatus: booking.paymentStatus || 'pending'
    });
  } catch (error) {
    console.error('Error fetching booking details:', error);
    res.status(500).json({ message: 'Error fetching booking details' });
  }
});

// Create a payment intent
router.post('/create-payment-intent', requireAuth, requireStripe, async (req: Request, res: Response) => {
  const { bookingId, amount } = req.body;
  
  if (!bookingId) {
    return res.status(400).json({ message: 'Booking ID is required' });
  }

  try {
    // Get booking details from storage
    const booking = await storage.getBookingById(parseInt(bookingId, 10));
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId !== req.user?.id) {
      return res.status(403).json({ message: 'You do not have permission to make payment for this booking' });
    }

    // Only enforce payment status check in production
    // For testing, we'll allow re-payments
    if (process.env.NODE_ENV === 'production' && booking.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'This booking is already paid for' });
    }
    
    // For hotel bookings, update status to processing_payment
    if (booking.serviceType === 'hotel' && booking.roomIndex !== undefined) {
      // Only update to processing_payment if current status isn't already paid or confirmed
      if (booking.status !== 'confirmed' && booking.paymentStatus !== 'paid') {
        // Update the booking status to "processing_payment" during payment process 
        await storage.updateBookingStatus(parseInt(bookingId, 10), 'processing_payment');
        
        // Set an expiration timeout for the payment process (e.g., 30 minutes)
        setTimeout(async () => {
          try {
            // Check if booking is still in processing_payment status after timeout
            const currentBooking = await storage.getBookingById(parseInt(bookingId, 10));
            if (currentBooking && currentBooking.status === 'processing_payment' && currentBooking.paymentStatus !== 'paid') {
              // Reset booking status to allow the room to be booked again
              await storage.updateBookingStatus(parseInt(bookingId, 10), 'expired');
              console.log(`Payment timeout for booking #${bookingId}. Room released.`);
              
              // Notify user that their booking payment time has expired
              await storage.createNotification({
                title: 'Booking Expired',
                type: 'payment_expired',
                userId: currentBooking.userId,
                message: 'Your booking has expired because payment was not completed within the time limit.',
                relatedId: currentBooking.id,
              });
            }
          } catch (error) {
            console.error(`Error handling payment timeout for booking #${bookingId}:`, error);
          }
        }, 30 * 60 * 1000); // 30 minutes in milliseconds
      }
    }

    // Use the actual amount from the booking record
    const actualBookingAmount = booking.amount || amount || 100;
    
    // Convert amount to cents as Stripe requires
    let actualAmountInCents = Math.round(actualBookingAmount * 100);
    
    // Set a reasonable minimum amount for PKR
    // Stripe minimum for PKR is around 500 PKR (approximately $1.80 USD)
    const MINIMUM_PKR_AMOUNT = 500 * 100; // 500 PKR in cents
    
    // For Stripe payment, we need to ensure the minimum amount, but we'll keep the original for display
    let stripeAmountInCents = Math.max(actualAmountInCents, MINIMUM_PKR_AMOUNT);
    
    // Log if we're using the minimum amount
    if (actualAmountInCents < MINIMUM_PKR_AMOUNT) {
      console.log(`Booking amount (${actualAmountInCents} PKR cents) is below Stripe minimum. Using minimum amount of ${MINIMUM_PKR_AMOUNT} PKR cents for Stripe processing.`);
    }

    // Create a payment intent with PKR currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount: stripeAmountInCents,
      currency: 'pkr', // Pakistani Rupee
      metadata: {
        bookingId: String(bookingId),
        userId: String(req.user.id),
      },
    });

    // Return the client secret and original amount
    res.json({
      clientSecret: paymentIntent.client_secret,
      originalAmount: actualBookingAmount
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({ message: 'Error creating payment intent' });
  }
});

// Confirm payment has been processed
router.post('/confirm-payment', requireAuth, requireStripe, async (req: Request, res: Response) => {
  const { bookingId, paymentIntentId } = req.body;

  if (!bookingId || !paymentIntentId) {
    return res.status(400).json({ message: 'Missing required parameters' });
  }

  try {
    // Retrieve payment intent from Stripe to verify it was successful
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment has not been completed successfully' });
    }

    // Update booking payment status to paid
    await storage.updateBookingPaymentStatus(parseInt(bookingId, 10), 'paid');
    
    // Get the booking to check room details
    const booking = await storage.getBookingById(parseInt(bookingId, 10));
    
    if (booking) {
      // Special handling for hotel bookings to ensure they don't remain in processing_payment status
      if (booking.serviceType === 'hotel') {
        // Force update to confirmed status for hotel bookings with paid payments
        await storage.updateBookingStatus(parseInt(bookingId, 10), 'confirmed');
        console.log(`Hotel booking #${bookingId} status explicitly updated to confirmed after payment`);
      } 
      // For other service types or as a fallback, check if status needs updating
      else if (booking.status !== 'confirmed') {
        await storage.updateBookingStatus(parseInt(bookingId, 10), 'confirmed');
        console.log(`Booking #${bookingId} status updated to confirmed after successful payment`);
      }
      
      // Mark the booked service as unavailable based on service type
      if (booking.serviceType === 'hotel' && booking.roomIndex !== undefined && booking.roomIndex !== null) {
        // Mark the specific room as unavailable
        await storage.updateRoomAvailability(booking.serviceId, booking.roomIndex, false);
        console.log(`Room index ${booking.roomIndex} in hotel ${booking.serviceId} marked as unavailable after payment confirmation`);
      } else if (booking.serviceType === 'car') {
        // Mark the car as unavailable for the booking period
        await storage.updateCarAvailability(booking.serviceId, false);
        console.log(`Car ${booking.serviceId} marked as unavailable`);
      } else if (booking.serviceType === 'guide') {
        // Mark the guide as booked for this period
        await storage.updateGuideAvailability(booking.serviceId, false);
        console.log(`Guide ${booking.serviceId} marked as unavailable`);
      }
      
      // Create notifications
      await storage.createNotification({
        title: 'Booking Confirmed',
        type: 'booking',
        userId: booking.userId,
        message: `Your booking #${booking.id} has been confirmed!`,
        relatedId: booking.id,
      });
      
      await storage.createNotification({
        title: 'Payment Received',
        type: 'payment',
        userId: booking.vendorId,
        message: `Payment received for booking #${booking.id}`,
        relatedId: booking.id,
      });
    }

    // Return success response with the updated booking
    res.json({ 
      success: true,
      booking: await storage.getBookingById(parseInt(bookingId, 10))
    });
  } catch (error) {
    console.error('Error confirming payment:', error);
    res.status(500).json({ message: 'Error confirming payment' });
  }
});

// Webhook to handle Stripe events (for asynchronous payment confirmations)
router.post('/webhook', requireStripe, async (req: Request, res: Response) => {
  let event;

  try {
    // Verify webhook signature if using Stripe CLI or webhooks
    // This requires setting up the webhook secret in your environment
    if (process.env.STRIPE_WEBHOOK_SECRET) {
      const signature = req.headers['stripe-signature'] as string;
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } else {
      event = req.body;
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        const bookingId = paymentIntent.metadata?.bookingId;
        
        if (bookingId) {
          try {
            // First update payment status to paid
            await storage.updateBookingPaymentStatus(parseInt(bookingId, 10), 'paid');
            
            // Get booking details
            const booking = await storage.getBookingById(parseInt(bookingId, 10));
            if (booking) {
              // Special handling for hotel bookings - always update to confirmed when payment is successful
              if (booking.serviceType === 'hotel') {
                await storage.updateBookingStatus(parseInt(bookingId, 10), 'confirmed');
                console.log(`Webhook: Hotel booking #${bookingId} status explicitly updated to confirmed after payment`);
              } 
              // For non-hotel bookings or as fallback, check if status needs updating
              else if (booking.status !== 'confirmed') {
                await storage.updateBookingStatus(parseInt(bookingId, 10), 'confirmed');
                console.log(`Webhook: Booking #${bookingId} status updated to confirmed after successful payment`);
              }
              
              // Only mark room or service as unavailable AFTER successful payment confirmation
              if (booking.serviceType === 'hotel' && booking.roomIndex !== undefined && booking.roomIndex !== null) {
                // Mark the room as unavailable after successful payment
                await storage.updateRoomAvailability(booking.serviceId, booking.roomIndex, false);
                console.log(`Webhook: Room index ${booking.roomIndex} in hotel ${booking.serviceId} marked as unavailable after payment confirmation`);
              } else if (booking.serviceType === 'car') {
                await storage.updateCarAvailability(booking.serviceId, false);
                console.log(`Webhook: Car ${booking.serviceId} marked as unavailable`);
              } else if (booking.serviceType === 'guide') {
                await storage.updateGuideAvailability(booking.serviceId, false);
                console.log(`Webhook: Guide ${booking.serviceId} marked as unavailable`);
              }
            
              // Get service name based on type
              let serviceName = '';
              let notificationMessage = '';
              let notificationTitle = 'New Booking Payment';
              
              try {
                if (booking.serviceType === 'hotel') {
                  const hotel = await storage.getHotelById(booking.serviceId);
                  if (hotel) {
                    serviceName = hotel.name;
                    notificationMessage = `Room Booked: Payment received for ${serviceName} booking #${booking.id}`;
                    notificationTitle = 'Room Booked';
                  }
                } else if (booking.serviceType === 'restaurant') {
                  const restaurant = await storage.getRestaurantById(booking.serviceId);
                  if (restaurant) {
                    serviceName = restaurant.name;
                    notificationMessage = `Table Reserved: Payment received for ${serviceName} booking #${booking.id}`;
                    notificationTitle = 'Table Reserved';
                  }
                } else if (booking.serviceType === 'car') {
                  const car = await storage.getCarById(booking.serviceId);
                  if (car) {
                    serviceName = `${car.make} ${car.model}`;
                    notificationMessage = `Car Rented: Payment received for ${serviceName} booking #${booking.id}`;
                    notificationTitle = 'Car Rented';
                  }
                } else if (booking.serviceType === 'guide') {
                  const guide = await storage.getGuideById(booking.serviceId);
                  if (guide) {
                    serviceName = guide.name;
                    notificationMessage = `Guide Booked: Payment received for ${serviceName} booking #${booking.id}`;
                    notificationTitle = 'Guide Booked';
                  }
                } else if (booking.serviceType === 'package' || booking.serviceType === 'travelPackage' || booking.serviceType === 'travel_package') {
                  const travelPackage = await storage.getTravelPackageById(booking.serviceId);
                  if (travelPackage) {
                    serviceName = travelPackage.name;
                    notificationMessage = `Package Booked: Payment received for ${serviceName} booking #${booking.id}`;
                    notificationTitle = 'Package Booked';
                  }
                }
              } catch (err) {
                console.error('Error getting service details for notification:', err);
                notificationMessage = `Payment received for booking #${booking.id}`;
              }
              
              // Send notification to vendor
              await storage.createNotification({
                title: notificationTitle,
                type: 'payment',
                userId: booking.vendorId,
                message: notificationMessage || `Payment received for booking #${booking.id}`,
                relatedId: booking.id,
              });
              
              // Also notify the user (traveler) about the successful booking
              await storage.createNotification({
                title: 'Booking Confirmed',
                type: 'booking',
                userId: booking.userId,
                message: serviceName 
                  ? `Your booking for ${serviceName} has been confirmed!` 
                  : `Your booking #${booking.id} has been confirmed!`,
                relatedId: booking.id,
              });
            }
          } catch (error) {
            console.error(`Webhook: Error handling payment success for booking #${bookingId}:`, error);
          }
        }
        break;
      case 'payment_intent.payment_failed':
        // Handle failed payment
        const failedPaymentIntent = event.data.object;
        const failedBookingId = failedPaymentIntent.metadata.bookingId;
        
        if (failedBookingId) {
          try {
            // Get the booking to check its current status
            const booking = await storage.getBookingById(parseInt(failedBookingId, 10));
            
            if (booking) {
              // Only update if the booking is still in 'pending' status
              if (booking.status === 'pending') {
                // Mark the booking payment as failed
                await storage.updateBookingPaymentStatus(parseInt(failedBookingId, 10), 'failed');
                
                // Reset the booking to a cancelled state
                await storage.updateBookingStatus(parseInt(failedBookingId, 10), 'cancelled');
                
                // Send notification to the user about the failed payment
                await storage.createNotification({
                  title: 'Payment Failed',
                  type: 'payment_failed',
                  userId: booking.userId,
                  message: 'Your payment for the booking could not be processed. Please try again.',
                  relatedId: booking.id,
                });
                
                console.log(`Payment failed for booking #${failedBookingId}. Booking marked as cancelled.`);
              }
            }
          } catch (error) {
            console.error(`Error handling failed payment for booking #${failedBookingId}:`, error);
          }
        }
        break;
      default:
        // Unexpected event type
        console.log(`Unhandled event type ${event.type}`);
    }

    // Return a response to acknowledge receipt of the event
    res.json({ received: true });
  } catch (err: any) {
    console.error('Error handling webhook:', err);
    res.status(400).send(`Webhook Error: ${err.message || 'Unknown error'}`);
  }
});

// Get booking confirmation details by payment intent ID
router.get('/confirmation/:paymentIntentId', requireAuth, requireStripe, async (req: Request, res: Response) => {
  const { paymentIntentId } = req.params;
  
  if (!paymentIntentId) {
    return res.status(400).json({ message: 'Payment intent ID is required' });
  }
  
  try {
    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    // Check if payment was successful
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ 
        message: 'Payment was not successful. Please check your payment method and try again.',
        paymentStatus: paymentIntent.status
      });
    }
    
    // Get the booking ID from payment intent metadata
    const bookingId = paymentIntent.metadata?.bookingId;
    if (!bookingId) {
      return res.status(400).json({ message: 'Booking information not found in payment data' });
    }
    
    // Get booking details from storage
    const booking = await storage.getBookingById(parseInt(bookingId, 10));
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    if (booking.userId !== req.user?.id) {
      return res.status(403).json({ message: 'You do not have permission to view this booking' });
    }
    
    // Get service details based on booking type
    let serviceName = '';
    let serviceAddress = '';
    let serviceLocation = '';
    let vendorName = '';
    
    if (booking.serviceType === 'hotel') {
      const hotel = await storage.getHotelById(booking.serviceId);
      if (hotel) {
        serviceName = hotel.name;
        serviceAddress = hotel.address;
        serviceLocation = `${hotel.city}, ${hotel.country}`;
        
        // Get vendor name if available
        if (hotel.userId) {
          const vendor = await storage.getUser(hotel.userId);
          if (vendor) {
            vendorName = vendor.name || vendor.username;
          }
        }
      }
    } else if (booking.serviceType === 'car') {
      const car = await storage.getCarById(booking.serviceId);
      if (car) {
        serviceName = `${car.make} ${car.model}`;
        serviceAddress = car.location || '';
        serviceLocation = car.city ? `${car.city}, ${car.country}` : car.country || '';
        
        // Get vendor name if available
        if (car.userId) {
          const vendor = await storage.getUser(car.userId);
          if (vendor) {
            vendorName = vendor.name || vendor.username;
          }
        }
      }
    } else if (booking.serviceType === 'guide') {
      const guide = await storage.getGuideById(booking.serviceId);
      if (guide) {
        serviceName = guide.name;
        // Use appropriate properties instead of location which doesn't exist
        serviceAddress = '';
        serviceLocation = guide.city ? `${guide.city}, ${guide.country}` : guide.country || '';
        
        // Get vendor name if available
        if (guide.userId) {
          const vendor = await storage.getUser(guide.userId);
          if (vendor) {
            vendorName = vendor.name || vendor.username;
          }
        }
      }
    }

    // Make sure we update both payment and booking status when viewing confirmation
    if (paymentIntent.status === 'succeeded') {
      // First ensure payment status is updated
      if (booking.paymentStatus !== 'paid') {
        // Ensure bookingId is properly converted to a number
        const bookingIdNum = parseInt(bookingId, 10);
        if (!isNaN(bookingIdNum)) {
          await storage.updateBookingPaymentStatus(bookingIdNum, 'paid');
          booking.paymentStatus = 'paid';
        }
      }
      
      // Then always ensure booking status is updated to confirmed
      // We check for any pending status, not just 'confirmed'
      if (booking.status !== 'confirmed') {
        // Ensure bookingId is properly converted to a number
        const bookingIdNum = parseInt(bookingId, 10);
        if (!isNaN(bookingIdNum)) {
          await storage.updateBookingStatus(bookingIdNum, 'confirmed');
          booking.status = 'confirmed';
          
          // Only mark room or service as unavailable AFTER successful payment confirmation
          try {
            if (booking.serviceType === 'hotel' && booking.roomIndex !== undefined && booking.roomIndex !== null) {
              // Mark the specific room as unavailable
              await storage.updateRoomAvailability(booking.serviceId, booking.roomIndex, false);
              console.log(`Room index ${booking.roomIndex} in hotel ${booking.serviceId} marked as unavailable after payment confirmation`);
            } else if (booking.serviceType === 'car') {
              // Mark the car as unavailable for the booking period
              await storage.updateCarAvailability(booking.serviceId, false);
              console.log(`Car ${booking.serviceId} marked as unavailable`);
            } else if (booking.serviceType === 'guide') {
              // Mark the guide as booked for this period
              await storage.updateGuideAvailability(booking.serviceId, false);
              console.log(`Guide ${booking.serviceId} marked as unavailable`);
            }
          } catch (error) {
            console.error('Error updating service availability:', error);
          }
        }
      }
    }

    // Return the enhanced booking details
    res.json({
      booking: {
        ...booking,
        serviceName,
        serviceAddress,
        serviceLocation,
        vendorName,
      }
    });
  } catch (error) {
    console.error('Error retrieving confirmation details:', error);
    res.status(500).json({ message: 'Error retrieving booking confirmation' });
  }
});

export function setupPaymentRoutes(storage: any) {
  return router;
}

export default router;