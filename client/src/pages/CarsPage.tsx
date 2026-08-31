import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Car, Edit, Trash2, Plus, DollarSign, Calendar, MapPin, Settings, Fuel, Users, Loader2, Phone, Mail, Star, Navigation } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import ImageUpload from '../components/ImageUpload';
import ReviewsSection from '../components/ReviewsSection';

interface CarFeature {
  name: string;
  id?: string;
}

interface Car {
  id: number;
  make: string;
  model: string;
  year: number;
  description: string;
  pricePerDay: number;
  transmission: string;
  fuelType: string;
  seats: number;
  location: string;
  city: string;
  country: string;
  contactPhone?: string;
  contactEmail?: string;
  features: string[];
  images: Array<{ id: string; url: string }>;
  isAvailable: boolean;
  averageRating?: number;
  reviewCount?: number;
}

const transmissionOptions = [
  'Automatic', 'Manual', 'Semi-Automatic', 'CVT'
];

const fuelTypeOptions = [
  'Gasoline', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid', 'CNG'
];

const seatsOptions = [2, 4, 5, 6, 7, 8, 9, 10, 12, 15];

const CarsPage: React.FC = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  
  // Form validation states
  const [carFieldErrors, setCarFieldErrors] = useState<Record<string, string>>({});
  const [touchedCarFields, setTouchedCarFields] = useState<Record<string, boolean>>({});
  
  // State to track which cars have expanded feature views
  const [expandedFeatures, setExpandedFeatures] = useState<Record<number, boolean>>({});
  
  // Toggle expanded features view
  const toggleFeaturesExpanded = (carId: number) => {
    setExpandedFeatures(prev => ({
      ...prev,
      [carId]: !prev[carId]
    }));
  };
  
  // Fetch cars using React Query
  const { 
    data: carsData, 
    isLoading,
    isError 
  } = useQuery<Car[]>({
    queryKey: ['/api/cars'],
    staleTime: 60000, // 1 minute
    select: (data) => {
      // Ensure the data is always an array
      return Array.isArray(data) ? data : [];
    }
  });

  // Add local cars state
  const [localCars, setLocalCars] = useState<Car[]>([]);

  // Update useEffect to keep localCars in sync with fetched data
  useEffect(() => {
    if (carsData) {
      setLocalCars(carsData);
    }
  }, [carsData]);
  
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    description: '',
    pricePerDay: 0,
    features: [] as string[],
    images: [] as Array<{ id: string; url: string }>,
    city: '',
    country: '',
    transmission: 'Automatic',
    fuelType: 'Gasoline',
    seats: 5,
    location: '',
    contactPhone: '',
    contactEmail: '',
    isAvailable: true
  });
  
  const [feature, setFeature] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement;
    const name = target.name;
    const value = target.value;
    const type = target.type;
    
    if (type === 'checkbox') {
      const checked = target.checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: name === 'pricePerDay' ? parseFloat(value) || 0 : 
                name === 'year' ? parseInt(value) || new Date().getFullYear() : 
                value
      }));
    }
  };

  const handleAddFeature = () => {
    if (feature.trim()) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, feature.trim()]
      }));
      setFeature('');
    }
  };

  const handleRemoveFeature = (index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const handleImagesChange = (images: Array<{ id: string; url: string }>) => {
    setFormData(prev => ({
      ...prev,
      images
    }));
  };

  const resetForm = () => {
    setFormData({
      make: '',
      model: '',
      year: new Date().getFullYear(),
      description: '',
      pricePerDay: 0,
      features: [],
      images: [],
      city: '',
      country: '',
      transmission: 'Automatic',
      fuelType: 'Gasoline',
      seats: 5,
      location: '',
      contactPhone: '',
      contactEmail: '',
      isAvailable: true,
    });
    setEditingCar(null);
    setShowAddForm(false);
    setError(null);
    setSuccessMessage(null);
  };

  const handleEdit = (car: Car) => {
    setFormData({
      make: car.make,
      model: car.model,
      year: car.year,
      description: car.description,
      pricePerDay: car.pricePerDay,
      features: car.features || [],
      images: car.images || [],
      city: car.city || '',
      country: car.country || '',
      transmission: car.transmission || 'Automatic',
      fuelType: car.fuelType || 'Gasoline',
      seats: car.seats || 5,
      location: car.location || '',
      contactPhone: car.contactPhone || '',
      contactEmail: car.contactEmail || '',
      isAvailable: car.isAvailable,
    });
    setEditingCar(car);
    setShowAddForm(true);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    
    try {
      if (editingCar) {
        // Update existing car
        updateMutation.mutate({ id: editingCar.id, data: formData });
      } else {
        // Create new car
        createMutation.mutate(formData);
      }
      
      // Reset form after a short delay
      setTimeout(() => {
        resetForm();
        setShowAddForm(false);
        setEditingCar(null);
      }, 2000);
    } catch (err) {
      console.error('Error saving car:', err);
      setError('Failed to save car. Please check your inputs and try again.');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this car? This action cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  // Generate array of years for year selection
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: Omit<Car, 'id'>) => {
      try {
        console.log("Creating car with data:", data);
        const res = await apiRequest('POST', '/api/cars', data);
        const responseData = await res.json();
        console.log("Car creation response:", responseData);
        return responseData;
      } catch (error) {
        console.error("Car creation error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Car created successfully:", data);
      // Add the new car to our local state
      setLocalCars(prev => [...prev, data]);
      toast({
        title: "Success",
        description: "Car added successfully!",
        variant: "default",
      });
      resetForm();
      setShowAddForm(false);
      // Refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add car",
        variant: "destructive",
      });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Car> }) => {
      try {
        console.log(`Updating car ${id} with data:`, data);
        const res = await apiRequest('PUT', `/api/cars/${id}`, data);
        const responseData = await res.json();
        console.log("Car update response:", responseData);
        return responseData;
      } catch (error) {
        console.error(`Car update error for car ${id}:`, error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Car updated successfully:", data);
      // Update the car in our local state
      setLocalCars(prev => prev.map(car => 
        car.id === data.id ? data : car
      ));
      toast({
        title: "Success",
        description: "Car updated successfully!",
        variant: "default",
      });
      resetForm();
      setShowAddForm(false);
      setEditingCar(null);
    },
    onError: (error: Error) => {
      console.error("Car update error handler:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update car",
        variant: "destructive",
      });
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        console.log(`Deleting car with ID: ${id}`);
        
        // Optimistic UI update - remove the car from local state immediately
        setLocalCars(prev => prev.filter(car => car.id !== id));
        
        // For DELETE operations, we don't need to process response body
        const response = await apiRequest('DELETE', `/api/cars/${id}`);
        
        // Don't try to read the body for DELETE operations with 204 status
        if (response.status === 204) {
          return { success: true, id };
        }
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || response.statusText || 'Failed to delete car');
        }
        
        return { success: true, id };
      } catch (error) {
        console.error(`Error deleting car ${id}:`, error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Car deletion successful:", data);
      toast({
        title: "Success", 
        description: "Car deleted successfully!",
        variant: "default",
      });
      
      // No need to invalidate queries since we've already updated local state
    },
    onError: (error: Error) => {
      console.error("Car deletion error handler:", error);
      // Revert our optimistic update by refreshing data
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
      toast({
        title: "Error",
        description: error.message || "Failed to delete car",
        variant: "destructive",
      });
    }
  });

  return (
    <DashboardLayout title="Car Management">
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
            <Car className="mr-2 h-6 w-6 text-yellow-500" />
            {editingCar ? 'Edit Car' : 'Your Cars'}
          </h2>
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-4 rounded-lg flex items-center transition-colors"
            >
              <Plus className="mr-1 h-5 w-5" />
              Add New Car
            </button>
          ) : (
            <button
              onClick={() => {
                setShowAddForm(false);
                setEditingCar(null);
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
            <h3 className="text-lg font-medium mb-4">{editingCar ? 'Edit Car Details' : 'Add New Car'}</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label htmlFor="make" className="block text-sm font-medium text-gray-700 mb-1">
                    Make*
                  </label>
                  <input
                    type="text"
                    id="make"
                    name="make"
                    required
                    value={formData.make}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Toyota, Ford, BMW, etc."
                  />
                </div>
                
                <div>
                  <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-1">
                    Model*
                  </label>
                  <input
                    type="text"
                    id="model"
                    name="model"
                    required
                    value={formData.model}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Camry, Mustang, etc."
                  />
                </div>
                
                <div>
                  <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-1">
                    Year*
                  </label>
                  <select
                    id="year"
                    name="year"
                    required
                    value={formData.year}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                  >
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="transmission" className="block text-sm font-medium text-gray-700 mb-1">
                    Transmission*
                  </label>
                  <select
                    id="transmission"
                    name="transmission"
                    required
                    value={formData.transmission}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                  >
                    {transmissionOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="fuelType" className="block text-sm font-medium text-gray-700 mb-1">
                    Fuel Type*
                  </label>
                  <select
                    id="fuelType"
                    name="fuelType"
                    required
                    value={formData.fuelType}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                  >
                    {fuelTypeOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="seats" className="block text-sm font-medium text-gray-700 mb-1">
                    Seats*
                  </label>
                  <select
                    id="seats"
                    name="seats"
                    required
                    value={formData.seats}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                  >
                    {seatsOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="md:col-span-3">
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
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Describe your car, including condition, color, special features, etc."
                  />
                </div>
                
                <div className="md:col-span-3">
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                    Pickup Location
                  </label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="e.g., Airport Terminal 1, Downtown Office, etc."
                  />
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
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Enter city"
                  />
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
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Enter country"
                  />
                </div>
                
                <div>
                  <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    id="contactPhone"
                    name="contactPhone"
                    value={formData.contactPhone || ''}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Enter contact phone number"
                  />
                </div>
                
                <div>
                  <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    id="contactEmail"
                    name="contactEmail"
                    value={formData.contactEmail || ''}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Enter contact email"
                  />
                </div>
                
                <div>
                  <label htmlFor="pricePerDay" className="block text-sm font-medium text-gray-700 mb-1">
                    Price Per Day (PKR)*
                  </label>
                  <div className="relative mt-1 rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="pricePerDay"
                      name="pricePerDay"
                      required
                      min="1"
                      step="0.01"
                      value={formData.pricePerDay === 0 ? '' : formData.pricePerDay}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="isAvailable" className="block text-sm font-medium text-gray-700">
                      Available for Booking
                    </label>
                    <div className="relative inline-block w-14 h-8 align-middle">
                      <input
                        type="checkbox"
                        name="isAvailable"
                        id="isAvailable"
                        checked={formData.isAvailable}
                        onChange={handleChange}
                        className="peer sr-only"
                      />
                      <label 
                        htmlFor="isAvailable"
                        className="block overflow-hidden h-8 rounded-full bg-gray-300 cursor-pointer peer-checked:bg-green-500"
                      ></label>
                      <span 
                        className="pointer-events-none absolute left-1 top-1 h-6 w-6 rounded-full bg-white transition-transform transform peer-checked:translate-x-6 shadow"
                      ></span>
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    {formData.isAvailable ? 'This car is currently available for booking' : 'This car is not available for booking'}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Features
                </label>
                <div className="flex">
                  <input
                    type="text"
                    value={feature}
                    onChange={(e) => setFeature(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Add feature (e.g., GPS, Bluetooth, etc.)"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-r-md shadow-sm text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                  >
                    Add
                  </button>
                </div>
                
                {formData.features.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.features.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800"
                      >
                        {item}
                        <button
                          type="button"
                          onClick={() => handleRemoveFeature(index)}
                          className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full bg-yellow-200 text-yellow-500 hover:bg-yellow-300"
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
                  Car Images
                </label>
                <ImageUpload
                  entityId={editingCar?.id || 'new'}
                  entityType="car"
                  images={formData.images}
                  onImagesChange={handleImagesChange}
                />
              </div>
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                >
                  {editingCar ? 'Update Car' : 'Add Car'}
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
        ) : localCars.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-6 text-center">
            <Car className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No cars yet</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by adding your first car.</p>
            {!showAddForm && (
              <div className="mt-6">
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                >
                  <Plus className="mr-2 h-5 w-5" />
                  Add New Car
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {localCars.map((car) => (
              <div key={car.id} className="bg-white shadow rounded-lg overflow-hidden flex flex-col">
                <div className="h-48 bg-gray-200 relative">
                  {car.images && car.images.length > 0 ? (
                    <img
                      src={typeof car.images[0] === 'string' 
                        ? car.images[0] 
                        : car.images[0].url 
                          ? (car.images[0].url.startsWith('/') ? `${car.images[0].url}` : car.images[0].url)
                          : ''}
                      alt={`${car.make} ${car.model}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <Car className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex space-x-1">
                    <button
                      onClick={() => handleEdit(car)}
                      className="p-1.5 bg-white rounded-full shadow hover:bg-gray-100 transition-colors"
                    >
                      <Edit className="h-4 w-4 text-yellow-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(car.id)}
                      className="p-1.5 bg-white rounded-full shadow hover:bg-gray-100 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                  </div>
                  
                  <div className="absolute bottom-2 left-2">
                    <span 
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        car.isAvailable 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {car.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="col-span-12 lg:col-span-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg sm:text-xl font-semibold mb-2 text-gray-900">{car.make} {car.model} ({car.year})</h3>
                      <p className="mb-2 text-sm text-gray-700 line-clamp-3">{car.description}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                        {car.city && car.country && (
                          <div className="flex items-center text-sm text-gray-600">
                            <MapPin className="h-4 w-4 mr-1.5 text-gray-500" />
                            <span>{car.city}, {car.country}</span>
                          </div>
                        )}
                        
                        {car.transmission && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Settings className="h-4 w-4 mr-1.5 text-gray-500" />
                            <span>{car.transmission}</span>
                          </div>
                        )}
                        
                        {car.fuelType && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Fuel className="h-4 w-4 mr-1.5 text-gray-500" />
                            <span>{car.fuelType}</span>
                          </div>
                        )}
                        
                        {car.seats && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Users className="h-4 w-4 mr-1.5 text-gray-500" />
                            <span>{car.seats} Seats</span>
                          </div>
                        )}
                        
                        {car.location && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Navigation className="h-4 w-4 mr-1.5 text-gray-500" />
                            <span className="line-clamp-1">{car.location}</span>
                          </div>
                        )}
                        
                        {car.contactPhone && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Phone className="h-4 w-4 mr-1.5 text-gray-500" />
                            <span>{car.contactPhone}</span>
                          </div>
                        )}
                        
                        {car.contactEmail && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Mail className="h-4 w-4 mr-1.5 text-gray-500" />
                            <span className="line-clamp-1">{car.contactEmail}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="mb-3">
                        <h4 className="font-medium text-sm mb-1.5 text-gray-900">Features:</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {car.features?.map((feature, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center text-lg font-bold text-yellow-600">
                        <DollarSign className="h-5 w-5 mr-1" />
                        PKR {car.pricePerDay.toLocaleString()}/day
                      </div>
                      <div 
                        className={`flex items-center text-sm ${
                          car.isAvailable 
                            ? 'text-green-700' 
                            : 'text-red-700'
                        }`}
                      >
                        <span className={`mr-1.5 h-2 w-2 rounded-full ${car.isAvailable ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        {car.isAvailable ? 'Available' : 'Unavailable'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CarsPage;
