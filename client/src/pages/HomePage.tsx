import React from "react";
import { Link, useLocation } from "wouter";
import { Building2, Utensils, Car, UserRound, Star, Globe, Map } from "lucide-react";
import { useAuth } from "../hooks/use-auth";

const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-purple-600">
                Smart Tour Guide
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative group">
                <button className="text-gray-700 hover:text-purple-600 flex items-center gap-1">
                  Login <span className="text-xs">▼</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-md py-1 z-10 hidden group-hover:block">
                  <Link to="/traveler/login" className="block px-4 py-2 text-sm text-gray-700 hover:bg-purple-100">
                    Traveler Login
                  </Link>
                  <Link to="/vendor/login" className="block px-4 py-2 text-sm text-gray-700 hover:bg-purple-100">
                    Vendor Login
                  </Link>
                  <Link to="/admin/login" className="block px-4 py-2 text-sm text-gray-700 hover:bg-purple-100">
                    Admin Login
                  </Link>
                </div>
              </div>
              <div className="relative group">
                <button className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 flex items-center gap-1">
                  Register <span className="text-xs">▼</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-md py-1 z-10 hidden group-hover:block">
                  <Link to="/traveler/register" className="block px-4 py-2 text-sm text-gray-700 hover:bg-purple-100">
                    Register as Traveler
                  </Link>
                  <Link to="/vendor/register" className="block px-4 py-2 text-sm text-gray-700 hover:bg-purple-100">
                    Register as Vendor
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-purple-600 to-indigo-700 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <div className="pt-10 sm:pt-16 lg:pt-8 lg:pb-14 lg:overflow-hidden">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="lg:grid lg:grid-cols-2 gap-8">
                  <div>
                    <h1 className="text-4xl font-extrabold text-white sm:text-5xl md:text-6xl">
                      <span className="block">Discover Your</span>
                      <span className="block text-yellow-400">Next Adventure</span>
                    </h1>
                    <p className="mt-3 text-base text-indigo-200 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                      Find and book amazing hotels, restaurants, cars, and tour guides for your perfect trip.
                    </p>
                    <div className="mt-8 sm:flex">
                      <div className="rounded-md shadow">
                        <Link
                          to="/traveler/register"
                          className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-purple-600 bg-white hover:bg-gray-50 md:py-4 md:text-lg md:px-10"
                        >
                          Start Exploring
                        </Link>
                      </div>
                      <div className="mt-3 sm:mt-0 sm:ml-3">
                        <Link
                          to="/vendor/register"
                          className="w-full flex items-center justify-center px-8 py-3 border border-white text-base font-medium rounded-md text-white hover:bg-purple-800 md:py-4 md:text-lg md:px-10"
                        >
                          Continue as Vendor
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
          <img
            className="h-56 w-full object-cover sm:h-72 md:h-96 lg:w-full lg:h-full"
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
            alt="Tourism"
          />
        </div>
      </div>

      {/* Admin Access Banner (Temporary) */}
      <div className="bg-amber-50 border-y border-amber-200">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap">
            <div className="w-0 flex-1 flex items-center">
              <span className="flex p-2 rounded-lg bg-amber-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </span>
              <p className="ml-3 font-medium text-amber-700 truncate">
                <span className="md:hidden">Admin access shortcuts available</span>
                <span className="hidden md:inline">Quick access to admin dashboard is available for testing</span>
              </p>
            </div>
            <div className="order-3 mt-2 flex-shrink-0 w-full sm:order-2 sm:mt-0 sm:w-auto">
              <a
                href="/admin/direct-access"
                className="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-amber-600 bg-white hover:bg-amber-50"
              >
                Direct Admin Access
              </a>
            </div>
            <div className="order-2 flex-shrink-0 sm:order-3 sm:ml-3">
              <a
                href="/admin/login"
                className="flex items-center justify-center ml-2 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700"
              >
                Admin Login
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-purple-600 font-semibold tracking-wide uppercase">Features</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need for the perfect trip
            </p>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 lg:mx-auto">
              Discover and book the best travel experiences with our comprehensive platform.
            </p>
          </div>

          <div className="mt-10">
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-purple-600 text-white">
                    <Building2 size={24} />
                  </div>
                  <h3 className="mt-5 text-lg leading-6 font-medium text-gray-900">Premium Hotels</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Find and book the best hotels for your stay.
                  </p>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-purple-600 text-white">
                    <Utensils size={24} />
                  </div>
                  <h3 className="mt-5 text-lg leading-6 font-medium text-gray-900">Local Restaurants</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Explore local cuisines and dining experiences.
                  </p>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-purple-600 text-white">
                    <Car size={24} />
                  </div>
                  <h3 className="mt-5 text-lg leading-6 font-medium text-gray-900">Car Rentals</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Rent vehicles for convenient travel.
                  </p>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-purple-600 text-white">
                    <UserRound size={24} />
                  </div>
                  <h3 className="mt-5 text-lg leading-6 font-medium text-gray-900">Expert Guides</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Book knowledgeable local tour guides.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Latest Blog Posts Section */}
      <div className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center mb-10">
            <h2 className="text-base text-purple-600 font-semibold tracking-wide uppercase">Travel Insights</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Latest From Our Blog
            </p>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 lg:mx-auto">
              Discover travel tips, destination guides, and expert advice for your next adventure.
            </p>
          </div>
          
          <div className="mt-8">
            {/* Import the BlogPost component to display featured blog posts */}
            <div className="mb-6 container px-4 sm:px-6 lg:px-8 mx-auto">
              <React.Suspense fallback={
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
                  <p className="mt-2 text-gray-600">Loading blog posts...</p>
                </div>
              }>
                {React.createElement(require('./user/BlogPost').default)}
              </React.Suspense>
            </div>
            
            <div className="text-center mt-8">
              <Link
                to="/blog"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700"
              >
                View All Blog Posts
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8">
          <div className="xl:grid xl:grid-cols-3 xl:gap-8">
            <div className="space-y-8 xl:col-span-1">
              <h3 className="text-xl font-bold text-white">Smart Tour Guide</h3>
              <p className="text-gray-400 text-base">
                Your complete travel companion for discovering and booking amazing experiences.
              </p>
            </div>
            <div className="mt-12 grid grid-cols-2 gap-8 xl:mt-0 xl:col-span-2">
              <div className="md:grid md:grid-cols-2 md:gap-8">
                <div>
                  <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase">
                    Explore
                  </h3>
                  <ul className="mt-4 space-y-4">
                    <li>
                      <Link
                        to="/hotels"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        Hotels
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/restaurants"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        Restaurants
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/cars"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        Car Rental
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/guides"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        Tour Guides
                      </Link>
                    </li>
                  </ul>
                </div>
                <div className="mt-12 md:mt-0">
                  <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase">
                    Support
                  </h3>
                  <ul className="mt-4 space-y-4">
                    <li>
                      <Link
                        to="/help"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        Help Center
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/contact"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        Contact Us
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="md:grid md:grid-cols-2 md:gap-8">
                <div>
                  <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase">
                    Company
                  </h3>
                  <ul className="mt-4 space-y-4">
                    <li>
                      <Link
                        to="/about"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        About
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/vendor/register"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        Become a Vendor
                      </Link>
                    </li>
                  </ul>
                </div>
                <div className="mt-12 md:mt-0">
                  <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase">
                    Legal
                  </h3>
                  <ul className="mt-4 space-y-4">
                    <li>
                      <Link
                        to="/privacy"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        Privacy Policy
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/terms"
                        className="text-base text-gray-400 hover:text-white"
                      >
                        Terms of Service
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-12 border-t border-gray-700 pt-8">
            <p className="text-base text-gray-400 xl:text-center">
              &copy; {new Date().getFullYear()} Smart Tour Guide. All rights
              reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;