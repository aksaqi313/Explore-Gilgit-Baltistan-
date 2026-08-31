import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Utensils, Edit, Trash2, Plus, MapPin, DollarSign, Loader2, Phone, Mail, Clock, Star } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import ImageUpload from '../components/ImageUpload';
import ReviewsSection from '../components/ReviewsSection';

interface MenuItem {
  id?: number;
  name: string; 
  description: string; 
  price: number; 
  category: string;
  images?: Array<{ id: string; url: string }>;
}

interface Restaurant {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  cuisineType: string;
  cuisineTypes?: string[];
  priceRange: string;
  menuItems: MenuItem[];
  images: Array<{ id: string; url: string }>;
  openingHours: Array<{ day: string; open: string; close: string }>;
  contactPhone?: string;
  contactEmail?: string;
  averageRating?: number;
  reviewCount?: number;
}

const priceRangeOptions = [
  { value: '$', label: '$ (Budget)' },
  { value: '$$', label: '$$ (Moderate)' },
  { value: '$$$', label: '$$$ (Expensive)' },
  { value: '$$$$', label: '$$$$ (Premium)' }
];
const cuisineTypeOptions = [
  'Italian', 'Chinese', 'Japanese', 'Mexican', 'Indian', 
  'French', 'Thai', 'Mediterranean', 'American', 'Spanish',
  'Korean', 'Vietnamese', 'Greek', 'Lebanese', 'Brazilian',
  'Turkish', 'Fusion', 'Seafood', 'Steakhouse', 'Vegetarian',
  'Vegan', 'Pakistani', 'Punjabi', 'Sindhi', 'Balochi', 'Pashtun',
  'Kashmiri', 'Mughlai', 'Street Food', 'Barbecue', 'Desi', 'Other'
];

