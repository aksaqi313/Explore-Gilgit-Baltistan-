"use client";
import { useState, useEffect } from "react";
import {
  LogIn,
  UserPlus,
  Menu,
  X,
  LogOut,
  User,
  ChevronDown,
  Building2,
  Utensils,
  Car,
  UserRound,
  Briefcase,
  MessageSquare,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface NavItemProps {
  text: string;
  to: string;
  onClick?: () => void;
}

const NavItem = ({ text, to, onClick }: NavItemProps) => (
  <Link
    href={to}
    onClick={onClick}
    className="px-3 py-2 text-white hover:text-sky-100 transition-colors"
  >
    {text}
  </Link>
);

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);
  const [isMobileServicesOpen, setIsMobileServicesOpen] = useState(false);
  const { user, logoutMutation } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleProfileMenu = () => setShowProfileMenu(!showProfileMenu);
  const toggleServicesDropdown = () =>
    setIsServicesDropdownOpen(!isServicesDropdownOpen);
  const toggleMobileServices = () =>
    setIsMobileServicesOpen(!isMobileServicesOpen);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast({
          title: "Logged out successfully",
          description: "You have been logged out of your account",
        });
        // Let the logout mutation handle redirection
      },
      onError: (error) => {
        toast({
          title: "Logout failed",
          description: "Something went wrong. Please try again.",
          variant: "destructive",
        });
      },
    });
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Check if click is outside the dropdowns
      if (isServicesDropdownOpen && !target.closest(".services-dropdown")) {
        setIsServicesDropdownOpen(false);
      }
      if (showProfileMenu && !target.closest(".profile-dropdown")) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isServicesDropdownOpen, showProfileMenu]);

  const handleProfileClick = () => {
    // Always navigate to the main profile page to ensure consistent behavior
    setLocation("/profile");
  };

  return (
    <div>
      <div style={{ marginTop: "20px" }}></div>

      <nav className="bg-[#107373] shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0 cursor-pointer">
              <Link href="/" className="text-2xl font-semibold text-white">
                Explore Gilgit Baltistan
              </Link>
            </div>

            {/* Desktop menu */}
            <div className="hidden md:flex md:items-center md:space-x-4">
              <NavItem text="Home" to="/" />
              <NavItem text="Destinations" to="/destinations" />

              {/* Services dropdown */}
              <div className="relative services-dropdown">
                <button
                  className="flex items-center px-3 py-2 text-white hover:text-sky-100 transition-colors"
                  onClick={toggleServicesDropdown}
                >
                  <span>Services</span>
                  <ChevronDown
                    className={`ml-1 h-4 w-4 transition-transform ${isServicesDropdownOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Services dropdown menu */}
                {isServicesDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50 py-1 services-dropdown">
                    <Link
                      to="/hotels"
                      className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                      onClick={() => setIsServicesDropdownOpen(false)}
                    >
                      <Building2 className="h-4 w-4 mr-2" /> Hotels
                    </Link>
                    <Link
                      to="/restaurants"
                      className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                      onClick={() => setIsServicesDropdownOpen(false)}
                    >
                      <Utensils className="h-4 w-4 mr-2" /> Restaurants
                    </Link>
                    <Link
                      to="/cars"
                      className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                      onClick={() => setIsServicesDropdownOpen(false)}
                    >
                      <Car className="h-4 w-4 mr-2" /> Cars
                    </Link>
                    <Link
                      to="/guides"
                      className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                      onClick={() => setIsServicesDropdownOpen(false)}
                    >
                      <UserRound className="h-4 w-4 mr-2" /> Tour Guides
                    </Link>
                    <Link
                      to="/travel-packages"
                      className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                      onClick={() => setIsServicesDropdownOpen(false)}
                    >
                      <Briefcase className="h-4 w-4 mr-2" /> Travel Packages
                    </Link>
                  </div>
                )}
              </div>

              <NavItem text="Blog Posts" to="/blog" />
              <NavItem text="SMS-Weather" to="/sms-weather" />
              <div className="flex items-center gap-1 text-white">
                <MessageSquare className="h-4 w-4" />
                <NavItem text="Assistant" to="/assistant" />
              </div>

              {user ? (
                <div className="relative profile-dropdown">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <button
                        onClick={handleProfileClick}
                        className="flex items-center gap-2 px-4 py-2 text-white rounded-md bg-sky-950 hover:bg-sky-900 transition-colors"
                      >
                        <User size={18} />
                        Profile
                      </button>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 text-sky-950 rounded-md border border-sky-950 hover:bg-sky-950 hover:text-white transition-colors"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <Link
                    href="/traveler-auth"
                    className="flex items-center gap-2 px-4 py-2 text-sky-950 rounded-md border border-sky-950 hover:bg-sky-950 hover:text-white transition-colors"
                  >
                    <LogIn size={18} />
                    Log In
                  </Link>
                  <Link
                    href="/traveler-auth"
                    className="flex items-center gap-2 px-4 py-2 text-white rounded-md bg-sky-950 hover:bg-sky-900 transition-colors"
                  >
                    <UserPlus size={18} />
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={toggleMenu}
                className="inline-flex items-center justify-center p-2 rounded-md text-white hover:text-sky-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-100"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <NavItem text="Home" to="/" onClick={toggleMenu} />
              <NavItem
                text="Destinations"
                to="/destinations"
                onClick={toggleMenu}
              />

              {/* Mobile Services Toggle Button */}
              <div className="flex items-center justify-between px-3 py-2 text-white hover:text-sky-100">
                <button
                  className="flex items-center w-full text-left"
                  onClick={toggleMobileServices}
                >
                  <span>Services</span>
                  <ChevronDown
                    className={`ml-2 h-4 w-4 transition-transform ${isMobileServicesOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </div>

              {/* Collapsible Mobile Services Section */}
              {isMobileServicesOpen && (
                <div className="pl-4 space-y-1 border-l-2 border-gray-200">
                  <Link
                    to="/hotels"
                    className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                    onClick={toggleMenu}
                  >
                    <Building2 className="h-4 w-4 mr-2" /> Hotels
                  </Link>
                  <Link
                    to="/restaurants"
                    className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                    onClick={toggleMenu}
                  >
                    <Utensils className="h-4 w-4 mr-2" /> Restaurants
                  </Link>
                  <Link
                    to="/cars"
                    className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                    onClick={toggleMenu}
                  >
                    <Car className="h-4 w-4 mr-2" /> Cars
                  </Link>
                  <Link
                    to="/guides"
                    className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                    onClick={toggleMenu}
                  >
                    <UserRound className="h-4 w-4 mr-2" /> Tour Guides
                  </Link>
                  <Link
                    to="/travel-packages"
                    className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-sky-700"
                    onClick={toggleMenu}
                  >
                    <Briefcase className="h-4 w-4 mr-2" /> Travel Packages
                  </Link>
                </div>
              )}

              <NavItem text="Blog Posts" to="/blog" onClick={toggleMenu} />
              <NavItem text="SMS-Weather" to="/sms-weather" onClick={toggleMenu} />
              <div className="flex items-center px-3 py-2 text-white hover:text-sky-100">
                <MessageSquare className="h-4 w-4 mr-2" />
                <NavItem text="Assistant" to="/assistant" onClick={toggleMenu} />
              </div>
            </div>
            <div className="pt-4 pb-3 border-t border-gray-200">
              {user ? (
                <div className="space-y-3 px-2">
                  <button
                    onClick={() => {
                      handleProfileClick();
                      toggleMenu();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sky-950 rounded-md border border-sky-950 hover:bg-sky-950 hover:text-white transition-colors"
                  >
                    <User size={18} />
                    Profile
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      toggleMenu();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-white rounded-md bg-sky-950 hover:bg-sky-900 transition-colors"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="space-y-3 px-2">
                  <Link
                    href="/traveler-auth"
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sky-950 rounded-md border border-sky-950 hover:bg-sky-950 hover:text-white transition-colors"
                    onClick={toggleMenu}
                  >
                    <LogIn size={18} />
                    Log In
                  </Link>
                  <Link
                    href="/traveler-auth"
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-white rounded-md bg-sky-950 hover:bg-sky-900 transition-colors"
                    onClick={toggleMenu}
                  >
                    <UserPlus size={18} />
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}
