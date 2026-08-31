import React from 'react';
import DashboardLayout from '../components/DashboardLayout';
import VendorBookingsList from '../components/VendorBookingsList';

const VendorBookingsPage: React.FC = () => {
  return (
    <DashboardLayout title="Bookings">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Bookings Management</h1>
        <p className="text-muted-foreground">
          View and manage all bookings made for your hotels, restaurants, cars, and guides.
        </p>
        
        <VendorBookingsList />
      </div>
    </DashboardLayout>
  );
};

export default VendorBookingsPage;