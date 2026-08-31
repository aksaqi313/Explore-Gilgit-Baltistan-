import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '../hooks/use-auth';
import { 
  Home, 
  Building2, 
  Utensils, 
  Car, 
  UserRound, 
  LogOut, 
  User,
  Bell,
  Calendar,
  Star,
  Menu,
  X,
  Briefcase
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMediaQuery } from '../hooks/use-media-query';

const Sidebar: React.FC = () => {
  const [location, navigate] = useLocation();
  const { logoutMutation } = useAuth();
  const { toast } = useToast();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [isOpen, setIsOpen] = useState(!isMobile);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    // Close sidebar on mobile when route changes
    if (isMobile) {
      setIsOpen(false);
    }
  }, [location, isMobile]);

  // Update isOpen when screen size changes
  useEffect(() => {
    if (!isMobile) {
      setIsOpen(true);
    }
  }, [isMobile]);

  const isActive = (path: string) => {
    return location === path || (path !== '/' && location.startsWith(`${path}/`));
  };

  const menuItems = [
    { path: '/dashboard', icon: <Home size={20} />, label: 'Dashboard' },
    { path: '/dashboard/hotels', icon: <Building2 size={20} />, label: 'Hotels' },
    { path: '/dashboard/restaurants', icon: <Utensils size={20} />, label: 'Restaurants' },
    { path: '/dashboard/cars', icon: <Car size={20} />, label: 'Cars' },
    { path: '/dashboard/guides', icon: <UserRound size={20} />, label: 'Tour Guides' },
    { path: '/dashboard/travel-packages', icon: <Briefcase size={20} />, label: 'Travel Packages' },
    { path: '/dashboard/bookings', icon: <Calendar size={20} />, label: 'Bookings' },
    { path: '/dashboard/reviews', icon: <Star size={20} />, label: 'Reviews' },
    { path: '/dashboard/profile', icon: <User size={20} />, label: 'Profile' },
  ];

  return (
    <>
      {/* Mobile menu button */}
      {isMobile && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="fixed top-4 left-4 z-50 p-2 rounded-md bg-gray-800 text-white"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      )}

      {/* Sidebar backdrop for mobile */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full bg-gray-800 text-white flex flex-col transition-all duration-300 ease-in-out z-50
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          ${isCollapsed ? 'w-20' : 'w-64'}
          ${isMobile ? 'w-64' : ''}`}
      >
        <div className="p-5 border-b border-gray-700 flex items-center justify-between">
          {!isCollapsed && (
            <div>
              <h1 className="text-xl font-bold">Smart Tour Guide</h1>
              <p className="text-gray-400 text-sm">Vendor Dashboard</p>
            </div>
          )}
          {!isMobile && (
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 rounded-lg hover:bg-gray-700"
            >
              {isCollapsed ? <Menu size={20} /> : <X size={20} />}
            </button>
          )}
        </div>
        
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center p-3 rounded-lg transition-colors ${
                    isActive(item.path)
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                  onClick={() => isMobile && setIsOpen(false)}
                >
                  {item.icon}
                  {!isCollapsed && <span className="ml-3">{item.label}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        
        <div className="p-4 border-t border-gray-700">
          <button
            onClick={() => {
              logoutMutation.mutate(undefined, {
                onSuccess: () => {
                  toast({
                    title: "Logged out successfully",
                    description: "You have been logged out of your account",
                  });
                }
              });
            }}
            className="flex items-center p-3 w-full text-left rounded-lg text-gray-300 hover:bg-gray-700 transition-colors"
            disabled={logoutMutation.isPending}
          >
            {logoutMutation.isPending ? (
              <>
                <div className="animate-spin mr-2 h-4 w-4 border-t-2 border-blue-500 border-r-2 rounded-full"></div>
                {!isCollapsed && <span className="ml-3">Logging out...</span>}
              </>
            ) : (
              <>
                <LogOut size={20} />
                {!isCollapsed && <span className="ml-3">Logout</span>}
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
