import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import MainLayout from '../components/MainLayout';
import { 
  User, Mail, Phone, MapPin, Globe, Building, Save, Camera, Upload,
  Hotel, Car, Map, Utensils, Package, Calendar, DollarSign, ArrowRight, Lock,
  CreditCard, CalendarCheck, Bed, MessageCircle, Award
} from 'lucide-react';
import { useAuth } from '../hooks/use-auth';
import axios from '../utils/axios';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { useQuery } from '@tanstack/react-query';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  name: string;
  userType?: string;
  user_type?: string;
  companyName?: string;
  company_name?: string;
  phone?: string;
  address?: string;
  bio?: string;
  city?: string;
  country?: string;
  is_approved?: boolean;
  is_active?: boolean;
  created_at?: string;
  avatar_url?: string;
}

const ProfilePage: React.FC = () => {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    companyName: '',
    phone: '',
    address: '',
    city: '',
    country: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [changePassword, setChangePassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  
  // New state for avatar upload
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // State for booked services
  const [bookedServices, setBookedServices] = useState<{
    hotels: any[];
    cars: any[];
    guides: any[];
    restaurants: any[];
    packages: any[];
    loading: boolean;
    error: string | null;
  }>({
    hotels: [],
    cars: [],
    guides: [],
    restaurants: [],
    packages: [],
    loading: false,
    error: null
  });

  useEffect(() => {
    fetchUserProfile();
    if (user) {
      fetchUserBookedServices();
    }
  }, [user]);
  
  // Function to fetch user's booked services
  const fetchUserBookedServices = async () => {
    setBookedServices(prev => ({ ...prev, loading: true, error: null }));
    try {
      const { data } = await axios.get('/api/user/booked-services');
      console.log('Booked services data:', data);
      setBookedServices({
        hotels: data.hotels || [],
        cars: data.cars || [],
        guides: data.guides || [],
        restaurants: data.restaurants || [],
        packages: data.packages || [],
        loading: false,
        error: null
      });
    } catch (err) {
      console.error('Error fetching booked services:', err);
      setBookedServices(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to load your booked services. Please try again later.'
      }));
    }
  };

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/me');
      console.log('Profile data received:', data);
      setProfile(data);
      setFormData({
        name: data.name || '',
        username: data.username || '',
        email: data.email || '',
        companyName: data.companyName || data.company_name || '',
        phone: data.phone || '',
        address: data.address || '',
        city: data.city || '',
        country: data.country || ''
      });
      // Set avatar preview if available
      if (data.avatar_url) {
        setAvatarPreview(data.avatar_url);
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setError('Failed to load your profile. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // New function to handle avatar upload
  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match(/image\/(jpeg|png|gif|webp)/)) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file (JPEG, PNG, GIF, or WebP)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setIsUploadingAvatar(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const response = await axios.post('/api/upload-avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      toast({
        title: "Avatar updated",
        description: "Your profile picture has been updated successfully",
      });
      
      // Update profile with new avatar URL
      if (profile) {
        setProfile({
          ...profile,
          avatar_url: response.data.avatar_url,
        });
      }
    } catch (err) {
      console.error('Error uploading avatar:', err);
      toast({
        title: "Upload failed",
        description: "Failed to upload your profile picture. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setSaving(true);
    
    try {
      // Map frontend field names to backend field names
      const apiData = {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        // Use the field name expected by the backend
        companyName: formData.companyName, // Backend route handler expects camelCase
      };
      
      console.log('Sending profile update data:', apiData); // Debug log
      await axios.put('/api/profile', apiData);
      setSuccessMessage('Profile updated successfully!');
      
      // Refresh user data
      fetchUserProfile();
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to update profile. Please check your inputs and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);
    
    // Validate passwords match
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    
    // Validate password strength
    if (passwordData.newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters long.');
      return;
    }
    
    try {
      await axios.put('/api/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      setPasswordSuccess('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err: any) {
      console.error('Error changing password:', err);
      setPasswordError(err.response?.data?.message || 'Failed to change password. Please check your current password and try again.');
    }
  };

  // Determine which layout to use based on user type
  const isVendor = user?.user_type === 'vendor';
  const Layout = isVendor ? DashboardLayout : MainLayout;

  return (
    <Layout title="Profile">
      <div className="space-y-6">
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}
        
        {successMessage && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-green-700">{successMessage}</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Add a clear indicator of which profile you're viewing */}
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-6">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-blue-700">
                You are currently managing your {isVendor ? "vendor" : user?.user_type} profile
              </p>
            </div>
          </div>
        </div>
        
        {/* Avatar Upload Section */}
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
              <Camera className="mr-2 h-5 w-5 text-gray-500" />
              Profile Picture
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Upload a profile picture to personalize your account
            </p>
          </div>
          
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                </div>
                {isUploadingAvatar && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleAvatarUpload}
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {avatarPreview ? 'Change Picture' : 'Upload Picture'}
                </button>
                <p className="mt-2 text-sm text-gray-500">
                  JPG, PNG, GIF or WebP. Max size 5MB.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
              <User className="mr-2 h-5 w-5 text-gray-500" />
              Personal Information
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Update your account details and preferences
            </p>
          </div>
          
          {loading ? (
            <div className="px-4 py-5 sm:p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ) : (
            <div className="px-4 py-5 sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                      Username
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="johndoe"
                        disabled // Username typically cannot be changed
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Username cannot be changed
                    </p>
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="john@example.com"
                        disabled // Email typically requires verification to change
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Contact support to change your email
                    </p>
                  </div>
                  
                  {(profile?.userType === 'vendor' || profile?.user_type === 'vendor') && (
                    <>
                      <div>
                        <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">
                          Company Name
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Building className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="text"
                            id="companyName"
                            name="companyName"
                            value={formData.companyName}
                            onChange={handleChange}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="Your Company Name"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                          Phone Number
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Phone className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="+1 (555) 000-0000"
                          />
                        </div>
                      </div>
                      
                      <div className="sm:col-span-2">
                        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                          Address
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <MapPin className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="text"
                            id="address"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="123 Main St"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                          City
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <MapPin className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="text"
                            id="city"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="New York"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label htmlFor="country" className="block text-sm font-medium text-gray-700">
                          Country
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Globe className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="text"
                            id="country"
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="United States"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>
                
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                      saving ? 'opacity-75 cursor-not-allowed' : ''
                    }`}
                  >
                    {saving ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
        
        {/* Booked Services Section */}
        {!isVendor && (
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
                <CalendarCheck className="mr-2 h-5 w-5 text-gray-500" />
                Your Booked Services
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                View and manage your bookings
              </p>
            </div>
            
            <div className="px-4 py-5 sm:p-6">
              {loading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ) : (
                <div>
                  {!bookedServices ? (
                    <p className="text-gray-500">No booked services found.</p>
                  ) : (
                    <>
                      {/* Hotels */}
                      {bookedServices.hotels && bookedServices.hotels.length > 0 && (
                        <div>
                          <h4 className="text-md font-medium text-gray-900 flex items-center mb-3">
                            <Hotel className="mr-2 h-4 w-4 text-blue-500" />
                            Hotels
                          </h4>
                          <div className="space-y-4">
                            {bookedServices.hotels.map((hotel: any) => (
                              <div key={hotel.bookingId} className="border rounded-md p-4 bg-gray-50">
                                <div className="flex justify-between">
                                  <h5 className="font-medium">{hotel.name}</h5>
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    {hotel.status || 'Confirmed'}
                                  </span>
                                </div>
                                {hotel.description && (
                                  <div className="mt-2 text-xs text-gray-500">{hotel.description.substring(0, 120)}{hotel.description.length > 120 ? '...' : ''}</div>
                                )}
                                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">Check-in:</span> 
                                    {format(new Date(hotel.startDate), 'MMM dd, yyyy')}
                                  </div>
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">Check-out:</span> 
                                    {format(new Date(hotel.endDate), 'MMM dd, yyyy')}
                                  </div>
                                  <div className="flex items-center">
                                    <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                                    {hotel.city}, {hotel.country}
                                  </div>
                                  <div className="flex items-center">
                                    <DollarSign className="h-4 w-4 text-gray-500 mr-1" />
                                    {hotel.amount} PKR
                                  </div>
                                  <div className="flex items-center col-span-2">
                                    <Bed className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">Room:</span> 
                                    <span className="ml-1 font-medium">{hotel.roomDetails?.name || "Unknown Room"}</span>
                                  </div>
                                  {hotel.vendorName && (
                                    <div className="flex items-center col-span-2">
                                      <Hotel className="h-4 w-4 text-blue-500 mr-1" />
                                      <span className="text-gray-500">Hotel:</span> 
                                      <span className="ml-1 font-medium">{hotel.vendorName}</span>
                                    </div>
                                  )}
                                  {hotel.guestCount && (
                                    <div className="flex items-center col-span-2">
                                      <User className="h-4 w-4 text-gray-500 mr-1" />
                                      <span className="text-gray-500">Guests:</span> 
                                      <span className="ml-1 font-medium">{hotel.guestCount}</span>
                                    </div>
                                  )}
                                  {hotel.paymentStatus && (
                                    <div className="flex items-center col-span-2">
                                      <CreditCard className="h-4 w-4 text-green-500 mr-1" />
                                      <span className="text-gray-500">Payment:</span> 
                                      <span className="ml-1 font-medium capitalize">{hotel.paymentStatus}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Cars */}
                      {bookedServices.cars && bookedServices.cars.length > 0 && (
                        <div className="mt-8">
                          <h4 className="text-md font-medium text-gray-900 flex items-center mb-3">
                            <Car className="mr-2 h-4 w-4 text-blue-500" />
                            Cars
                          </h4>
                          <div className="space-y-4">
                            {bookedServices.cars.map((car: any) => (
                              <div key={car.bookingId} className="border rounded-md p-4 bg-gray-50">
                                <div className="flex justify-between">
                                  <h5 className="font-medium">{car.make} {car.model} ({car.year})</h5>
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    {car.status || 'Confirmed'}
                                  </span>
                                </div>
                                {car.description && (
                                  <div className="mt-2 text-xs text-gray-500">{car.description.substring(0, 120)}{car.description.length > 120 ? '...' : ''}</div>
                                )}
                                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">From:</span> 
                                    {format(new Date(car.startDate), 'MMM dd, yyyy')}
                                  </div>
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">To:</span> 
                                    {format(new Date(car.endDate), 'MMM dd, yyyy')}
                                  </div>
                                  <div className="flex items-center">
                                    <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                                    {car.city}, {car.country}
                                  </div>
                                  <div className="flex items-center">
                                    <DollarSign className="h-4 w-4 text-gray-500 mr-1" />
                                    {car.amount} PKR
                                  </div>
                                  {car.vendorName && (
                                    <div className="flex items-center col-span-2">
                                      <Car className="h-4 w-4 text-blue-500 mr-1" />
                                      <span className="text-gray-500">Vendor:</span> 
                                      <span className="ml-1 font-medium">{car.vendorName}</span>
                                    </div>
                                  )}
                                  {car.guestCount && (
                                    <div className="flex items-center col-span-2">
                                      <User className="h-4 w-4 text-gray-500 mr-1" />
                                      <span className="text-gray-500">Passengers:</span> 
                                      <span className="ml-1 font-medium">{car.guestCount}</span>
                                    </div>
                                  )}
                                  {car.paymentStatus && (
                                    <div className="flex items-center col-span-2">
                                      <CreditCard className="h-4 w-4 text-green-500 mr-1" />
                                      <span className="text-gray-500">Payment:</span> 
                                      <span className="ml-1 font-medium capitalize">{car.paymentStatus}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Tour Guides */}
                      {bookedServices.guides && bookedServices.guides.length > 0 && (
                        <div className="mt-8">
                          <h4 className="text-md font-medium text-gray-900 flex items-center mb-3">
                            <Map className="mr-2 h-4 w-4 text-blue-500" />
                            Tour Guides
                          </h4>
                          <div className="space-y-4">
                            {bookedServices.guides.map((guide: any) => (
                              <div key={guide.bookingId} className="border rounded-md p-4 bg-gray-50">
                                <div className="flex justify-between">
                                  <h5 className="font-medium">{guide.name}</h5>
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    {guide.status || 'Confirmed'}
                                  </span>
                                </div>
                                {guide.description && (
                                  <div className="mt-2 text-xs text-gray-500">{guide.description.substring(0, 120)}{guide.description.length > 120 ? '...' : ''}</div>
                                )}
                                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">From:</span> 
                                    {format(new Date(guide.startDate), 'MMM dd, yyyy')}
                                  </div>
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">To:</span> 
                                    {format(new Date(guide.endDate), 'MMM dd, yyyy')}
                                  </div>
                                  <div className="flex items-center">
                                    <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                                    {guide.city}, {guide.country}
                                  </div>
                                  <div className="flex items-center">
                                    <DollarSign className="h-4 w-4 text-gray-500 mr-1" />
                                    {guide.amount} PKR
                                  </div>
                                  {guide.languagesFormatted && (
                                    <div className="flex items-center col-span-2">
                                      <MessageCircle className="h-4 w-4 text-gray-500 mr-1" />
                                      <span className="text-gray-500">Languages:</span> 
                                      <span className="ml-1 font-medium">{guide.languagesFormatted}</span>
                                    </div>
                                  )}
                                  {guide.expertiseFormatted && (
                                    <div className="flex items-center col-span-2">
                                      <Award className="h-4 w-4 text-gray-500 mr-1" />
                                      <span className="text-gray-500">Expertise:</span> 
                                      <span className="ml-1 font-medium">{guide.expertiseFormatted}</span>
                                    </div>
                                  )}
                                  {guide.vendorName && (
                                    <div className="flex items-center col-span-2">
                                      <User className="h-4 w-4 text-blue-500 mr-1" />
                                      <span className="text-gray-500">Guide:</span> 
                                      <span className="ml-1 font-medium">{guide.vendorName}</span>
                                    </div>
                                  )}
                                  {guide.guestCount && (
                                    <div className="flex items-center col-span-2">
                                      <User className="h-4 w-4 text-gray-500 mr-1" />
                                      <span className="text-gray-500">Group Size:</span> 
                                      <span className="ml-1 font-medium">{guide.guestCount} people</span>
                                    </div>
                                  )}
                                  {guide.paymentStatus && (
                                    <div className="flex items-center col-span-2">
                                      <CreditCard className="h-4 w-4 text-green-500 mr-1" />
                                      <span className="text-gray-500">Payment:</span> 
                                      <span className="ml-1 font-medium capitalize">{guide.paymentStatus}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Restaurants */}
                      {bookedServices.restaurants.length > 0 && (
                        <div className="mt-8">
                          <h4 className="text-md font-medium text-gray-900 flex items-center mb-3">
                            <Utensils className="mr-2 h-4 w-4 text-blue-500" />
                            Restaurants
                          </h4>
                          <div className="space-y-4">
                            {bookedServices.restaurants.map((restaurant: any) => (
                              <div key={restaurant.bookingId} className="border rounded-md p-4 bg-gray-50">
                                <div className="flex justify-between">
                                  <h5 className="font-medium">{restaurant.name}</h5>
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    {restaurant.status || 'Confirmed'}
                                  </span>
                                </div>
                                {restaurant.description && (
                                  <div className="mt-2 text-xs text-gray-500">{restaurant.description.substring(0, 120)}{restaurant.description.length > 120 ? '...' : ''}</div>
                                )}
                                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">Date:</span> 
                                    {format(new Date(restaurant.startDate), 'MMM dd, yyyy')}
                                  </div>
                                  {restaurant.endDate && (
                                    <div className="flex items-center">
                                      <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                      <span className="text-gray-500">Time:</span> 
                                      {format(new Date(restaurant.startDate), 'h:mm a')}
                                    </div>
                                  )}
                                  <div className="flex items-center">
                                    <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                                    {restaurant.city}, {restaurant.country}
                                  </div>
                                  <div className="flex items-center">
                                    <DollarSign className="h-4 w-4 text-gray-500 mr-1" />
                                    {restaurant.amount} PKR
                                  </div>
                                  {restaurant.vendorName && (
                                    <div className="flex items-center col-span-2">
                                      <Utensils className="h-4 w-4 text-blue-500 mr-1" />
                                      <span className="text-gray-500">Restaurant:</span> 
                                      <span className="ml-1 font-medium">{restaurant.vendorName}</span>
                                    </div>
                                  )}
                                  {restaurant.guestCount && (
                                    <div className="flex items-center col-span-2">
                                      <User className="h-4 w-4 text-gray-500 mr-1" />
                                      <span className="text-gray-500">Guests:</span> 
                                      <span className="ml-1 font-medium">{restaurant.guestCount}</span>
                                    </div>
                                  )}
                                  {restaurant.paymentStatus && (
                                    <div className="flex items-center col-span-2">
                                      <CreditCard className="h-4 w-4 text-green-500 mr-1" />
                                      <span className="text-gray-500">Payment:</span> 
                                      <span className="ml-1 font-medium capitalize">{restaurant.paymentStatus}</span>
                                    </div>
                                  )}
                                  
                                  {/* Display Ordered Menu Items */}
                                  {restaurant.bookedMenu && restaurant.bookedMenu.length > 0 && (
                                    <div className="col-span-2 mt-2">
                                      <div className="text-sm font-medium text-gray-700 mb-1 flex items-center">
                                        <Utensils className="h-4 w-4 text-gray-500 mr-1" />
                                        Ordered Items:
                                      </div>
                                      <div className="bg-gray-50 p-2 rounded border border-gray-100">
                                        <ul className="text-xs text-gray-600 space-y-1">
                                          {restaurant.bookedMenu.map((item: { name: string; quantity: number }, index: number) => (
                                            <li key={index} className="flex justify-between">
                                              <span>{item.name}</span>
                                              <span>Qty: {item.quantity}</span>
                                            </li>
                                          ))}
                                        </ul>
                                        {restaurant.estimatedTotal && (
                                          <div className="mt-2 pt-2 border-t border-gray-200 flex justify-between text-xs font-medium">
                                            <span>Estimated Total:</span>
                                            <span>PKR {restaurant.estimatedTotal}</span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Travel Packages */}
                      {bookedServices.packages.length > 0 && (
                        <div className="mt-8">
                          <h4 className="text-md font-medium text-gray-900 flex items-center mb-3">
                            <Package className="mr-2 h-4 w-4 text-blue-500" />
                            Travel Packages
                          </h4>
                          <div className="space-y-4">
                            {bookedServices.packages.map((travelPackage: any) => (
                              <div key={travelPackage.bookingId} className="border rounded-md p-4 bg-gray-50">
                                <div className="flex justify-between">
                                  <h5 className="font-medium">{travelPackage.name}</h5>
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    {travelPackage.status || 'Confirmed'}
                                  </span>
                                </div>
                                {travelPackage.description && (
                                  <div className="mt-2 text-xs text-gray-500">{travelPackage.description.substring(0, 120)}{travelPackage.description.length > 120 ? '...' : ''}</div>
                                )}
                                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">From:</span> 
                                    {format(new Date(travelPackage.startDate), 'MMM dd, yyyy')}
                                  </div>
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                    <span className="text-gray-500">To:</span> 
                                    {format(new Date(travelPackage.endDate), 'MMM dd, yyyy')}
                                  </div>
                                  <div className="flex items-center">
                                    <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                                    {travelPackage.city}, {travelPackage.country}
                                  </div>
                                  <div className="flex items-center">
                                    <DollarSign className="h-4 w-4 text-gray-500 mr-1" />
                                    {travelPackage.amount} PKR
                                  </div>
                                  {travelPackage.duration && (
                                    <div className="flex items-center col-span-2">
                                      <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                                      <span className="text-gray-500">Duration:</span> 
                                      <span className="ml-1 font-medium">{travelPackage.duration} days</span>
                                    </div>
                                  )}
                                  {travelPackage.vendorName && (
                                    <div className="flex items-center col-span-2">
                                      <Package className="h-4 w-4 text-blue-500 mr-1" />
                                      <span className="text-gray-500">Vendor:</span> 
                                      <span className="ml-1 font-medium">{travelPackage.vendorName}</span>
                                    </div>
                                  )}
                                  {travelPackage.guestCount && (
                                    <div className="flex items-center col-span-2">
                                      <User className="h-4 w-4 text-gray-500 mr-1" />
                                      <span className="text-gray-500">Travelers:</span> 
                                      <span className="ml-1 font-medium">{travelPackage.guestCount}</span>
                                    </div>
                                  )}
                                  {travelPackage.paymentStatus && (
                                    <div className="flex items-center col-span-2">
                                      <CreditCard className="h-4 w-4 text-green-500 mr-1" />
                                      <span className="text-gray-500">Payment:</span> 
                                      <span className="ml-1 font-medium capitalize">{travelPackage.paymentStatus}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Password Change Section */}
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
              <Lock className="mr-2 h-5 w-5 text-gray-500" />
              Password
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Change your password to keep your account secure
            </p>
          </div>
          
          <div className="px-4 py-5 sm:p-6">
            {passwordError && (
              <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <div className="flex">
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{passwordError}</p>
                  </div>
                </div>
              </div>
            )}
            
            {passwordSuccess && (
              <div className="mb-4 bg-green-50 border-l-4 border-green-500 p-4 rounded">
                <div className="flex">
                  <div className="ml-3">
                    <p className="text-sm text-green-700">{passwordSuccess}</p>
                  </div>
                </div>
              </div>
            )}
            
            {!changePassword ? (
              <button
                onClick={() => setChangePassword(true)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Change Password
              </button>
            ) : (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    required
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    required
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    required
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Update Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChangePassword(false);
                      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                      setPasswordError(null);
                      setPasswordSuccess(null);
                    }}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
        
        {/* Account Actions */}
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Account Actions
            </h3>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-900">Sign out of your account</h4>
                <p className="mt-1 text-sm text-gray-500">
                  Sign out of your account on this device.
                </p>
                <div className="mt-3">
                  <button
                    onClick={() => {
                      logoutMutation.mutate(undefined, {
                        onSuccess: () => {
                          // Let the logout mutation handle redirection
                        }
                      });
                    }}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    disabled={logoutMutation.isPending}
                  >
                    {logoutMutation.isPending ? "Signing Out..." : "Sign Out"}
                  </button>
                </div>
              </div>
              <div className="pt-5 border-t border-gray-200">
                <h4 className="text-sm font-medium text-red-600">Delete your account</h4>
                <p className="mt-1 text-sm text-gray-500">
                  Permanently delete your account and all associated data. This action cannot be undone.
                </p>
                <div className="mt-3">
                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to delete your account? This action cannot be undone and will permanently delete all your data.')) {
                        // Handle account deletion logic
                        alert('Account deletion is disabled in this demo.');
                      }
                    }}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};


export default ProfilePage;
