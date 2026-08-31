import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Building2, Edit, Trash2, Plus, MapPin, DollarSign as CurrencyIcon, Loader2, Bed, Phone, Mail, Users, Star } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import ImageUpload from '../components/ImageUpload';
import ReviewsSection from '../components/ReviewsSection';

interface Room {
  id?: number;
  type: string;
  price: number;
  capacity: number;
  available: boolean;
  roomNumber: string; // Add this new required field
  description?: string;
  images?: Array<{ id: string; url: string }>;
}

interface Hotel {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  pricePerNight: number;
  amenities: string[];
  images: Array<{ id: string; url: string }>;
  contactPhone?: string;
  contactEmail?: string;
  rooms?: Room[];
  averageRating?: number;
  reviewCount?: number;
}

const HotelsPage: React.FC = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    country: '',
    pricePerNight: 0,
    amenities: [] as string[],
    images: [] as Array<{ id: string; url: string }>,
    contactPhone: '',
    contactEmail: '',
    rooms: [] as Room[]
  });
  
  // Room management
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [roomFormData, setRoomFormData] = useState<Room>({
    type: '',
    price: 0,
    capacity: 1,
    available: true,
    roomNumber: '', // Add room number field with empty default
    description: '',
    images: []
  });
  
  // New validation state
  const [hotelFieldErrors, setHotelFieldErrors] = useState<Record<string, string>>({});
  const [roomFieldErrors, setRoomFieldErrors] = useState<Record<string, string>>({});
  const [touchedHotelFields, setTouchedHotelFields] = useState<Record<string, boolean>>({});
  const [touchedRoomFields, setTouchedRoomFields] = useState<Record<string, boolean>>({});
  
  const [amenity, setAmenity] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { user } = useAuth();

  const { toast } = useToast();
  
  // Fetch hotels using React Query with enhanced refresh settings
  const { 
    data: hotelsData, 
    isLoading,
    isError,
    refetch
  } = useQuery<Hotel[]>({
    queryKey: ['/api/hotels'],
    staleTime: 0, // Always consider the data stale to force a refetch
    refetchOnMount: 'always', // Force refetch every time component mounts (after login)
    refetchOnWindowFocus: true, // Refetch when window gets focus
    refetchOnReconnect: true, // Refetch when reconnecting
    select: (data) => {
      // Ensure the data is always an array
      console.log('Fresh hotel data received from API:', data);
      return Array.isArray(data) ? data : [];
    }
  });

  // Add this after the other state variables
  const [localHotels, setLocalHotels] = useState<Hotel[]>([]);

  // Update useEffect to keep localHotels in sync with fetched data
  useEffect(() => {
    if (hotelsData) {
      setLocalHotels(hotelsData);
      console.log('Hotel data refreshed from server:', hotelsData);
    }
  }, [hotelsData]);

  // Enhanced handleChange to track touched fields and properly clear errors
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Mark field as touched
    setTouchedHotelFields(prev => ({
      ...prev,
      [name]: true
    }));
    
    // Clear error when field is valid
    if (hotelFieldErrors[name]) {
      // Check if the new value fixes the error
      if (
        (name === 'name' && value.trim() !== '') ||
        (name === 'description' && value.trim() !== '') ||
        (name === 'address' && value.trim() !== '') ||
        (name === 'city' && value.trim() !== '') ||
        (name === 'country' && value.trim() !== '')
      ) {
        setHotelFieldErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    }
  };

  const handleAddAmenity = () => {
    if (amenity.trim()) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenity.trim()]
      }));
      setAmenity('');
    }
  };

  const handleRemoveAmenity = (index: number) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter((_, i) => i !== index)
    }));
  };

  const handleImagesChange = (images: Array<{ id: string; url: string }>) => {
    setFormData(prev => ({
      ...prev,
      images
    }));
  };
  
  // Enhanced handleRoomChange to track touched fields and properly clear errors
  const handleRoomChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    const newValue = type === 'number' ? Number(value) : 
                     name === 'available' ? value === 'true' : 
                     value;
    
    setRoomFormData(prev => ({
      ...prev,
      [name]: newValue
    }));
    
    // Mark field as touched
    setTouchedRoomFields(prev => ({
      ...prev,
      [name]: true
    }));
    
    // Clear error when field is valid
    if (roomFieldErrors[name]) {
      // Check if the new value fixes the error
      if (
        (name === 'type' && String(newValue).trim() !== '') ||
        (name === 'price' && Number(newValue) > 0) ||
        (name === 'capacity' && Number(newValue) >= 1 && Number(newValue) <= 10) ||
        (name === 'roomNumber' && String(newValue).trim() !== '')
      ) {
        setRoomFieldErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    }
  };

  const handleRoomImagesChange = (images: Array<{ id: string; url: string }>) => {
    setRoomFormData(prev => ({
      ...prev,
      images
    }));
  };
  
  // Validate hotel form
  const validateHotelForm = (isEditMode: boolean): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Only validate touched fields in edit mode, all fields in create mode
    const fieldsToValidate = isEditMode ? Object.keys(touchedHotelFields) : [
      'name', 'description', 'address', 'city', 'country', 'pricePerNight'
    ];
    
    fieldsToValidate.forEach(field => {
      if (field === 'name' && (!formData.name || formData.name.trim() === '')) {
        newErrors.name = 'Hotel name is required';
      }
      
      if (field === 'description' && (!formData.description || formData.description.trim() === '')) {
        newErrors.description = 'Description is required';
      }
      
      if (field === 'address' && (!formData.address || formData.address.trim() === '')) {
        newErrors.address = 'Address is required';
      }
      
      if (field === 'city' && (!formData.city || formData.city.trim() === '')) {
        newErrors.city = 'City is required';
      }
      
      if (field === 'country' && (!formData.country || formData.country.trim() === '')) {
        newErrors.country = 'Country is required';
      }
      
      if (field === 'pricePerNight') {
        const price = Number(formData.pricePerNight);
        if (isNaN(price) || price <= 0) {
          newErrors.pricePerNight = 'Price must be greater than 0';
        }
      }
    });
    
    setHotelFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Validate room form
  const validateRoomForm = (isEditMode: boolean): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Only validate touched fields in edit mode, all fields in create mode
    const fieldsToValidate = isEditMode ? Object.keys(touchedRoomFields) : [
      'type', 'price', 'capacity', 'roomNumber'
    ];
    
    fieldsToValidate.forEach(field => {
      if (field === 'type' && (!roomFormData.type || roomFormData.type.trim() === '')) {
        newErrors.type = 'Room type is required';
      }
      
      if (field === 'price') {
        const price = Number(roomFormData.price);
        if (isNaN(price) || price <= 0) {
          newErrors.price = 'Price must be greater than 0';
        }
      }
      
      if (field === 'capacity' && (roomFormData.capacity < 1 || roomFormData.capacity > 10)) {
        newErrors.capacity = 'Capacity must be between 1 and 10';
      }

      if (field === 'roomNumber' && (!roomFormData.roomNumber || roomFormData.roomNumber.trim() === '')) {
        newErrors.roomNumber = 'Room number is required';
      }
    });
    
    setRoomFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Modified addRoom with validation
  const addRoom = () => {
    const isValid = validateRoomForm(currentRoom !== null);
    if (!isValid) return;
    
    const newRoom = {
      ...roomFormData,
      id: currentRoom?.id || Date.now()
    };
    
    setFormData(prev => ({
      ...prev,
      rooms: currentRoom 
        ? prev.rooms.map(room => room.id === currentRoom.id ? newRoom : room)
        : [...prev.rooms, newRoom]
    }));
    
    // Reset room form and state
    setRoomFormData({
      type: '',
      price: 0,
      capacity: 1,
      available: true,
      roomNumber: '', // Add this
      description: '',
      images: []
    });
    setShowRoomForm(false);
    setCurrentRoom(null);
    setRoomFieldErrors({});
    setTouchedRoomFields({});
  };
  
  const editRoom = (room: Room) => {
    setCurrentRoom(room);
    setRoomFormData({
      type: room.type,
      price: room.price,
      capacity: room.capacity,
      available: room.available,
      roomNumber: room.roomNumber || '', // Add this with fallback
      description: room.description || '',
      images: room.images || []
    });
    setShowRoomForm(true);
  };
  
  const removeRoom = (roomId: number | undefined) => {
    if (!roomId) return;
    
    if (window.confirm('Are you sure you want to remove this room?')) {
      setFormData(prev => ({
        ...prev,
        rooms: prev.rooms.filter(r => r.id !== roomId)
      }));
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      address: '',
      city: '',
      country: '',
      pricePerNight: 0,
      amenities: [],
      images: [],
      contactPhone: '',
      contactEmail: '',
      rooms: []
    });
    setRoomFormData({
      type: '',
      price: 0,
      capacity: 1,
      available: true,
      roomNumber: '', // Add this
      description: '',
      images: []
    });
    setShowRoomForm(false);
    setCurrentRoom(null);
    setAmenity('');
    setError(null);
    setSuccessMessage(null);
    setHotelFieldErrors({});
    setRoomFieldErrors({});
    setTouchedHotelFields({});
    setTouchedRoomFields({});
  };

  const handleEdit = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setFormData({
      name: hotel.name,
      description: hotel.description,
      address: hotel.address,
      city: hotel.city,
      country: hotel.country,
      pricePerNight: hotel.pricePerNight || 0,
      amenities: hotel.amenities || [],
      images: hotel.images || [],
      contactPhone: hotel.contactPhone || '',
      contactEmail: hotel.contactEmail || '',
      rooms: hotel.rooms || []
    });
    setShowAddForm(true);
    // Reset validation state
    setHotelFieldErrors({});
    setTouchedHotelFields({});
    window.scrollTo(0, 0);
  };

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: Omit<Hotel, 'id'>) => {
      try {
        console.log("Creating hotel with data:", data);
        const res = await apiRequest('POST', '/api/hotels', data);
        const responseData = await res.json();
        console.log("Hotel creation response:", responseData);
        return responseData;
      } catch (error) {
        console.error("Hotel creation error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Hotel created successfully:", data);
      // Add the new hotel to our local state
      setLocalHotels(prev => [...prev, data]);
      toast({
        title: "Success",
        description: "Hotel added successfully!",
        variant: "default",
      });
      resetForm();
      setShowAddForm(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add hotel",
        variant: "destructive",
      });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Hotel> }) => {
      try {
        console.log(`Updating hotel ${id} with data:`, data);
        const res = await apiRequest('PUT', `/api/hotels/${id}`, data);
        const responseData = await res.json();
        console.log("Hotel update response:", responseData);
        return responseData;
      } catch (error) {
        console.error(`Hotel update error for hotel ${id}:`, error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Hotel updated successfully:", data);
      // Update the hotel in our local state
      setLocalHotels(prev => prev.map(hotel => 
        hotel.id === data.id ? data : hotel
      ));
      toast({
        title: "Success",
        description: "Hotel updated successfully!",
        variant: "default",
      });
      resetForm();
      setShowAddForm(false);
      setEditingHotel(null);
    },
    onError: (error: Error) => {
      console.error("Hotel update error handler:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update hotel",
        variant: "destructive",
      });
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        console.log(`Deleting hotel with ID: ${id}`);
        
        // Optimistic UI update - remove the hotel from local state immediately
        setLocalHotels(prev => prev.filter(hotel => hotel.id !== id));
        
        // For DELETE operations, we don't need to process response body
        const response = await fetch(`/api/hotels/${id}`, {
          method: 'DELETE',
          credentials: "include"
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || response.statusText || 'Failed to delete hotel');
        }
        
        return { success: true, id };
      } catch (error) {
        console.error(`Error deleting hotel ${id}:`, error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Hotel deletion successful:", data);
      toast({
        title: "Success", 
        description: "Hotel deleted successfully!",
        variant: "default",
      });
      
      // No need to invalidate queries since we've already updated local state
    },
    onError: (error: Error) => {
      console.error("Hotel deletion error handler:", error);
      // Revert our optimistic update by refreshing data
      queryClient.invalidateQueries({ queryKey: ['/api/hotels'] });
      toast({
        title: "Error",
        description: error.message || "Failed to delete hotel",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validation of all required fields before submission
    const requiredFields = {
      name: formData.name,
      description: formData.description,
      address: formData.address,
      city: formData.city,
      country: formData.country,
      pricePerNight: formData.pricePerNight
    };
    
    let hasErrors = false;
    const newErrors: Record<string, string> = {...hotelFieldErrors};
    
    Object.entries(requiredFields).forEach(([fieldName, value]) => {
      if (fieldName === 'pricePerNight') {
        const price = Number(value);
        if (isNaN(price) || price <= 0) {
          newErrors[fieldName] = 'Price must be greater than 0';
          hasErrors = true;
        } else {
          newErrors[fieldName] = '';
        }
      } else if (typeof value === 'string' && value.trim() === '') {
        newErrors[fieldName] = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
        hasErrors = true;
      } else {
        newErrors[fieldName] = '';
      }
    });
    
    setHotelFieldErrors(newErrors);
    
    // Don't proceed if there are validation errors
    if (hasErrors) {
      return;
    }
    
    // All validation passed, submit the form
    if (editingHotel) {
      updateMutation.mutate({ id: editingHotel.id, data: formData });
    } else {
      createMutation.mutate(formData as Omit<Hotel, 'id'>);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this hotel? This action cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  // Check if the form has any errors - updating to check for actual error messages
  const hasFormErrors = () => {
    // Check if any field has a non-empty error message
    return Object.values(hotelFieldErrors).some(errorMsg => errorMsg !== '');
  };

  // Add this function to check for room form errors
  const hasRoomFormErrors = () => {
    // Check if any field has a non-empty error message
    return Object.values(roomFieldErrors).some(errorMsg => errorMsg !== '');
  };

  return (
    <DashboardLayout title="Hotel Management">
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
        
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center">
            <Building2 className="mr-2 h-6 w-6 text-blue-500" />
            {editingHotel ? 'Edit Hotel' : 'Your Hotels'}
          </h2>
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center transition-colors"
            >
              <Plus className="mr-1 h-5 w-5" />
              Add New Hotel
            </button>
          ) : (
            <button
              onClick={() => {
                setShowAddForm(false);
                setEditingHotel(null);
                resetForm();
              }}
              className="bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg flex items-center transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
        
        {showAddForm && (
          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-lg font-medium mb-4">{editingHotel ? 'Edit Hotel Details' : 'Add New Hotel'}</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Hotel Name*
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                      hotelFieldErrors.name ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Enter hotel name"
                    aria-invalid={!!hotelFieldErrors.name}
                    aria-describedby={hotelFieldErrors.name ? "name-error" : undefined}
                  />
                  {hotelFieldErrors.name && (
                    <p className="error-message" id="name-error">
                      {hotelFieldErrors.name}
                    </p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Phone
                  </label>
                  <div className="relative mt-1 rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      id="contactPhone"
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Email
                  </label>
                  <div className="relative mt-1 rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      id="contactEmail"
                      name="contactEmail"
                      value={formData.contactEmail}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="hotel@example.com"
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="pricePerNight" className="block text-sm font-medium text-gray-700 mb-1">
                    Base Price Per Night (PKR)*
                  </label>
                  <div className="relative mt-1 rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CurrencyIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="pricePerNight"
                      name="pricePerNight"
                      required
                      min="0"
                      value={formData.pricePerNight}
                      onChange={(e) => {
                        const newValue = parseInt(e.target.value, 10) || 0;
                        setFormData(prev => ({
                          ...prev,
                          pricePerNight: newValue
                        }));
                        
                        // Mark as touched
                        setTouchedHotelFields(prev => ({
                          ...prev,
                          pricePerNight: true
                        }));
                        
                        // Clear error when the value is valid
                        if (hotelFieldErrors.pricePerNight && newValue > 0) {
                          setHotelFieldErrors(prev => ({
                            ...prev,
                            pricePerNight: ''
                          }));
                        }
                      }}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                        hotelFieldErrors.pricePerNight ? 'form-field-error' : 'border-gray-300'
                      }`}
                      placeholder="0"
                      aria-invalid={!!hotelFieldErrors.pricePerNight}
                      aria-describedby={hotelFieldErrors.pricePerNight ? "price-error" : undefined}
                    />
                  </div>
                  {hotelFieldErrors.pricePerNight && (
                    <p className="error-message" id="price-error">
                      {hotelFieldErrors.pricePerNight}
                    </p>
                  )}
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Description*
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    required
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                      hotelFieldErrors.description ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Describe your hotel"
                    aria-invalid={!!hotelFieldErrors.description}
                    aria-describedby={hotelFieldErrors.description ? "description-error" : undefined}
                  />
                  {hotelFieldErrors.description && (
                    <p className="error-message" id="description-error">
                      {hotelFieldErrors.description}
                    </p>
                  )}
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                    Address*
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                      hotelFieldErrors.address ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Enter full address"
                    aria-invalid={!!hotelFieldErrors.address}
                    aria-describedby={hotelFieldErrors.address ? "address-error" : undefined}
                  />
                  {hotelFieldErrors.address && (
                    <p className="error-message" id="address-error">
                      {hotelFieldErrors.address}
                    </p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                    City*
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                      hotelFieldErrors.city ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Enter city"
                    aria-invalid={!!hotelFieldErrors.city}
                    aria-describedby={hotelFieldErrors.city ? "city-error" : undefined}
                  />
                  {hotelFieldErrors.city && (
                    <p className="error-message" id="city-error">
                      {hotelFieldErrors.city}
                    </p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                    Country*
                  </label>
                  <input
                    type="text"
                    id="country"
                    name="country"
                    required
                    value={formData.country}
                    onChange={handleChange}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                      hotelFieldErrors.country ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Enter country"
                    aria-invalid={!!hotelFieldErrors.country}
                    aria-describedby={hotelFieldErrors.country ? "country-error" : undefined}
                  />
                  {hotelFieldErrors.country && (
                    <p className="error-message" id="country-error">
                      {hotelFieldErrors.country}
                    </p>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amenities
                </label>
                <div className="flex">
                  <input
                    type="text"
                    value={amenity}
                    onChange={(e) => setAmenity(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Add amenity (e.g., Wi-Fi, Pool)"
                  />
                  <button
                    type="button"
                    onClick={handleAddAmenity}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-r-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Add
                  </button>
                </div>
                
                {formData.amenities.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.amenities.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                      >
                        {item}
                        <button
                          type="button"
                          onClick={() => handleRemoveAmenity(index)}
                          className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full bg-blue-200 text-blue-500 hover:bg-blue-300"
                        >
                          <span className="sr-only">Remove</span>
                          <svg className="h-2 w-2" stroke="currentColor" fill="none" viewBox="0 0 8 8">
                            <path strokeLinecap="round" strokeWidth="1.5" d="M1 1l6 6m0-6L1 7" />
                          </svg>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hotel Images
                </label>
                <ImageUpload
                  entityId={editingHotel?.id || 'new'}
                  entityType="hotel"
                  images={formData.images}
                  onImagesChange={handleImagesChange}
                />
              </div>
              
              {/* Room Management Section */}
              <div className="mt-8 border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-medium text-gray-900 flex items-center">
                    <Bed className="mr-2 h-5 w-5 text-blue-500" />
                    Room Management
                  </h4>
                  {!showRoomForm && (
                    <button
                      type="button"
                      onClick={() => setShowRoomForm(true)}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      Add Room Type
                    </button>
                  )}
                </div>
                
                {showRoomForm && (
                  <div className="bg-gray-50 p-4 rounded-lg mb-4">
                    <h5 className="text-md font-medium mb-3">
                      {currentRoom ? 'Edit Room Type' : 'Add New Room Type'}
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                          Room Type*
                        </label>
                        <input
                          type="text"
                          id="type"
                          name="type"
                          required
                          value={roomFormData.type}
                          onChange={handleRoomChange}
                          className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                            roomFieldErrors.type ? 'form-field-error' : 'border-gray-300'
                          }`}
                          placeholder="Standard, Deluxe, Suite, etc."
                          aria-invalid={!!roomFieldErrors.type}
                          aria-describedby={roomFieldErrors.type ? "type-error" : undefined}
                        />
                        {roomFieldErrors.type && (
                          <p className="error-message" id="type-error">
                            {roomFieldErrors.type}
                          </p>
                        )}
                      </div>
                      
                      <div>
                        <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                          Price Per Night (PKR)*
                        </label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <CurrencyIcon className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="number"
                            id="price"
                            name="price"
                            required
                            min="1"
                            value={roomFormData.price}
                            onChange={handleRoomChange}
                            className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                              roomFieldErrors.price ? 'form-field-error' : 'border-gray-300'
                            }`}
                            aria-invalid={!!roomFieldErrors.price}
                            aria-describedby={roomFieldErrors.price ? "room-price-error" : undefined}
                          />
                        </div>
                        {roomFieldErrors.price && (
                          <p className="error-message" id="room-price-error">
                            {roomFieldErrors.price}
                          </p>
                        )}
                      </div>
                      
                      <div>
                        <label htmlFor="capacity" className="block text-sm font-medium text-gray-700 mb-1">
                          Capacity (persons)*
                        </label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Users className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="number"
                            id="capacity"
                            name="capacity"
                            required
                            min="1"
                            max="10"
                            value={roomFormData.capacity}
                            onChange={handleRoomChange}
                            className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                              roomFieldErrors.capacity ? 'form-field-error' : 'border-gray-300'
                            }`}
                            aria-invalid={!!roomFieldErrors.capacity}
                            aria-describedby={roomFieldErrors.capacity ? "capacity-error" : undefined}
                          />
                        </div>
                        {roomFieldErrors.capacity && (
                          <p className="error-message" id="capacity-error">
                            {roomFieldErrors.capacity}
                          </p>
                        )}
                      </div>
                      
                      <div>
                        <label htmlFor="available" className="block text-sm font-medium text-gray-700 mb-1">
                          Availability Status
                        </label>
                        <select
                          id="available"
                          name="available"
                          value={roomFormData.available ? 'true' : 'false'}
                          onChange={handleRoomChange}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="true">Available</option>
                          <option value="false">Not Available</option>
                        </select>
                      </div>
                      
                      <div className="md:col-span-2">
                        <label htmlFor="room-description" className="block text-sm font-medium text-gray-700 mb-1">
                          Room Description
                        </label>
                        <textarea
                          id="room-description"
                          name="description"
                          value={roomFormData.description}
                          onChange={handleRoomChange}
                          rows={3}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Describe the room features and amenities"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="roomNumber" className="block text-sm font-medium text-gray-700 mb-1">
                          Room Number*
                        </label>
                        <input
                          type="text"
                          id="roomNumber"
                          name="roomNumber"
                          required
                          value={roomFormData.roomNumber}
                          onChange={handleRoomChange}
                          className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                            roomFieldErrors.roomNumber ? 'form-field-error' : 'border-gray-300'
                          }`}
                          placeholder="Enter room number"
                          aria-invalid={!!roomFieldErrors.roomNumber}
                          aria-describedby={roomFieldErrors.roomNumber ? "roomNumber-error" : undefined}
                        />
                        {roomFieldErrors.roomNumber && (
                          <p className="error-message" id="roomNumber-error">
                            {roomFieldErrors.roomNumber}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Room Images
                      </label>
                      <ImageUpload
                        entityId={`room-${currentRoom?.id || 'new'}`}
                        entityType="room"
                        images={roomFormData.images || []}
                        onImagesChange={handleRoomImagesChange}
                      />
                    </div>
                    
                    <div className="mt-4 flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={() => {
                          setShowRoomForm(false);
                          setCurrentRoom(null);
                          setRoomFormData({
                            type: '',
                            price: 0,
                            capacity: 1,
                            available: true,
                            roomNumber: '',
                            description: '',
                            images: []
                          });
                          setRoomFieldErrors({});
                          setTouchedRoomFields({});
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={addRoom}
                        disabled={hasRoomFormErrors()}
                        className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                          hasRoomFormErrors() 
                            ? 'bg-gray-400 cursor-not-allowed' 
                            : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                        }`}
                      >
                        {hasRoomFormErrors() 
                          ? 'Please fix form errors' 
                          : (currentRoom ? 'Update Room' : 'Add Room')
                        }
                      </button>
                    </div>
                  </div>
                )}
                
                {formData.rooms.length > 0 ? (
                  <div className="mt-3 border rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Room Type
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Room Number
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Price
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Capacity
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Images
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {formData.rooms.map((room) => (
                          <tr key={room.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {room.type}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {room.roomNumber}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              PKR {room.price}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {room.capacity} {room.capacity === 1 ? 'person' : 'people'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                                ${room.available 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'}`}
                              >
                                {room.available ? 'Available' : 'Not Available'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {room.images?.length || 0} images
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                type="button"
                                onClick={() => editRoom(room)}
                                className="text-blue-600 hover:text-blue-900 mr-3"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => removeRoom(room.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    <Bed className="mx-auto h-10 w-10 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No rooms added</h3>
                    <p className="mt-1 text-sm text-gray-500">Get started by adding a room type to your hotel.</p>
                    {!showRoomForm && (
                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={() => setShowRoomForm(true)}
                          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          <Plus className="mr-2 h-5 w-5" />
                          Add Room Type
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending || hasFormErrors()}
                  className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                    hasFormErrors() 
                      ? 'bg-gray-400 cursor-not-allowed'
                      : (createMutation.isPending || updateMutation.isPending)
                        ? 'bg-blue-400 disabled:cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                  }`}
                >
                  {(createMutation.isPending || updateMutation.isPending) ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {editingHotel ? 'Updating...' : 'Adding...'}
                    </>
                  ) : hasFormErrors() ? (
                    'Please fix form errors'
                  ) : (
                    editingHotel ? 'Update Hotel' : 'Add Hotel'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
        
        {isLoading ? (
          <div className="bg-white shadow rounded-lg p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        ) : isError ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-red-700">Failed to load hotels. Please try again later.</p>
              </div>
            </div>
          </div>
        ) : !localHotels || localHotels.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-6 text-center">
            <Building2 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hotels yet</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by adding your first hotel.</p>
            {!showAddForm && (
              <div className="mt-6">
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Plus className="mr-2 h-5 w-5" />
                  Add New Hotel
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {localHotels.map((hotel) => (
              <div key={hotel.id} className="bg-white shadow rounded-lg overflow-hidden flex flex-col">
                <div className="h-48 bg-gray-200 relative">
                  {hotel.images && hotel.images.length > 0 ? (
                    <img
                      src={typeof hotel.images[0] === 'string' 
                        ? hotel.images[0] 
                        : hotel.images[0].url 
                          ? (hotel.images[0].url.startsWith('/') ? `${hotel.images[0].url}` : hotel.images[0].url)
                          : ''}
                      alt={hotel.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <Building2 className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex space-x-1">
                    <button
                      onClick={() => handleEdit(hotel)}
                      className="p-1.5 bg-white rounded-full shadow hover:bg-gray-100 transition-colors"
                    >
                      <Edit className="h-4 w-4 text-blue-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(hotel.id)}
                      className="p-1.5 bg-white rounded-full shadow hover:bg-gray-100 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-lg font-semibold text-gray-900">{hotel.name}</h3>
                  <p className="mt-1 text-gray-500 line-clamp-2 text-sm flex-1">{hotel.description}</p>
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="mr-1 h-4 w-4 text-gray-400" />
                      {hotel.city}, {hotel.country}
                    </div>
                    <div className="flex items-center text-sm text-gray-900 font-medium">
                      <CurrencyIcon className="mr-1 h-4 w-4 text-gray-400" />
                      {hotel.rooms && hotel.rooms.length > 0 
                        ? `PKR ${Math.min(...hotel.rooms.map(room => room.price))} - PKR ${Math.max(...hotel.rooms.map(room => room.price))} per night` 
                        : "Rooms available"}
                    </div>
                    {hotel.contactPhone && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="mr-1 h-4 w-4 text-gray-400" />
                        {hotel.contactPhone}
                      </div>
                    )}
                    {hotel.contactEmail && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail className="mr-1 h-4 w-4 text-gray-400" />
                        {hotel.contactEmail}
                      </div>
                    )}
                    {hotel.rooms && hotel.rooms.length > 0 && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Bed className="mr-1 h-4 w-4 text-gray-400" />
                        {hotel.rooms.length} room types
                      </div>
                    )}
                    
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <Star className={`mr-1 h-4 w-4 ${hotel.averageRating ? 'text-yellow-400' : 'text-gray-400'}`} />
                      {hotel.averageRating 
                        ? `${hotel.averageRating.toFixed(1)} (${hotel.reviewCount} reviews)` 
                        : "No reviews yet"}
                    </div>
                  </div>
                  {hotel.amenities && hotel.amenities.length > 0 && (
                    <div className="mt-3">
                      <div className="flex flex-wrap gap-1">
                        {hotel.amenities.slice(0, 3).map((amenity, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            {amenity}
                          </span>
                        ))}
                        {hotel.amenities.length > 3 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                            +{hotel.amenities.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-4 flex justify-between">
                   
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {selectedHotel && (
          <div className="mt-8 bg-white shadow-md rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Reviews for {selectedHotel.name}</h3>
              <button
                onClick={() => setSelectedHotel(null)}
                className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Close
              </button>
            </div>
            
            <ReviewsSection 
              serviceType="hotel" 
              serviceId={selectedHotel.id} 
              isOwner={true} 
            />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default HotelsPage;
