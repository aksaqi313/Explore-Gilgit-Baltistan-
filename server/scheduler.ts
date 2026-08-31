import { IStorage } from './storage';
import { Booking } from '@shared/schema';

/**
 * Scheduler class to handle time-based tasks like checking booking end dates
 * and restoring availability of services when bookings end
 */
export class Scheduler {
  private storage: IStorage;
  private checkInterval: NodeJS.Timeout | null = null;
  private readonly INTERVAL_TIME = 60 * 60 * 1000; // Check every hour
  
  /**
   * Initialize a new scheduler
   * @param storage The storage instance to use for database operations
   */
  constructor(storage: IStorage) {
    this.storage = storage;
  }
  
  /**
   * Start the scheduler to run periodic checks
   */
  start(): void {
    console.log(`Starting availability scheduler with check interval of ${this.INTERVAL_TIME / 1000 / 60} minutes`);
    
    // Run an initial check immediately
    this.checkCompletedBookings().catch(error => {
      console.error('Error during initial booking completion check:', error);
    });
    
    // Set up recurring interval
    this.checkInterval = setInterval(() => {
      this.checkCompletedBookings().catch(error => {
        console.error('Error during scheduled booking completion check:', error);
      });
    }, this.INTERVAL_TIME);
  }
  
  /**
   * Stop the scheduler
   */
  stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
      console.log('Availability scheduler stopped');
    }
  }
  
  /**
   * Check for bookings that have ended and restore service availability
   */
  private async checkCompletedBookings(): Promise<void> {
    console.log('Running scheduled check for completed bookings...');
    
    try {
      // Get all completed bookings (confirmed, paid, and end date has passed)
      const completedBookings = await this.storage.getCompletedBookings();
      
      if (completedBookings.length === 0) {
        console.log('No completed bookings to process');
        return;
      }
      
      console.log(`Found ${completedBookings.length} completed bookings to process`);
      
      // Process each completed booking
      for (const booking of completedBookings) {
        await this.processCompletedBooking(booking);
      }
      
      console.log('Completed bookings check finished');
    } catch (error) {
      console.error('Error checking completed bookings:', error);
    }
  }
  
  /**
   * Process a single completed booking
   */
  private async processCompletedBooking(booking: Booking): Promise<void> {
    try {
      console.log(`Processing completed booking #${booking.id} for ${booking.serviceType} #${booking.serviceId}`);
      
      // Restore service availability if appropriate
      await this.restoreServiceAvailability(booking);
      
      // We don't need to update the booking status as it's already confirmed
      // This just handles the service availability restoration
    } catch (error) {
      console.error(`Error processing completed booking #${booking.id}:`, error);
    }
  }
  
  /**
   * Restore service availability based on booking details
   */
  private async restoreServiceAvailability(booking: Booking): Promise<void> {
    // Check for other active bookings that might be using the same service
    // If there are none, restore availability
    try {
      if (booking.serviceType === 'car') {
        // Check if there are other active car bookings for this car
        const activeCarBookings = await this.storage.getActiveBookingsForService('car', booking.serviceId);
        
        if (activeCarBookings.length === 0) {
          // No other active bookings, restore availability
          await this.storage.updateCarAvailability(booking.serviceId, true);
          console.log(`Restored availability for car #${booking.serviceId} after booking completion`);
        } else {
          console.log(`Car #${booking.serviceId} still has ${activeCarBookings.length} active bookings, not updating availability`);
        }
      } else if (booking.serviceType === 'guide') {
        // Check if there are other active guide bookings for this guide
        const activeGuideBookings = await this.storage.getActiveBookingsForService('guide', booking.serviceId);
        
        if (activeGuideBookings.length === 0) {
          // No other active bookings, restore availability
          await this.storage.updateGuideAvailability(booking.serviceId, true);
          console.log(`Restored availability for guide #${booking.serviceId} after booking completion`);
        } else {
          console.log(`Guide #${booking.serviceId} still has ${activeGuideBookings.length} active bookings, not updating availability`);
        }
      } else if (booking.serviceType === 'hotel' && booking.roomIndex !== undefined && booking.roomIndex !== null) {
        // Check if there are other active bookings for this specific room
        const activeRoomBookings = await this.storage.getActiveBookingsForService('hotel', booking.serviceId);
        
        // Filter to only bookings for this specific room
        const activeRoomIndexBookings = activeRoomBookings.filter(b => 
          b.roomIndex === booking.roomIndex
        );
        
        if (activeRoomIndexBookings.length === 0) {
          // No other active bookings for this room, restore availability
          await this.storage.updateRoomAvailability(booking.serviceId, booking.roomIndex, true);
          console.log(`Restored availability for room #${booking.roomIndex} in hotel #${booking.serviceId} after booking completion`);
        } else {
          console.log(`Room #${booking.roomIndex} in hotel #${booking.serviceId} still has ${activeRoomIndexBookings.length} active bookings, not updating availability`);
        }
      }
    } catch (error) {
      console.error(`Error restoring availability for ${booking.serviceType} #${booking.serviceId}:`, error);
    }
  }
}