const RestaurantsPage: React.FC = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  
  // Form validation states
  const [restaurantFieldErrors, setRestaurantFieldErrors] = useState<Record<string, string>>({});
  const [menuItemFieldErrors, setMenuItemFieldErrors] = useState<Record<string, string>>({});
  const [touchedRestaurantFields, setTouchedRestaurantFields] = useState<Record<string, boolean>>({});
  const [touchedMenuItemFields, setTouchedMenuItemFields] = useState<Record<string, boolean>>({});
  
  // Fetch restaurants using React Query
  const { 
    data: restaurantsData, 
    isLoading,
    isError 
  } = useQuery<Restaurant[]>({
    queryKey: ['/api/restaurants'],
    staleTime: 60000, // 1 minute
    select: (data) => {
      // Ensure the data is always an array
      return Array.isArray(data) ? data : [];
    }
  });

  // Add local restaurants state
  const [localRestaurants, setLocalRestaurants] = useState<Restaurant[]>([]);

  // Update useEffect to keep localRestaurants in sync with fetched data
  useEffect(() => {
    if (restaurantsData) {
      setLocalRestaurants(restaurantsData);
    }
  }, [restaurantsData]);
  
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [customCuisine, setCustomCuisine] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    country: '',
    cuisineType: '',
    cuisineTypes: [] as string[],
    priceRange: '$',
    menuItems: [] as MenuItem[],
    images: [] as Array<{ id: string; url: string }>,
    openingHours: [
      { day: 'Monday', open: '12:00', close: '12:00' },
      { day: 'Tuesday', open: '12:00', close: '12:00' },
      { day: 'Wednesday', open: '12:00', close: '12:00' },
      { day: 'Thursday', open: '12:00', close: '12:00' },
      { day: 'Friday', open: '12:00', close: '12:00' },
      { day: 'Saturday', open: '12:00', close: '12:00' },
      { day: 'Sunday', open: '12:00', close: '12:00' }
    ] as Array<{ day: string; open: string; close: string }>,
    contactPhone: '',
    contactEmail: ''
  });
  
  const [menuItem, setMenuItem] = useState<MenuItem>({ 
    name: '', 
    description: '', 
    price: 0, 
    category: '',
    images: [] 
  });
  const [editingMenuItemIndex, setEditingMenuItemIndex] = useState<number | null>(null);
  
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  // Track whether menu item form is active
  const [showMenuItemForm, setShowMenuItemForm] = useState(false);

  // State to track which restaurants have expanded menu views
  const [expandedMenus, setExpandedMenus] = useState<Record<number, boolean>>({});

  // Toggle expanded menu view
  const toggleMenuExpanded = (restaurantId: number) => {
    setExpandedMenus(prev => ({
      ...prev,
      [restaurantId]: !prev[restaurantId]
    }));
  };

  // Function to toggle menu item form visibility
  const toggleMenuItemForm = (show: boolean) => {
    setShowMenuItemForm(show);
    if (show) {
      // Reset the menu item form when opening
      setMenuItem({
        name: '',
        description: '',
        price: 0,
        category: '',
        images: []
      });
      setMenuItemFieldErrors({});
      setTouchedMenuItemFields({});
      
      // Scroll to the form when it becomes visible
      setTimeout(() => {
        document.getElementById('menu-item-form')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: Omit<Restaurant, 'id'>) => {
      try {
        console.log("Creating restaurant with data:", data);
        const res = await apiRequest('POST', '/api/restaurants', data);
        const responseData = await res.json();
        console.log("Restaurant creation response:", responseData);
        return responseData;
      } catch (error) {
        console.error("Restaurant creation error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Restaurant created successfully:", data);
      // Add the new restaurant to our local state
      setLocalRestaurants(prev => [...prev, data]);
      toast({
        title: "Success",
        description: "Restaurant added successfully!",
        variant: "default",
      });
      resetForm();
      setShowAddForm(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add restaurant",
        variant: "destructive",
      });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Restaurant> }) => {
      try {
        console.log(`Updating restaurant ${id} with data:`, data);
        const res = await apiRequest('PUT', `/api/restaurants/${id}`, data);
        const responseData = await res.json();
        console.log("Restaurant update response:", responseData);
        return responseData;
      } catch (error) {
        console.error(`Restaurant update error for restaurant ${id}:`, error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Restaurant updated successfully:", data);
      // Update the restaurant in our local state
      setLocalRestaurants(prev => prev.map(restaurant => 
        restaurant.id === data.id ? data : restaurant
      ));
      toast({
        title: "Success",
        description: "Restaurant updated successfully!",
        variant: "default",
      });
      resetForm();
      setShowAddForm(false);
      setEditingRestaurant(null);
    },
    onError: (error: Error) => {
      console.error("Restaurant update error handler:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update restaurant",
        variant: "destructive",
      });
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        console.log(`Deleting restaurant with ID: ${id}`);
        
        // Optimistic UI update - remove the restaurant from local state immediately
        setLocalRestaurants(prev => prev.filter(restaurant => restaurant.id !== id));
        
        // For DELETE operations, we don't need to process response body
        const response = await fetch(`/api/restaurants/${id}`, {
          method: 'DELETE',
          credentials: "include"
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || response.statusText || 'Failed to delete restaurant');
        }
        
        return { success: true, id };
      } catch (error) {
        console.error(`Error deleting restaurant ${id}:`, error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Restaurant deletion successful:", data);
      toast({
        title: "Success",
        description: "Restaurant deleted successfully!",
        variant: "default",
      });
      
      // No need to invalidate queries since we've already updated local state
    },
    onError: (error: Error) => {
      console.error("Restaurant deletion error handler:", error);
      // Revert our optimistic update by refreshing data
      queryClient.invalidateQueries({ queryKey: ['/api/restaurants'] });
      toast({
        title: "Error",
        description: error.message || "Failed to delete restaurant",
        variant: "destructive",
      });
    }
  });

  // Enhanced handleChange to track touched fields and properly clear errors
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Mark field as touched
    setTouchedRestaurantFields(prev => ({
      ...prev,
      [name]: true
    }));
    
    // Clear error when field is valid
    if (restaurantFieldErrors[name]) {
      // Check if the new value fixes the error
      if (
        (name === 'name' && value.trim() !== '') ||
        (name === 'description' && value.trim() !== '') ||
        (name === 'address' && value.trim() !== '') ||
        (name === 'city' && value.trim() !== '') ||
        (name === 'country' && value.trim() !== '') ||
        (name === 'cuisineType' && value.trim() !== '')
      ) {
        setRestaurantFieldErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    }
  };

  // Enhanced handleMenuItemChange to track touched fields and properly clear errors
  const handleMenuItemChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMenuItem(prev => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) || 0 : value
    }));
    
    // Mark field as touched
    setTouchedMenuItemFields(prev => ({
      ...prev,
      [name]: true
    }));
    
    // Clear error when field is valid
    if (menuItemFieldErrors[name]) {
      // Check if the new value fixes the error
      if (
        (name === 'name' && value.trim() !== '') ||
        (name === 'category' && value.trim() !== '') ||
        (name === 'price' && parseFloat(value) > 0)
      ) {
        setMenuItemFieldErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    }
  };

  // Validate menu item form
  const validateMenuItemForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!menuItem.name || menuItem.name.trim() === '') {
      newErrors.name = 'Item name is required';
    }
    
    if (!menuItem.category || menuItem.category.trim() === '') {
      newErrors.category = 'Category is required';
    }
    
    if (menuItem.price <= 0) {
      newErrors.price = 'Price must be greater than 0';
    }
    
    setMenuItemFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddMenuItem = () => {
    const isValid = validateMenuItemForm();
    if (!isValid) return;
    
    const newMenuItem = {
      ...menuItem,
      id: editingMenuItemIndex !== null && formData.menuItems[editingMenuItemIndex]?.id 
        ? formData.menuItems[editingMenuItemIndex].id 
        : Date.now()
    };
    
      if (editingMenuItemIndex !== null) {
        // Update existing menu item
        setFormData(prev => {
          const updatedMenuItems = [...prev.menuItems];
        updatedMenuItems[editingMenuItemIndex] = newMenuItem;
          return {
            ...prev,
            menuItems: updatedMenuItems
          };
        });
        setEditingMenuItemIndex(null);
      } else {
        // Add new menu item
        setFormData(prev => ({
          ...prev,
        menuItems: [...prev.menuItems, newMenuItem]
        }));
      }
      
      // Reset menu item form
      setMenuItem({ 
        name: '', 
        description: '', 
        price: 0, 
        category: '',
        images: []
      });
    setMenuItemFieldErrors({});
    setTouchedMenuItemFields({});
    
    // Hide the form after adding item
    toggleMenuItemForm(false);
    
    // Show success message
    toast({
      title: "Success",
      description: editingMenuItemIndex !== null ? "Menu item updated!" : "Menu item added!",
      variant: "default",
    });
  };

  const handleRemoveMenuItem = (index: number) => {
    if (window.confirm('Are you sure you want to remove this menu item?')) {
    setFormData(prev => ({
      ...prev,
      menuItems: prev.menuItems.filter((_, i) => i !== index)
    }));
    }
  };

  const handleEditMenuItem = (index: number) => {
    const item = formData.menuItems[index];
    setMenuItem({
      ...item,
      images: item.images || []
    });
    setEditingMenuItemIndex(index);
    setMenuItemFieldErrors({});
    setTouchedMenuItemFields({});
    // Show the menu item form when editing
    setShowMenuItemForm(true);
    // Scroll to the form after it's visible
    setTimeout(() => {
      document.getElementById('menu-item-form')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleImagesChange = (images: Array<{ id: string; url: string }>) => {
    setFormData(prev => ({
      ...prev,
      images
    }));
  };
  
  const handleMenuItemImagesChange = (images: Array<{ id: string; url: string }>) => {
    setMenuItem(prev => ({
      ...prev,
      images
    }));
  };

  const handleOpeningHoursChange = (day: string, field: string, value: string) => {
    setFormData(prev => {
      const updatedHours = prev.openingHours.map(item => {
        if (item.day === day) {
          return { ...item, [field]: value };
        }
        return item;
      });
      return {
        ...prev,
        openingHours: updatedHours
      };
    });
  };

  // Validate restaurant form
  const validateRestaurantForm = (isEditMode: boolean): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Only validate touched fields in edit mode, all fields in create mode
    const fieldsToValidate = isEditMode ? Object.keys(touchedRestaurantFields) : [
      'name', 'description', 'address', 'city', 'country', 'cuisineType', 'priceRange'
    ];
    
    fieldsToValidate.forEach(field => {
      if (field === 'name' && (!formData.name || formData.name.trim() === '')) {
        newErrors.name = 'Restaurant name is required';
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
      
      if (field === 'cuisineType' && (!formData.cuisineTypes || formData.cuisineTypes.length === 0)) {
        newErrors.cuisineType = 'Select at least one cuisine type';
      }
    });
    
    setRestaurantFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      address: '',
      city: '',
      country: '',
      cuisineType: '',
      cuisineTypes: [],
      priceRange: '$',
      menuItems: [],
      images: [],
      openingHours: [
        { day: 'Monday', open: '12:00', close: '12:00' },
        { day: 'Tuesday', open: '12:00', close: '12:00' },
        { day: 'Wednesday', open: '12:00', close: '12:00' },
        { day: 'Thursday', open: '12:00', close: '12:00' },
        { day: 'Friday', open: '12:00', close: '12:00' },
        { day: 'Saturday', open: '12:00', close: '12:00' },
        { day: 'Sunday', open: '12:00', close: '12:00' }
      ],
      contactPhone: '',
      contactEmail: ''
    });
    
    setMenuItem({ 
      name: '', 
      description: '', 
      price: 0, 
      category: '',
      images: [] 
    });
    
    setEditingMenuItemIndex(null);
    setError(null);
    setSuccessMessage(null);
    setRestaurantFieldErrors({});
    setMenuItemFieldErrors({});
    setTouchedRestaurantFields({});
    setTouchedMenuItemFields({});
    setSelectedCuisines([]);
    setCustomCuisine('');
    setShowMenuItemForm(false);
  };

  const handleEdit = (restaurant: Restaurant) => {
    setEditingRestaurant(restaurant);
    
    // Handle multiple cuisines if available
    const cuisineArray = restaurant.cuisineTypes || 
      (restaurant.cuisineType ? restaurant.cuisineType.split(', ').filter(c => c.trim() !== '') : []);
    
    setSelectedCuisines(cuisineArray);
    
    setFormData({
      name: restaurant.name,
      description: restaurant.description,
      address: restaurant.address,
      city: restaurant.city,
      country: restaurant.country,
      cuisineType: restaurant.cuisineType,
      cuisineTypes: cuisineArray,
      priceRange: restaurant.priceRange,
      menuItems: restaurant.menuItems || [],
      images: restaurant.images || [],
      openingHours: restaurant.openingHours || [
        { day: 'Monday', open: '12:00', close: '12:00' },
        { day: 'Tuesday', open: '12:00', close: '12:00' },
        { day: 'Wednesday', open: '12:00', close: '12:00' },
        { day: 'Thursday', open: '12:00', close: '12:00' },
        { day: 'Friday', open: '12:00', close: '12:00' },
        { day: 'Saturday', open: '12:00', close: '12:00' },
        { day: 'Sunday', open: '12:00', close: '12:00' }
      ],
      contactPhone: restaurant.contactPhone || '',
      contactEmail: restaurant.contactEmail || ''
    });
    setShowAddForm(true);
    
    // Don't show menu item form initially, even when editing
    setShowMenuItemForm(false);
    
    // Reset validation state
    setRestaurantFieldErrors({});
    setTouchedRestaurantFields({});
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validation of all required fields before submission
    const requiredFields = {
      name: formData.name,
      description: formData.description,
      address: formData.address,
      city: formData.city,
      country: formData.country
    };
    
    let hasErrors = false;
    const newErrors: Record<string, string> = {...restaurantFieldErrors};
    
    Object.entries(requiredFields).forEach(([fieldName, value]) => {
      if (typeof value === 'string' && value.trim() === '') {
        newErrors[fieldName] = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
        hasErrors = true;
      } else {
        newErrors[fieldName] = '';
      }
    });
    
    // Check cuisines
    if (!formData.cuisineTypes || formData.cuisineTypes.length === 0) {
      newErrors.cuisineType = 'Select at least one cuisine type';
      hasErrors = true;
    } else {
      newErrors.cuisineType = '';
    }
    
    // Check if menu items are valid (only if user has started adding them)
    if (showMenuItemForm) {
      // If menu item form is open but not filled out properly
      if (
        (menuItem.name && menuItem.name.trim() !== '') || 
        (menuItem.category && menuItem.category.trim() !== '') ||
        menuItem.price > 0
      ) {
        // User has partially filled out menu item form
        toast({
          title: "Warning",
          description: "Please complete or cancel the menu item form before submitting",
          variant: "destructive",
        });
        
        // Scroll to menu item form
        document.getElementById('menu-item-form')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    
    setRestaurantFieldErrors(newErrors);
    
    // Don't proceed if there are validation errors
    if (hasErrors) {
      return;
    }
    
    // All validation passed, submit the form
      if (editingRestaurant) {
        updateMutation.mutate({ id: editingRestaurant.id, data: formData });
      } else {
        createMutation.mutate(formData as Omit<Restaurant, 'id'>);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this restaurant? This action cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  // Check if the form has any errors
  const hasFormErrors = () => {
    // Check if any field has a non-empty error message
    return Object.values(restaurantFieldErrors).some(errorMsg => errorMsg !== '');
  };

  // Check if the menu item form has errors
  const hasMenuItemFormErrors = () => {
    // Check if any field has a non-empty error message
    return Object.values(menuItemFieldErrors).some(errorMsg => errorMsg !== '');
  };

  // Update cuisine types handler
  const handleCuisineChange = (cuisine: string) => {
    setSelectedCuisines(prev => {
      const updatedCuisines = prev.includes(cuisine) 
        ? prev.filter(item => item !== cuisine)
        : [...prev, cuisine];
      
    setFormData(prev => ({
      ...prev,
        cuisineTypes: updatedCuisines,
        cuisineType: updatedCuisines.join(', ')
      }));
      
      return updatedCuisines;
    });
  };

  // Add custom cuisine
  const handleAddCustomCuisine = () => {
    if (customCuisine.trim() !== '') {
      const newCuisine = customCuisine.trim();
      setSelectedCuisines(prev => {
        const updatedCuisines = [...prev, newCuisine];
        setFormData(prev => ({
          ...prev,
          cuisineTypes: updatedCuisines,
          cuisineType: updatedCuisines.join(', ')
        }));
        return updatedCuisines;
      });
      setCustomCuisine('');
    }
  };

  // Function to get price range label
  const getPriceRangeLabel = (priceRange: string): string => {
    switch (priceRange) {
      case '$':
        return '$ (Budget)';
      case '$$':
        return '$$ (Moderate)';
      case '$$$':
        return '$$$ (Expensive)';
      case '$$$$':
        return '$$$$ (Premium)';
      default:
        return priceRange;
    }
  };

  return (
    <DashboardLayout title="Restaurant Management">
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
            <Utensils className="mr-2 h-6 w-6 text-orange-500" />
            {editingRestaurant ? 'Edit Restaurant' : 'Your Restaurants'}
          </h2>
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded-lg flex items-center transition-colors"
            >
              <Plus className="mr-1 h-5 w-5" />
              Add New Restaurant
            </button>
          ) : (
            <button
              onClick={() => {
                setShowAddForm(false);
                setEditingRestaurant(null);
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
            <h3 className="text-lg font-medium mb-4">{editingRestaurant ? 'Edit Restaurant Details' : 'Add New Restaurant'}</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Restaurant Name*
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                      restaurantFieldErrors.name ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Enter restaurant name"
                    aria-invalid={!!restaurantFieldErrors.name}
                    aria-describedby={restaurantFieldErrors.name ? "name-error" : undefined}
                  />
                  {restaurantFieldErrors.name && (
                    <p className="error-message" id="name-error">
                      {restaurantFieldErrors.name}
                    </p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="cuisineType" className="block text-sm font-medium text-gray-700 mb-1">
                    Cuisine Types* (Select all that apply)
                  </label>
                  <div className="mt-2 border border-gray-300 rounded-md p-3 shadow-sm max-h-64 overflow-y-auto">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {cuisineTypeOptions.map(cuisine => (
                        <div key={cuisine} className="flex items-center">
                          <input
                            type="checkbox"
                            id={`cuisine-${cuisine}`}
                            checked={selectedCuisines.includes(cuisine)}
                            onChange={() => handleCuisineChange(cuisine)}
                            className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                          />
                          <label 
                            htmlFor={`cuisine-${cuisine}`} 
                            className="ml-2 block text-sm text-gray-700"
                          >
                            {cuisine}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-2">
                    <div className="flex mt-2">
                      <input
                        type="text"
                        placeholder="Add custom cuisine type"
                        value={customCuisine}
                        onChange={(e) => setCustomCuisine(e.target.value)}
                        className="flex-1 block w-full rounded-l-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomCuisine}
                        disabled={!customCuisine.trim()}
                        className="inline-flex items-center px-3 py-2 border border-l-0 border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-r-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:bg-gray-300"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {selectedCuisines.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600">Selected cuisines:</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedCuisines.map(cuisine => (
                          <span key={cuisine} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                            {cuisine}
                            <button
                              type="button"
                              onClick={() => handleCuisineChange(cuisine)}
                              className="ml-1.5 inline-flex items-center justify-center w-4 h-4 bg-orange-200 rounded-full text-orange-700 hover:bg-orange-300 hover:text-orange-800"
                            >
                              &times;
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {restaurantFieldErrors.cuisineType && (
                    <p className="error-message mt-2" id="cuisine-error">
                      {restaurantFieldErrors.cuisineType}
                    </p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="priceRange" className="block text-sm font-medium text-gray-700 mb-1">
                    Price Range*
                  </label>
                  <select
                    id="priceRange"
                    name="priceRange"
                    required
                    value={formData.priceRange}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="$">$ (Budget)</option>
                    <option value="$$">$$ (Moderate)</option>
                    <option value="$$$">$$$ (Expensive)</option>
                    <option value="$$$$">$$$$ (Premium)</option>
                  </select>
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
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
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
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                      placeholder="restaurant@example.com"
                    />
                  </div>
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
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                      restaurantFieldErrors.description ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Describe your restaurant"
                    aria-invalid={!!restaurantFieldErrors.description}
                    aria-describedby={restaurantFieldErrors.description ? "description-error" : undefined}
                  />
                  {restaurantFieldErrors.description && (
                    <p className="error-message" id="description-error">
                      {restaurantFieldErrors.description}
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
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                      restaurantFieldErrors.address ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Enter full address"
                    aria-invalid={!!restaurantFieldErrors.address}
                    aria-describedby={restaurantFieldErrors.address ? "address-error" : undefined}
                  />
                  {restaurantFieldErrors.address && (
                    <p className="error-message" id="address-error">
                      {restaurantFieldErrors.address}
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
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                      restaurantFieldErrors.city ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Enter city"
                    aria-invalid={!!restaurantFieldErrors.city}
                    aria-describedby={restaurantFieldErrors.city ? "city-error" : undefined}
                  />
                  {restaurantFieldErrors.city && (
                    <p className="error-message" id="city-error">
                      {restaurantFieldErrors.city}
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
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                      restaurantFieldErrors.country ? 'form-field-error' : 'border-gray-300'
                    }`}
                    placeholder="Enter country"
                    aria-invalid={!!restaurantFieldErrors.country}
                    aria-describedby={restaurantFieldErrors.country ? "country-error" : undefined}
                  />
                  {restaurantFieldErrors.country && (
                    <p className="error-message" id="country-error">
                      {restaurantFieldErrors.country}
                    </p>
                  )}
                </div>
                </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Opening Hours
                  </label>
                <div className="space-y-3">
                  {formData.openingHours.map((item, index) => (
                    <div key={index} className="grid grid-cols-3 gap-3">
                      <div className="col-span-1">
                        <label className="block text-sm font-medium text-gray-500">{item.day}</label>
                </div>
                      <div className="col-span-1">
                            <input
                              type="time"
                          value={item.open}
                          onChange={(e) => handleOpeningHoursChange(item.day, 'open', e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                            />
                          </div>
                      <div className="col-span-1">
                            <input
                              type="time"
                          value={item.close}
                          onChange={(e) => handleOpeningHoursChange(item.day, 'close', e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                        />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
              
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Restaurant Images
                </label>
                <ImageUpload
                  entityId={editingRestaurant?.id || 'new'}
                  entityType="restaurant"
                  images={formData.images}
                  onImagesChange={handleImagesChange}
                />
              </div>
              
              {/* Menu Items Section */}
              <div className="mt-8 border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-medium text-gray-900 flex items-center">
                    <Utensils className="mr-2 h-5 w-5 text-orange-500" />
                    Menu Items (Optional)
                  </h4>
                  <button
                    type="button"
                    onClick={() => toggleMenuItemForm(true)}
                    className="px-3 py-1.5 text-sm bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-md transition-colors"
                  >
                    Add Menu Item
                  </button>
                </div>
                
                {showMenuItemForm && (
                  <div id="menu-item-form" className="bg-gray-50 p-4 rounded-lg mb-4">
                    <h5 className="text-md font-medium mb-3">
                      {editingMenuItemIndex !== null ? 'Edit Menu Item' : 'Add New Menu Item'}
                    </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                        <label htmlFor="menuItemName" className="block text-sm font-medium text-gray-700 mb-1">
                          Item Name*
                        </label>
                    <input
                      type="text"
                          id="menuItemName"
                          name="name"
                          required
                      value={menuItem.name}
                      onChange={handleMenuItemChange}
                          className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                            menuItemFieldErrors.name ? 'form-field-error' : 'border-gray-300'
                          }`}
                          placeholder="Item name"
                          aria-invalid={!!menuItemFieldErrors.name}
                          aria-describedby={menuItemFieldErrors.name ? "item-name-error" : undefined}
                        />
                        {menuItemFieldErrors.name && (
                          <p className="error-message" id="item-name-error">
                            {menuItemFieldErrors.name}
                          </p>
                        )}
                  </div>
                      
                  <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                          Category*
                        </label>
                    <input
                      type="text"
                          id="category"
                          name="category"
                          required
                      value={menuItem.category}
                      onChange={handleMenuItemChange}
                          className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                            menuItemFieldErrors.category ? 'form-field-error' : 'border-gray-300'
                          }`}
                          placeholder="Appetizer, Main, Dessert, etc."
                          aria-invalid={!!menuItemFieldErrors.category}
                          aria-describedby={menuItemFieldErrors.category ? "category-error" : undefined}
                        />
                        {menuItemFieldErrors.category && (
                          <p className="error-message" id="category-error">
                            {menuItemFieldErrors.category}
                          </p>
                        )}
                  </div>
                      
                  <div>
                        <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                          Price (PKR)*
                        </label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <DollarSign className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="number"
                            id="price"
                        name="price"
                            required
                            min="1"
                            value={menuItem.price}
                            onChange={handleMenuItemChange}
                            className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                              menuItemFieldErrors.price ? 'form-field-error' : 'border-gray-300'
                            }`}
                            aria-invalid={!!menuItemFieldErrors.price}
                            aria-describedby={menuItemFieldErrors.price ? "item-price-error" : undefined}
                      />
                    </div>
                        {menuItemFieldErrors.price && (
                          <p className="error-message" id="item-price-error">
                            {menuItemFieldErrors.price}
                          </p>
                        )}
                  </div>
                      
                      <div className="md:col-span-2">
                        <label htmlFor="itemDescription" className="block text-sm font-medium text-gray-700 mb-1">
                          Description
                        </label>
                    <textarea
                          id="itemDescription"
                          name="description"
                      value={menuItem.description}
                      onChange={handleMenuItemChange}
                          rows={3}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                          placeholder="Describe this menu item"
                    />
                  </div>
                    </div>
                    
                    <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Item Images
                    </label>
                    <ImageUpload 
                        entityId={`menuitem-${editingMenuItemIndex !== null ? formData.menuItems[editingMenuItemIndex]?.id || 'edit' : 'new'}`}
                        entityType="menuitem"
                        images={menuItem.images || []}
                      onImagesChange={handleMenuItemImagesChange}
                    />
                  </div>
                    
                    <div className="mt-4 flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={() => {
                          toggleMenuItemForm(false);
                          setEditingMenuItemIndex(null);
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                      >
                        Cancel
                      </button>
                    <button
                      type="button"
                      onClick={handleAddMenuItem}
                        disabled={hasMenuItemFormErrors()}
                        className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                          hasMenuItemFormErrors() 
                            ? 'bg-gray-400 cursor-not-allowed' 
                            : 'bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500'
                        }`}
                      >
                        {hasMenuItemFormErrors() 
                          ? 'Please fix form errors' 
                          : (editingMenuItemIndex !== null ? 'Update Item' : 'Add Item')
                        }
                    </button>
                  </div>
                </div>
                )}
                
                {formData.menuItems.length > 0 ? (
                  <div className="mt-3 border rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Item Details
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Category
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Price
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {formData.menuItems.map((item, index) => (
                          <tr key={item.id || index}>
                            <td className="px-6 py-4 text-sm">
                              <div className="flex items-center">
                                {item.images && item.images.length > 0 && (
                                  <div className="flex-shrink-0 h-16 w-16 mr-4">
                                    <img 
                                      src={item.images[0].url} 
                                      alt={item.name} 
                                      className="h-16 w-16 rounded-md object-cover"
                                    />
                                  </div>
                                )}
                                <div>
                                  <div className="font-medium text-gray-900">{item.name}</div>
                                  {item.description && (
                                    <div className="text-gray-500 line-clamp-2">{item.description}</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {item.category}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                              PKR {item.price}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button
                                  type="button"
                                onClick={() => handleEditMenuItem(index)}
                                className="text-orange-600 hover:text-orange-900 mr-3"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMenuItem(index)}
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
                    <Utensils className="mx-auto h-10 w-10 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No menu items added</h3>
                    <p className="mt-1 text-sm text-gray-500">Get started by adding menu items to your restaurant.</p>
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
                        ? 'bg-orange-400 disabled:cursor-not-allowed'
                        : 'bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500'
                  }`}
                >
                  {(createMutation.isPending || updateMutation.isPending) ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {editingRestaurant ? 'Updating...' : 'Adding...'}
                    </>
                  ) : hasFormErrors() ? (
                    'Please fix form errors'
                  ) : (
                    editingRestaurant ? 'Update Restaurant' : 'Add Restaurant'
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
                <p className="text-sm text-red-700">Failed to load restaurants. Please try again later.</p>
              </div>
            </div>
          </div>
        ) : !localRestaurants || localRestaurants.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-6 text-center">
            <Utensils className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No restaurants yet</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by adding your first restaurant.</p>
            {!showAddForm && (
              <div className="mt-6">
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                >
                  <Plus className="mr-2 h-5 w-5" />
                  Add New Restaurant
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {localRestaurants.map((restaurant) => (
              <div key={restaurant.id} className="bg-white shadow rounded-lg overflow-hidden flex flex-col">
                <div className="h-48 bg-gray-200 relative">
                  {restaurant.images && restaurant.images.length > 0 ? (
                    <img
                      src={typeof restaurant.images[0] === 'string' 
                        ? restaurant.images[0] 
                        : restaurant.images[0].url 
                          ? (restaurant.images[0].url.startsWith('/') ? `${restaurant.images[0].url}` : restaurant.images[0].url)
                          : ''}
                      alt={restaurant.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <Utensils className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex space-x-1">
                    <button
                      onClick={() => handleEdit(restaurant)}
                      className="p-1.5 bg-white rounded-full shadow hover:bg-gray-100 transition-colors"
                    >
                      <Edit className="h-4 w-4 text-orange-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(restaurant.id)}
                      className="p-1.5 bg-white rounded-full shadow hover:bg-gray-100 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-900">{restaurant.name}</h3>
                  <p className="mt-1 text-gray-500 line-clamp-2 text-sm flex-1">{restaurant.description}</p>
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="mr-1 h-4 w-4 text-gray-400" />
                      {restaurant.city}, {restaurant.country}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Utensils className="mr-1 h-4 w-4 text-gray-400" />
                      {restaurant.cuisineTypes && restaurant.cuisineTypes.length > 0 
                        ? restaurant.cuisineTypes.join(', ')
                        : restaurant.cuisineType}
                    </div>
                    <div className="flex items-center text-sm text-gray-900 font-medium">
                      <DollarSign className="mr-1 h-4 w-4 text-gray-400" />
                      {getPriceRangeLabel(restaurant.priceRange)}
                    </div>
                          {restaurant.contactPhone && (
                      <div className="flex items-center text-sm text-gray-600">
                              <Phone className="mr-1 h-4 w-4 text-gray-400" />
                              {restaurant.contactPhone}
                            </div>
                          )}
                          {restaurant.contactEmail && (
                      <div className="flex items-center text-sm text-gray-600">
                              <Mail className="mr-1 h-4 w-4 text-gray-400" />
                              {restaurant.contactEmail}
                            </div>
                          )}
                    
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <Star className={`mr-1 h-4 w-4 ${restaurant.averageRating ? 'text-yellow-400' : 'text-gray-400'}`} />
                      {restaurant.averageRating 
                        ? `${restaurant.averageRating.toFixed(1)} (${restaurant.reviewCount} reviews)` 
                        : "No reviews yet"}
                        </div>
                    
                    {/* Menu Items Section */}
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700 flex items-center">
                          <Utensils className="mr-1 h-3.5 w-3.5 text-orange-500" />
                          Menu Items
                          </span>
                        
                        <div className="flex space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRestaurant(restaurant);
                              setShowAddForm(true);
                              setShowMenuItemForm(true);
                              window.scrollTo(0, 0);
                              setTimeout(() => {
                                document.getElementById('menu-item-form')?.scrollIntoView({ behavior: 'smooth' });
                              }, 500);
                            }}
                            className="text-xs text-orange-600 hover:text-orange-800"
                          >
                            {restaurant.menuItems?.length > 0 ? 'Add more' : 'Add items'}
                          </button>
                          
                          {restaurant.menuItems?.length > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleMenuExpanded(restaurant.id)}
                              className="text-xs text-blue-600 hover:text-blue-800"
                            >
                              {expandedMenus[restaurant.id] ? 'Hide menu' : 'Show menu'}
                            </button>
                    )}
                  </div>
                      </div>
                      
                      {restaurant.menuItems?.length === 0 ? (
                        <p className="text-xs text-gray-500 mt-1">No menu items added yet</p>
                      ) : (
                        <div className="mt-1">
                          <p className="text-xs text-gray-500">
                            {restaurant.menuItems?.length} {restaurant.menuItems?.length === 1 ? 'item' : 'items'} on the menu
                          </p>
                          
                          {expandedMenus[restaurant.id] && (
                            <div className="mt-3 space-y-3">
                              {restaurant.menuItems?.map((item, idx) => (
                                <div key={idx} className="flex pb-3 border-b border-gray-100 last:border-0">
                            {item.images && item.images.length > 0 && (
                                    <div className="w-16 h-16 rounded-md overflow-hidden mr-3 flex-shrink-0">
                                      <img 
                                        src={item.images[0].url} 
                                  alt={item.name} 
                                        className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                                  <div className="flex-1">
                                    <div className="flex justify-between">
                                      <span className="font-medium text-sm">{item.name}</span>
                                      <span className="text-sm font-medium">PKR {item.price}</span>
                            </div>
                                    <p className="text-xs text-gray-500 mt-0.5">{item.category}</p>
                                    {item.description && (
                                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">{item.description}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                    </div>
                  )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {selectedRestaurant && (
          <div className="mt-8 bg-white shadow-md rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Reviews for {selectedRestaurant.name}</h3>
              <button
                onClick={() => setSelectedRestaurant(null)}
                className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Close
              </button>
            </div>
            
            <ReviewsSection 
              serviceType="restaurant" 
              serviceId={selectedRestaurant.id} 
              isOwner={true} 
            />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RestaurantsPage;
