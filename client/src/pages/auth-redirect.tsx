import React, { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '../hooks/use-auth';
import { Loader2 } from 'lucide-react';

const AuthRedirectPage: React.FC = () => {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  // Only redirect authenticated users based on their type
  useEffect(() => {
    if (user) {
      // If user is already logged in, redirect based on type
      if (user.user_type === 'vendor') {
        setLocation('/dashboard');
      } else {
        setLocation('/');
      }
    }
    // Don't automatically redirect unauthenticated users
  }, [user, setLocation]);
  
  // If user is not authenticated, render auth options
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-3xl font-bold mb-8">Sign in to WanderScope</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl w-full">
          <div 
            className="border rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setLocation('/traveler-auth')}
          >
            <h2 className="text-xl font-semibold mb-4">Traveler</h2>
            <p className="text-gray-600 mb-4">
              Find and book hotels, restaurants, cars, and tour guides. Create travel plans and explore new destinations.
            </p>
            <button 
              className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Sign in as Traveler
            </button>
          </div>
          
          <div 
            className="border rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setLocation('/vendor-auth')}
          >
            <h2 className="text-xl font-semibold mb-4">Service Provider</h2>
            <p className="text-gray-600 mb-4">
              List your hotel, restaurant, car rental, or tour guide services. Manage bookings and interact with travelers.
            </p>
            <button 
              className="w-full bg-emerald-600 text-white py-2 rounded-md hover:bg-emerald-700 transition-colors"
            >
              Sign in as Service Provider
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  // Loading state while checking authentication
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-gray-600">Checking authentication status...</p>
      </div>
    </div>
  );
};

export default AuthRedirectPage;