import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { UserRound, Edit, Trash2, Plus, DollarSign, Globe, Phone, Mail, Calendar, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../hooks/use-auth';
import ImageUpload from '../components/ImageUpload';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface Guide {
  id: number;
  name: string;
  description: string;
  languages: string[];
  specialties: string[];
  pricePerDay: number;
  images: Array<{ id: string; url: string }>;
  experience?: number;
  city?: string;
  country?: string;
  isAvailable?: boolean;
  contactPhone?: string;
  contactEmail?: string;
}

const GuidesPage: React.FC = () => {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingGuide, setEditingGuide] = useState<Guide | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    languages: [] as string[],
    specialties: [] as string[],
    pricePerDay: 0,
    experience: 1,
    city: '',
    country: '',
    images: [] as Array<{ id: string; url: string }>,
    isAvailable: true,
    contactPhone: '',
    contactEmail: ''
  });
  const [language, setLanguage] = useState('');
  const [expertise, setExpertise] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  // Use React Query to fetch guides
  const { data: guidesData, isLoading, isError } = useQuery({
    queryKey: ['/api/guides'],
    queryFn: async () => {
      try {
        console.log('Fetching guides data...');
        // Use the updated apiRequest function with proper parameters
        const response = await apiRequest('GET', '/api/guides');
        // Handle empty responses gracefully
        if (!response.ok) {
          console.warn('Response not OK:', response.status, response.statusText);
          return []; // Return empty array to avoid errors
        }
        
        const data = await response.json();
        console.log('Guides data fetched successfully:', data);
        // Ensure we always return an array
        return Array.isArray(data) ? data : [];
      } catch (error) {
        console.error('Error fetching guides data:', error);
        // Return empty array to prevent UI crashes
        return [];
      }
    },
    retry: 1
  });

  // Update guides when guidesData changes
  useEffect(() => {
    if (guidesData) {
      console.log('Setting guides data from query:', guidesData);
      setGuides(Array.isArray(guidesData) ? guidesData : []);
    } else if (isError || (!isLoading && !guidesData)) {
      console.error('Failed to load guides or received invalid data');
      setError('Failed to load guides. Please try again later.');
    }
  }, [guidesData, isLoading, isError]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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
                name === 'experience' ? parseInt(value) || 1 : 
                value
      }));
    }
  };

  const handleAddLanguage = () => {
    if (language.trim()) {
      setFormData(prev => ({
        ...prev,
        languages: [...prev.languages, language.trim()]
      }));
      setLanguage('');
    }
  };

  const handleRemoveLanguage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index)
    }));
  };

  const handleAddExpertise = () => {
    if (expertise.trim()) {
      setFormData(prev => ({
        ...prev,
        specialties: [...prev.specialties, expertise.trim()]
      }));
      setExpertise('');
    }
  };

  const handleRemoveExpertise = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter((_, i) => i !== index)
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
      name: '',
      description: '',
      languages: [],
      specialties: [],
      pricePerDay: 0,
      experience: 1,
      city: '',
      country: '',
      images: [],
      isAvailable: true,
      contactPhone: '',
      contactEmail: ''
    });
    setLanguage('');
    setExpertise('');
    setError(null);
    setSuccessMessage(null);
  };

  const handleEdit = (guide: Guide) => {
    setEditingGuide(guide);
    setFormData({
      name: guide.name,
      description: guide.description,
      languages: guide.languages || [],
      specialties: guide.specialties || [],
      pricePerDay: guide.pricePerDay,
      experience: guide.experience || 1,
      city: guide.city || '',
      country: guide.country || '',
      images: guide.images || [],
      isAvailable: guide.isAvailable !== undefined ? guide.isAvailable : true,
      contactPhone: guide.contactPhone || '',
      contactEmail: guide.contactEmail || ''
    });
    setShowAddForm(true);
    window.scrollTo(0, 0);
  };

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: Omit<Guide, 'id'>) => {
      try {
        console.log("Creating guide with data:", data);
        const res = await apiRequest('POST', '/api/guides', data);
        
        if (!res.ok) {
          throw new Error(`Failed to create guide: ${res.status} ${res.statusText}`);
        }
        
        const responseData = await res.json();
        console.log("Guide creation response:", responseData);
        return responseData;
      } catch (error) {
        console.error("Guide creation error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Guide created successfully:", data);
      // Add the new guide to our local state
      setGuides(prev => [...prev, data]);
      toast({
        title: "Success",
        description: "Guide added successfully!",
        variant: "default",
      });
      resetForm();
      setShowAddForm(false);
      setError(null);
      setSuccessMessage(null);
      // Refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/guides'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add guide",
        variant: "destructive",
      });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Guide> }) => {
      try {
        console.log(`Updating guide ${id} with data:`, data);
        const res = await apiRequest('PUT', `/api/guides/${id}`, data);
        
        if (!res.ok) {
          throw new Error(`Failed to update guide: ${res.status} ${res.statusText}`);
        }
        
        const responseData = await res.json();
        console.log("Guide update response:", responseData);
        return responseData;
      } catch (error) {
        console.error(`Guide update error for guide ${id}:`, error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Guide updated successfully:", data);
      // Update the guide in our local state
      setGuides(prev => prev.map(guide => 
        guide.id === data.id ? data : guide
      ));
      toast({
        title: "Success",
        description: "Guide updated successfully!",
        variant: "default",
      });
      resetForm();
      setShowAddForm(false);
      setEditingGuide(null);
      setError(null);
      setSuccessMessage(null);
    },
    onError: (error: Error) => {
      console.error("Guide update error handler:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update guide",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    
    try {
      if (editingGuide) {
        // Update existing guide
        updateMutation.mutate({ id: editingGuide.id, data: formData });
      } else {
        // Create new guide
        createMutation.mutate(formData);
      }
    } catch (err) {
      console.error('Error saving guide:', err);
      setError('Failed to save guide. Please check your inputs and try again.');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this guide? This action cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        console.log(`Deleting guide with ID: ${id}`);
        
        // Optimistic UI update - remove the guide from local state immediately
        setGuides(prev => prev.filter(guide => guide.id !== id));
        
        // For DELETE operations, we don't need to process response body
        const response = await apiRequest('DELETE', `/api/guides/${id}`);
        
        // Don't try to read the body for DELETE operations with 204 status
        if (response.status === 204) {
          return { success: true, id };
        }
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || response.statusText || 'Failed to delete guide');
        }
        
        return { success: true, id };
      } catch (error) {
        console.error(`Error deleting guide ${id}:`, error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Guide deletion successful:", data);
      toast({
        title: "Success", 
        description: "Guide deleted successfully!",
        variant: "default",
      });
      // Reset any form state or validation state
      resetForm();
      setShowAddForm(false);
      setEditingGuide(null);
      setError(null);
      setSuccessMessage(null);
    },
    onError: (error: Error) => {
      console.error("Guide deletion error handler:", error);
      // Revert our optimistic update by refreshing data
      queryClient.invalidateQueries({ queryKey: ['/api/guides'] });
      toast({
        title: "Error",
        description: error.message || "Failed to delete guide",
        variant: "destructive",
      });
    }
  });

  return (
    <DashboardLayout title="Tour Guide Management">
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
            <UserRound className="mr-2 h-6 w-6 text-purple-500" />
            {editingGuide ? 'Edit Tour Guide' : 'Your Tour Guides'}
          </h2>
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg flex items-center transition-colors"
            >
              <Plus className="mr-1 h-5 w-5" />
              Add New Guide
            </button>
          ) : (
            <button
              onClick={() => {
                setShowAddForm(false);
                setEditingGuide(null);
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
            <h3 className="text-lg font-medium mb-4">{editingGuide ? 'Edit Tour Guide Details' : 'Add New Tour Guide'}</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Guide Name*
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Enter guide name"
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
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    id="experience"
                    name="experience"
                    min="1"
                    value={formData.experience}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Years of experience"
                  />
                </div>
                
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Enter city"
                  />
                </div>
                
                <div>
                  <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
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
                    value={formData.contactPhone}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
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
                    value={formData.contactEmail}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Enter contact email"
                  />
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
                    {formData.isAvailable ? 'This guide is currently available for booking' : 'This guide is not available for booking'}
                  </p>
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Guide Description*
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    required
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Provide a brief description of the tour guide services and experience"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Languages
                </label>
                <div className="flex">
                  <div className="relative flex-grow">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Globe className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      placeholder="Add language (e.g., English, Spanish)"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddLanguage}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-r-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                  >
                    Add
                  </button>
                </div>
                
                {formData.languages.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.languages.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800"
                      >
                        {item}
                        <button
                          type="button"
                          onClick={() => handleRemoveLanguage(index)}
                          className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full bg-purple-200 text-purple-500 hover:bg-purple-300"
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
                  Specialties
                </label>
                <div className="flex">
                  <input
                    type="text"
                    value={expertise}
                    onChange={(e) => setExpertise(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Add specialty (e.g., Historical Sites, Nature Tours)"
                  />
                  <button
                    type="button"
                    onClick={handleAddExpertise}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-r-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                  >
                    Add
                  </button>
                </div>
                
                {formData.specialties.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.specialties.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800"
                      >
                        {item}
                        <button
                          type="button"
                          onClick={() => handleRemoveExpertise(index)}
                          className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full bg-indigo-200 text-indigo-500 hover:bg-indigo-300"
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
                  Guide Photos
                </label>
                <ImageUpload
                  entityId={editingGuide?.id || 'new'}
                  entityType="guide"
                  images={formData.images}
                  onImagesChange={handleImagesChange}
                />
              </div>
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  {editingGuide ? 'Update Guide' : 'Add Guide'}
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
        ) : guides.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-6 text-center">
            <UserRound className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No tour guides yet</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by adding your first tour guide.</p>
            {!showAddForm && (
              <div className="mt-6">
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  <Plus className="mr-2 h-5 w-5" />
                  Add New Guide
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide) => (
              <div key={guide.id} className="bg-white shadow rounded-lg overflow-hidden flex flex-col">
                <div className="h-48 bg-gray-200 relative">
                  {guide.images && guide.images.length > 0 ? (
                    <img
                      src={typeof guide.images[0] === 'string' 
                        ? guide.images[0] 
                        : guide.images[0].url 
                          ? (guide.images[0].url.startsWith('/') ? `${guide.images[0].url}` : guide.images[0].url)
                          : ''}
                      alt={guide.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <UserRound className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex space-x-1">
                    <button
                      onClick={() => handleEdit(guide)}
                      className="p-1.5 bg-white rounded-full shadow hover:bg-gray-100 transition-colors"
                    >
                      <Edit className="h-4 w-4 text-purple-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(guide.id)}
                      className="p-1.5 bg-white rounded-full shadow hover:bg-gray-100 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                  </div>
                  
                  <div className="absolute bottom-2 left-2">
                    <span 
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        guide.isAvailable 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {guide.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-lg font-semibold text-gray-900">{guide.name}</h3>
                  <p className="mt-1 text-gray-500 line-clamp-3 text-sm flex-1">{guide.description}</p>
                  <div className="mt-2">
                    <div className="flex items-center text-sm font-medium text-gray-900">
                      <DollarSign className="mr-1 h-4 w-4 text-gray-400" />
                      PKR {guide.pricePerDay.toLocaleString()} per day
                    </div>
                    {guide.experience && (
                      <div className="text-sm text-gray-600 mt-1">
                        {guide.experience} years of experience
                      </div>
                    )}
                    {(guide.city || guide.country) && (
                      <div className="text-sm text-gray-600 mt-1">
                        {[guide.city, guide.country].filter(Boolean).join(', ')}
                      </div>
                    )}
                    
                    {guide.contactPhone && (
                      <div className="flex items-center text-sm text-gray-600 mt-1">
                        <Phone className="mr-1.5 h-4 w-4 text-gray-400" />
                        {guide.contactPhone}
                      </div>
                    )}
                    
                    {guide.contactEmail && (
                      <div className="flex items-center text-sm text-gray-600 mt-1">
                        <Mail className="mr-1.5 h-4 w-4 text-gray-400" />
                        <span className="truncate">{guide.contactEmail}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center text-sm mt-2">
                      {guide.isAvailable ? (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="mr-1.5 h-4 w-4" />
                          Available for booking
                        </div>
                      ) : (
                        <div className="flex items-center text-red-600">
                          <XCircle className="mr-1.5 h-4 w-4" />
                          Not available
                        </div>
                      )}
                    </div>
                  </div>
                  {guide.languages && guide.languages.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Languages</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {guide.languages.map((lang, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {guide.specialties && guide.specialties.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Specialties</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {guide.specialties.map((specialty, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default GuidesPage;
