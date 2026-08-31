import React, { useEffect, useState } from 'react';
import { Link } from 'wouter';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../hooks/use-auth';
import { Building2, Utensils, Car, UserRound, Plus, DollarSign, Calendar, MapPin, Briefcase, Building, CalendarX, BarChart3, LineChart } from 'lucide-react';
import RevenueChart from '../components/RevenueChart';
import axios from '../utils/axios';
import { Card, CardContent } from '../components/ui/card';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/select';

interface DashboardStats {
  counts: {
    hotels: number;
    restaurants: number;
    cars: number;
    guides: number;
    travelPackages: number;
    total: number;
  };
  revenue: {
    hotels: number;
    restaurants: number;
    cars: number;
    guides: number;
    travelPackages: number;
    total: number;
  };
  bookings: {
    hotels: number;
    restaurants: number;
    cars: number;
    guides: number;
    travelPackages: number;
    total: number;
  };
  confirmedBookings: {
    hotels: number;
    restaurants: number;
    cars: number;
    guides: number;
    packages: number;
    total: number;
  };
  hasConfirmedBookings?: boolean;
  hasBookings?: boolean;
  hasRevenue?: boolean;
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    counts: {
      hotels: 0,
      restaurants: 0,
      cars: 0,
      guides: 0,
      travelPackages: 0,
      total: 0
    },
    revenue: {
      hotels: 0,
      restaurants: 0,
      cars: 0,
      guides: 0,
      travelPackages: 0,
      total: 0
    },
    bookings: {
      hotels: 0,
      restaurants: 0,
      cars: 0,
      guides: 0,
      travelPackages: 0,
      total: 0
    },
    confirmedBookings: {
      hotels: 0,
      restaurants: 0,
      cars: 0,
      guides: 0,
      packages: 0,
      total: 0
    },
    hasBookings: false,
    hasConfirmedBookings: false
  });
  const [loading, setLoading] = useState(true);
  const [revenueTimeframe, setRevenueTimeframe] = useState('month');
  const [showConfirmedOnly, setShowConfirmedOnly] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);

  const fetchStats = async () => {
    if (!user) return;
    
    // Add debug logging
    console.log("Current user:", user);
    console.log("Fetching stats with vendorId:", user.id);
    
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/stats?timeframe=${revenueTimeframe}&confirmedOnly=${showConfirmedOnly}&vendorId=${user.id}`);
      
      // Debug log the data
      console.log("Stats data received:", data);
      console.log("Confirmed bookings:", data.confirmedBookings);
      
      setStats(data);
      
      // Only set chart data if we have actual revenue data
      if (data.revenueChart && Array.isArray(data.revenueChart.labels)) {
        setChartData(data.revenueChart);
      } else {
        // No chart data available
        setChartData([]);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [user, revenueTimeframe, showConfirmedOnly]);

  const statCards = [
    {
      title: 'Hotels',
      count: stats.counts.hotels,
      icon: <Building2 size={24} />,
      color: 'bg-blue-500',
      link: '/dashboard/hotels'
    },
    {
      title: 'Restaurants',
      count: stats.counts.restaurants,
      icon: <Utensils size={24} />,
      color: 'bg-green-500',
      link: '/dashboard/restaurants'
    },
    {
      title: 'Cars',
      count: stats.counts.cars,
      icon: <Car size={24} />,
      color: 'bg-yellow-500',
      link: '/dashboard/cars'
    },
    {
      title: 'Tour Guides',
      count: stats.counts.guides,
      icon: <UserRound size={24} />,
      color: 'bg-purple-500',
      link: '/dashboard/guides'
    },
    {
      title: 'Travel Packages',
      count: stats.counts.travelPackages,
      icon: <Briefcase size={24} />,
      color: 'bg-indigo-500',
      link: '/dashboard/travel-packages'
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* Revenue Overview */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
            <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
              <DollarSign className="mr-2 h-5 w-5 text-green-500" />
              {showConfirmedOnly ? 'Confirmed Bookings Revenue' : 'All Bookings Revenue'}
            </h3>
            <div className="flex space-x-4 items-center">
              <div className="flex items-center">
                <span className="text-sm text-gray-500 mr-2">All</span>
                <button 
                  onClick={() => setShowConfirmedOnly(!showConfirmedOnly)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                    showConfirmedOnly ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      showConfirmedOnly ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="text-sm text-gray-500 ml-2">Confirmed</span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setRevenueTimeframe('week')}
                  className={`px-3 py-1 text-sm rounded-md ${
                    revenueTimeframe === 'week'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  Week
                </button>
                <button
                  onClick={() => setRevenueTimeframe('month')}
                  className={`px-3 py-1 text-sm rounded-md ${
                    revenueTimeframe === 'month'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  Month
                </button>
                <button
                  onClick={() => setRevenueTimeframe('year')}
                  className={`px-3 py-1 text-sm rounded-md ${
                    revenueTimeframe === 'year'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  Year
                </button>
              </div>
            </div>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <div className="text-3xl font-bold text-gray-900 mb-4">
              {loading ? (
                <div className="h-8 w-48 bg-gray-200 rounded animate-pulse"></div>
              ) : (
                <>
                  {stats.hasRevenue || (stats.revenue && stats.revenue.total > 0) ? (
                    formatCurrency(stats.revenue.total)
                  ) : (
                    <div className="text-base text-amber-600 flex items-center">
                      <CalendarX className="mr-2 h-5 w-5" />
                      No confirmed bookings found
                    </div>
                  )}
                </>
              )}
            </div>
            {(stats.hasRevenue || (stats.revenue && stats.revenue.total > 0)) || loading ? (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Building2 className="h-5 w-5 text-blue-500 mr-2" />
                      <span className="text-sm font-medium text-gray-500">Hotels</span>
                    </div>
                    <span className="text-sm font-medium text-blue-600">
                      {loading ? (
                        <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                      ) : (
                        formatCurrency(stats.revenue.hotels)
                      )}
                    </span>
                  </div>
                  <div className="mt-2 w-full bg-blue-100 rounded-full h-2.5">
                    <div 
                      className="bg-blue-500 h-2.5 rounded-full" 
                      style={{ width: `${stats.revenue.total > 0 ? (stats.revenue.hotels / stats.revenue.total) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Utensils className="h-5 w-5 text-green-500 mr-2" />
                      <span className="text-sm font-medium text-gray-500">Restaurants</span>
                    </div>
                    <span className="text-sm font-medium text-green-600">
                      {loading ? (
                        <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                      ) : (
                        formatCurrency(stats.revenue.restaurants)
                      )}
                    </span>
                  </div>
                  <div className="mt-2 w-full bg-green-100 rounded-full h-2.5">
                    <div 
                      className="bg-green-500 h-2.5 rounded-full" 
                      style={{ width: `${stats.revenue.total > 0 ? (stats.revenue.restaurants / stats.revenue.total) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Car className="h-5 w-5 text-yellow-500 mr-2" />
                      <span className="text-sm font-medium text-gray-500">Cars</span>
                    </div>
                    <span className="text-sm font-medium text-yellow-600">
                      {loading ? (
                        <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                      ) : (
                        formatCurrency(stats.revenue.cars)
                      )}
                    </span>
                  </div>
                  <div className="mt-2 w-full bg-yellow-100 rounded-full h-2.5">
                    <div 
                      className="bg-yellow-500 h-2.5 rounded-full" 
                      style={{ width: `${stats.revenue.total > 0 ? (stats.revenue.cars / stats.revenue.total) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <UserRound className="h-5 w-5 text-purple-500 mr-2" />
                      <span className="text-sm font-medium text-gray-500">Tour Guides</span>
                    </div>
                    <span className="text-sm font-medium text-purple-600">
                      {loading ? (
                        <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                      ) : (
                        formatCurrency(stats.revenue.guides)
                      )}
                    </span>
                  </div>
                  <div className="mt-2 w-full bg-purple-100 rounded-full h-2.5">
                    <div 
                      className="bg-purple-500 h-2.5 rounded-full" 
                      style={{ width: `${stats.revenue.total > 0 ? (stats.revenue.guides / stats.revenue.total) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Briefcase className="h-5 w-5 text-indigo-500 mr-2" />
                      <span className="text-sm font-medium text-gray-500">Travel Packages</span>
                    </div>
                    <span className="text-sm font-medium text-indigo-600">
                      {loading ? (
                        <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                      ) : (
                        formatCurrency(stats.revenue.travelPackages || 0)
                      )}
                    </span>
                  </div>
                  <div className="mt-2 w-full bg-indigo-100 rounded-full h-2.5">
                    <div 
                      className="bg-indigo-500 h-2.5 rounded-full" 
                      style={{ width: `${stats.revenue.total > 0 ? ((stats.revenue.travelPackages || 0) / stats.revenue.total) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 p-4 rounded-lg text-center">
                <p className="text-amber-800">
                  Revenue details will appear here once you have confirmed bookings.
                  Check your <Link to="/dashboard/bookings" className="text-blue-600 hover:underline">Bookings</Link> section to confirm any pending bookings.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Revenue Chart Section */}
        {loading ? (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {showConfirmedOnly ? 'Confirmed Revenue Comparison' : 'Revenue Comparison'}
              </h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="h-64 bg-gray-100 rounded animate-pulse flex items-center justify-center">
                <span className="text-gray-400">Loading chart data...</span>
              </div>
            </div>
          </div>
        ) : !(stats.hasRevenue || (stats.revenue && stats.revenue.total > 0)) ? (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {showConfirmedOnly ? 'Confirmed Revenue Comparison' : 'Revenue Comparison'}
              </h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="h-64 flex items-center justify-center bg-gray-50">
                <div className="text-center p-6">
                  <BarChart3 className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <h3 className="text-lg font-medium text-gray-700 mb-1">No Confirmed Bookings</h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Revenue chart will be displayed here once you have confirmed bookings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : chartData.length === 0 ? (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {showConfirmedOnly ? 'Confirmed Revenue Comparison' : 'Revenue Comparison'}
              </h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="h-64 flex items-center justify-center bg-gray-50">
                <div className="text-center p-6">
                  <LineChart className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <h3 className="text-lg font-medium text-gray-700 mb-1">Insufficient Data for Chart</h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    You have bookings, but not enough data points to generate a meaningful chart for the selected time period.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {showConfirmedOnly ? 'Confirmed Revenue Comparison' : 'Revenue Comparison'}
              </h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <RevenueChart data={chartData} />
            </div>
          </div>
        )}

        {/* Booking Stats */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
              <Calendar className="mr-2 h-5 w-5 text-blue-500" />
              Confirmed Booking Statistics
            </h3>
          </div>
          <div className="px-4 py-5 sm:p-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {Array(6).fill(0).map((_, i) => (
                  <div key={i} className="bg-gray-50 p-4 rounded-lg">
                    <div className="animate-pulse flex flex-col items-center">
                      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-8 w-16 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : !stats.confirmedBookings ? (
              <div className="bg-amber-50 p-4 rounded-lg text-center">
                <p className="text-amber-800">
                  Unable to load confirmed booking statistics. Please refresh the page or try again later.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-medium text-gray-500">Confirmed Bookings</span>
                    <span className="text-2xl font-bold text-gray-900 mt-1">
                      {stats.confirmedBookings?.total || 0}
                    </span>
                  </div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-medium text-gray-500">Hotel Bookings</span>
                    <span className="text-2xl font-bold text-blue-600 mt-1">
                      {stats.confirmedBookings?.hotels || 0}
                    </span>
                  </div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-medium text-gray-500">Restaurant Bookings</span>
                    <span className="text-2xl font-bold text-green-600 mt-1">
                      {stats.confirmedBookings?.restaurants || 0}
                    </span>
                  </div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-medium text-gray-500">Car Rentals</span>
                    <span className="text-2xl font-bold text-yellow-600 mt-1">
                      {stats.confirmedBookings?.cars || 0}
                    </span>
                  </div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-medium text-gray-500">Guide Bookings</span>
                    <span className="text-2xl font-bold text-purple-600 mt-1">
                      {stats.confirmedBookings?.guides || 0}
                    </span>
                  </div>
                </div>
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-medium text-gray-500">Package Bookings</span>
                    <span className="text-2xl font-bold text-indigo-600 mt-1">
                      {stats.confirmedBookings?.packages || 0}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Hotel Card */}
          <div className="bg-white shadow rounded-lg overflow-hidden transform transition hover:shadow-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                  <Building2 className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5">
                  <h4 className="text-lg font-medium text-gray-900">Hotels</h4>
                  <p className="text-base text-gray-500">{stats.counts.hotels} active listings</p>
                </div>
              </div>
              <div className="mt-4">
                <Link to="/dashboard/hotels" className="text-blue-600 hover:text-blue-800 flex items-center text-sm font-medium">
                  Manage Hotels
                  <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          {/* Restaurant Card */}
          <div className="bg-white shadow rounded-lg overflow-hidden transform transition hover:shadow-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                  <Utensils className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5">
                  <h4 className="text-lg font-medium text-gray-900">Restaurants</h4>
                  <p className="text-base text-gray-500">{stats.counts.restaurants} active listings</p>
                </div>
              </div>
              <div className="mt-4">
                <Link to="/dashboard/restaurants" className="text-green-600 hover:text-green-800 flex items-center text-sm font-medium">
                  Manage Restaurants
                  <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          {/* Car Card */}
          <div className="bg-white shadow rounded-lg overflow-hidden transform transition hover:shadow-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                  <Car className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5">
                  <h4 className="text-lg font-medium text-gray-900">Cars</h4>
                  <p className="text-base text-gray-500">{stats.counts.cars} active listings</p>
                </div>
              </div>
              <div className="mt-4">
                <Link to="/dashboard/cars" className="text-yellow-600 hover:text-yellow-800 flex items-center text-sm font-medium">
                  Manage Cars
                  <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          {/* Guide Card */}
          <div className="bg-white shadow rounded-lg overflow-hidden transform transition hover:shadow-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                  <UserRound className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5">
                  <h4 className="text-lg font-medium text-gray-900">Tour Guides</h4>
                  <p className="text-base text-gray-500">{stats.counts.guides} active listings</p>
                </div>
              </div>
              <div className="mt-4">
                <Link to="/dashboard/guides" className="text-purple-600 hover:text-purple-800 flex items-center text-sm font-medium">
                  Manage Guides
                  <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          {/* Travel Packages Card */}
          <div className="bg-white shadow rounded-lg overflow-hidden transform transition hover:shadow-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                  <Briefcase className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5">
                  <h4 className="text-lg font-medium text-gray-900">Travel Packages</h4>
                  <p className="text-base text-gray-500">{stats.counts.travelPackages} active listings</p>
                </div>
              </div>
              <div className="mt-4">
                <Link to="/dashboard/travel-packages" className="text-indigo-600 hover:text-indigo-800 flex items-center text-sm font-medium">
                  Manage Travel Packages
                  <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
