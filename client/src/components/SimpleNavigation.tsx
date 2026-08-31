import React from 'react';
import { Link, useLocation } from 'wouter';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';

const SimpleNavigation: React.FC = () => {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();
  
  const handleLogout = () => {
    logoutMutation.mutate(undefined);
  };
  
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-semibold text-sky-950">
              Explore Gilgit Baltistan
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link href="/" className={`px-3 py-2 text-sm font-medium ${location === '/' ? 'text-sky-600' : 'text-sky-950 hover:text-sky-700'}`}>
              Home
            </Link>
            <Link href="/destinations" className={`px-3 py-2 text-sm font-medium ${location === '/destinations' ? 'text-sky-600' : 'text-sky-950 hover:text-sky-700'}`}>
              Destinations
            </Link>
            <Link href="/services" className={`px-3 py-2 text-sm font-medium ${location.includes('/services') ? 'text-sky-600' : 'text-sky-950 hover:text-sky-700'}`}>
              Services
            </Link>
            <Link href="/blog" className={`px-3 py-2 text-sm font-medium ${location === '/blog' ? 'text-sky-600' : 'text-sky-950 hover:text-sky-700'}`}>
              Blog Posts
            </Link>
            <Link href="/contact" className={`px-3 py-2 text-sm font-medium ${location === '/contact' ? 'text-sky-600' : 'text-sky-950 hover:text-sky-700'}`}>
              Contact us
            </Link>
            
            {user ? (
              <div className="flex items-center space-x-2">
                <Link href="/profile">
                  <Button variant="default" className="bg-sky-950 hover:bg-sky-900">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Button>
                </Link>
                <Button variant="outline" className="border-sky-950 text-sky-950 hover:bg-sky-950 hover:text-white" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link href="/login">
                  <Button variant="outline" className="border-sky-950 text-sky-950 hover:bg-sky-950 hover:text-white">
                    Log In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button variant="default" className="bg-sky-950 hover:bg-sky-900">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default SimpleNavigation;