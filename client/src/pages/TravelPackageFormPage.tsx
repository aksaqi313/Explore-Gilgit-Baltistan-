import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Briefcase, ArrowLeft, MapPin, Calendar, Users, DollarSign, Upload, X, Plus, Minus, Mail, Phone } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../hooks/use-auth';
import { useToast } from '../hooks/use-toast';
import axios from '../utils/axios';
import Loader from '../components/Loader';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ImageUpload from '../components/ImageUpload';
import * as z from 'zod';

// Define form schema
const travelPackageSchema = z.object({
  name: z.string().min(3, { message: 'Name must be at least 3 characters long' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters long' }),
  location: z.string().min(3, { message: 'Location is required' }),
  city: z.string().min(1, { message: 'City is required' }),
  country: z.string().min(1, { message: 'Country is required' }),
  price_per_person: z.coerce.number().min(1, { message: 'Price must be at least 1' }),
  duration: z.coerce.number().min(1, { message: 'Duration must be at least 1 day' }),
  max_group_size: z.coerce.number().min(1, { message: 'Group size must be at least 1' }),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  contact_phone: z.string().optional(),
  contact_email: z.string().email({ message: 'Please enter a valid email address' }).optional(),
  is_available: z.boolean().default(true),
});

// Interface for form data
type TravelPackageFormData = z.infer<typeof travelPackageSchema> & {
  included: string[];
  excluded: string[];
  itinerary: { day: number; title: string; description: string }[];
  images: string[];
  start_dates: string[];
  special_offers: { title: string; description: string; discount_percentage: number }[];
};

const TravelPackageFormPage: React.FC = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // For UI state management
  const [included, setIncluded] = useState<string[]>(['']);
  const [excluded, setExcluded] = useState<string[]>(['']);
  const [itinerary, setItinerary] = useState<{day: number; title: string; description: string}[]>([{day: 1, title: '', description: ''}]);
  const [startDates, setStartDates] = useState<string[]>(['']);
  const [specialOffers, setSpecialOffers] = useState<{title: string; description: string; discount_percentage: number}[]>([{title: '', description: '', discount_percentage: 0}]);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form
  const form = useForm<TravelPackageFormData>({
    resolver: zodResolver(travelPackageSchema),
    defaultValues: {
      name: '',
      description: '',
      location: '',
      city: '',
      country: '',
      price_per_person: 0,
      duration: 1,
      max_group_size: 10,
      difficulty: 'medium',
      contact_phone: '',
      contact_email: '',
      is_available: true,
      included: [''],
      excluded: [''],
      itinerary: [{day: 1, title: '', description: ''}],
      images: [],
      start_dates: [''],
      special_offers: [{title: '', description: '', discount_percentage: 0}],
    }
  });

  // Define type for package data
  interface TravelPackageData {
    id?: number;
    name: string;
    description: string;
    location: string;
    city: string;
    country: string;
    price_per_person: number;
    duration: number;
    max_group_size: number;
    difficulty: string;
    contact_phone?: string;
    contact_email?: string;
    is_available: boolean;
    included?: string[] | string;
    excluded?: string[] | string;
    itinerary?: any[] | string;
    images?: string[] | string;
    start_dates?: string[] | string;
    special_offers?: any[] | string;
  }

  // Fetch package data if in edit mode
  const { data: packageData, isLoading: isPackageLoading } = useQuery<TravelPackageData>({
    queryKey: [`/api/travel-packages/${id}`],
    enabled: isEditMode && !!user
  });

  // Set form values when data is loaded
  useEffect(() => {
    if (packageData && isEditMode) {
      // Helper function to safely parse JSON if needed
      const safelyParseJson = (data: any) => {
        if (Array.isArray(data)) return data;
        if (!data) return [];
        
        try {
          return typeof data === 'string' ? JSON.parse(data) : data;
        } catch (e) {
          console.error('Error parsing JSON data:', e);
          return [];
        }
      };
      
      // Parse complex array fields first
      const includedItems = packageData.included ? safelyParseJson(packageData.included) : [''];
      const excludedItems = packageData.excluded ? safelyParseJson(packageData.excluded) : [''];
      const itineraryItems = packageData.itinerary ? safelyParseJson(packageData.itinerary) : [{day: 1, title: '', description: ''}];
      const dates = packageData.start_dates ? safelyParseJson(packageData.start_dates) : [''];
      const offers = packageData.special_offers ? safelyParseJson(packageData.special_offers) : [{title: '', description: '', discount_percentage: 0}];
      const imgs = packageData.images ? safelyParseJson(packageData.images) : [];
      
      // Update state variables for UI components
      setIncluded(includedItems.length > 0 ? includedItems : ['']);
      setExcluded(excludedItems.length > 0 ? excludedItems : ['']);
      setItinerary(itineraryItems.length > 0 ? itineraryItems : [{day: 1, title: '', description: ''}]);
      setStartDates(dates.length > 0 ? dates : ['']);
      setSpecialOffers(offers.length > 0 ? offers : [{title: '', description: '', discount_percentage: 0}]);
      
      // Handle images differently depending on their structure
      if (imgs && imgs.length > 0) {
        // Check if images are already in the format needed by ImageUpload component
        if (typeof imgs[0] === 'object' && 'id' in imgs[0] && 'url' in imgs[0]) {
          setUploadedImages(imgs);
        } else if (typeof imgs[0] === 'string') {
          // Convert URLs to objects that the ImageUpload component expects
          const formattedImages = imgs.map((url: string) => ({
            id: `legacy-${Math.random().toString(36).substring(2, 11)}`,
            url,
            filename: url.split('/').pop() || 'image.jpg'
          }));
          setUploadedImages(formattedImages);
        }
      }
      
      // Now reset the form with all values, including the parsed arrays
      form.reset({
        name: packageData.name,
        description: packageData.description,
        location: packageData.location,
        city: packageData.city,
        country: packageData.country,
        price_per_person: packageData.price_per_person,
        duration: packageData.duration,
        max_group_size: packageData.max_group_size,
        difficulty: (packageData.difficulty === 'easy' || packageData.difficulty === 'medium' || packageData.difficulty === 'hard') 
          ? packageData.difficulty as 'easy' | 'medium' | 'hard' 
          : 'medium',
        contact_phone: packageData.contact_phone || '',
        contact_email: packageData.contact_email || '',
        is_available: packageData.is_available !== undefined ? packageData.is_available : true,
        included: includedItems.length > 0 ? includedItems : [''],
        excluded: excludedItems.length > 0 ? excludedItems : [''],
        itinerary: itineraryItems.length > 0 ? itineraryItems : [{day: 1, title: '', description: ''}],
        images: imgs,
        start_dates: dates.length > 0 ? dates : [''],
        special_offers: offers.length > 0 ? offers : [{title: '', description: '', discount_percentage: 0}],
      });
    }
  }, [packageData, isEditMode, form]);

  // Create package mutation
  const createPackageMutation = useMutation({
    mutationFn: (data: any) => axios.post('/api/travel-packages', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/travel-packages'] });
      toast({
        title: 'Success',
        description: 'Travel package created successfully',
        variant: 'default'
      });
      setLocation('/dashboard/travel-packages');
    },
    onError: (error) => {
      console.error('Error creating travel package:', error);
      toast({
        title: 'Error',
        description: 'Failed to create travel package. Please try again.',
        variant: 'destructive'
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    }
  });

  // Update package mutation
  const updatePackageMutation = useMutation({
    mutationFn: (data: any) => axios.put(`/api/travel-packages/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/travel-packages'] });
      queryClient.invalidateQueries({ queryKey: [`/api/travel-packages/${id}`] });
      toast({
        title: 'Success',
        description: 'Travel package updated successfully',
        variant: 'default'
      });
      setLocation('/dashboard/travel-packages');
    },
    onError: (error) => {
      console.error('Error updating travel package:', error);
      toast({
        title: 'Error',
        description: 'Failed to update travel package. Please try again.',
        variant: 'destructive'
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    }
  });

  // Form submission handler
  const onSubmit = async (values: TravelPackageFormData) => {
    setIsSubmitting(true);
    
    // Prepare the complete data object
    const formData = {
      ...values,
      included: included.filter(item => item.trim() !== ''),
      excluded: excluded.filter(item => item.trim() !== ''),
      itinerary: itinerary.filter(item => item.title.trim() !== ''),
      start_dates: startDates.filter(date => date.trim() !== ''),
      special_offers: specialOffers.filter(offer => offer.title.trim() !== ''),
      images: uploadedImages,
    };
    
    console.log("Submitting travel package with data:", formData);
    
    if (isEditMode) {
      updatePackageMutation.mutate(formData);
    } else {
      createPackageMutation.mutate(formData);
    }
  };

  // Helper functions for dynamic arrays
  const addIncludedItem = () => setIncluded([...included, '']);
  const removeIncludedItem = (index: number) => {
    if (included.length > 1) {
      setIncluded(included.filter((_, i) => i !== index));
    }
  };
  
  const addExcludedItem = () => setExcluded([...excluded, '']);
  const removeExcludedItem = (index: number) => {
    if (excluded.length > 1) {
      setExcluded(excluded.filter((_, i) => i !== index));
    }
  };
  
  const addItineraryDay = () => {
    const nextDay = itinerary.length > 0 ? Math.max(...itinerary.map(item => item.day)) + 1 : 1;
    setItinerary([...itinerary, {day: nextDay, title: '', description: ''}]);
  };
  const removeItineraryDay = (index: number) => {
    if (itinerary.length > 1) {
      setItinerary(itinerary.filter((_, i) => i !== index));
    }
  };
  
  const addStartDate = () => setStartDates([...startDates, '']);
  const removeStartDate = (index: number) => {
    if (startDates.length > 1) {
      setStartDates(startDates.filter((_, i) => i !== index));
    }
  };
  
  const addSpecialOffer = () => setSpecialOffers([...specialOffers, {title: '', description: '', discount_percentage: 0}]);
  const removeSpecialOffer = (index: number) => {
    if (specialOffers.length > 1) {
      setSpecialOffers(specialOffers.filter((_, i) => i !== index));
    }
  };

  // Image handling
  const [uploadedImages, setUploadedImages] = useState<any[]>([]);
  
  const handleImagesChange = (newImages: any[]) => {
    console.log("New images:", newImages);
    setUploadedImages(newImages);
  };

  if (isPackageLoading) {
    return (
      <DashboardLayout title={isEditMode ? "Edit Travel Package" : "Create Travel Package"}>
        <div className="flex justify-center items-center py-16">
          <Loader size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={isEditMode ? "Edit Travel Package" : "Create Travel Package"}>
      <div className="mb-6">
        <button
          onClick={() => setLocation('/dashboard/travel-packages')}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Travel Packages
        </button>
      </div>
      
      <div className="bg-white shadow-sm rounded-lg p-6">
        <div className="flex items-center mb-6">
          <Briefcase className="h-6 w-6 text-indigo-600 mr-2" />
          <h1 className="text-xl font-semibold text-gray-900">
            {isEditMode ? "Edit Travel Package" : "Create New Travel Package"}
          </h1>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Details */}
              <div className="space-y-6">
                <h2 className="text-lg font-medium text-gray-900">Basic Details</h2>
                
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Package Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter package name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe what's special about this package" 
                          className="resize-y min-h-[120px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Hunza Valley" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Gilgit" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Pakistan" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration (days) *</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="max_group_size"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max Group Size</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="price_per_person"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price Per Person *</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DollarSign className="h-5 w-5 text-gray-400" />
                          </div>
                          <Input type="number" min="0" className="pl-10" {...field} />
                        </div>
                      </FormControl>
                      <FormDescription>
                        Enter the base price per person in PKR
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Difficulty Level</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex space-x-6"
                        >
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="easy" />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer">Easy</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="medium" />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer">Medium</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="hard" />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer">Hard</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="is_available"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Availability</FormLabel>
                        <FormDescription>
                          Make this package available for booking
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Additional Info */}
              <div className="space-y-6">
                <h2 className="text-lg font-medium text-gray-900">Additional Information</h2>
                
                <div className="space-y-4">
                  <h3 className="text-md font-medium text-gray-700">Contact Information</h3>
                  
                  <FormField
                    control={form.control}
                    name="contact_phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="Phone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="contact_email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Email</FormLabel>
                        <FormControl>
                          <Input placeholder="Email address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-md font-medium text-gray-700">What's Included</h3>
                    <Button type="button" variant="default" size="sm" onClick={addIncludedItem} className="bg-green-600 hover:bg-green-700">
                      <Plus className="h-4 w-4 mr-1" /> Add Item
                    </Button>
                  </div>
                  
                  {included.map((item, index) => (
                    <div key={`included-${index}`} className="flex items-center gap-2">
                      <Input
                        value={item}
                        onChange={(e) => {
                          const newIncluded = [...included];
                          newIncluded[index] = e.target.value;
                          setIncluded(newIncluded);
                        }}
                        placeholder="e.g. All meals, Transportation, Guided tours"
                      />
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removeIncludedItem(index)}
                        disabled={included.length <= 1}
                      >
                        <X className="h-4 w-4 text-gray-500" />
                      </Button>
                    </div>
                  ))}
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-md font-medium text-gray-700">What's Not Included</h3>
                    <Button type="button" variant="default" size="sm" onClick={addExcludedItem} className="bg-green-600 hover:bg-green-700">
                      <Plus className="h-4 w-4 mr-1" /> Add Item
                    </Button>
                  </div>
                  
                  {excluded.map((item, index) => (
                    <div key={`excluded-${index}`} className="flex items-center gap-2">
                      <Input
                        value={item}
                        onChange={(e) => {
                          const newExcluded = [...excluded];
                          newExcluded[index] = e.target.value;
                          setExcluded(newExcluded);
                        }}
                        placeholder="e.g. Flights, Personal expenses, Insurance"
                      />
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removeExcludedItem(index)}
                        disabled={excluded.length <= 1}
                      >
                        <X className="h-4 w-4 text-gray-500" />
                      </Button>
                    </div>
                  ))}
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-md font-medium text-gray-700">Starting Dates</h3>
                    <Button type="button" variant="default" size="sm" onClick={addStartDate} className="bg-green-600 hover:bg-green-700">
                      <Plus className="h-4 w-4 mr-1" /> Add Date
                    </Button>
                  </div>
                  
                  {startDates.map((date, index) => (
                    <div key={`date-${index}`} className="flex items-center gap-2">
                      <Input
                        type="date"
                        value={date}
                        onChange={(e) => {
                          const newDates = [...startDates];
                          newDates[index] = e.target.value;
                          setStartDates(newDates);
                        }}
                      />
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removeStartDate(index)}
                        disabled={startDates.length <= 1}
                      >
                        <X className="h-4 w-4 text-gray-500" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Itinerary Section */}
            <div className="border-t pt-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-gray-900">Itinerary</h2>
                <Button type="button" variant="default" onClick={addItineraryDay} className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-1" /> Add Day
                </Button>
              </div>
              
              <div className="space-y-4">
                {itinerary.map((day, index) => (
                  <Card key={`day-${index}`}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-md font-medium">Day {day.day}</h3>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => removeItineraryDay(index)}
                          disabled={itinerary.length <= 1}
                        >
                          <X className="h-4 w-4 text-gray-500" />
                        </Button>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <FormLabel className="text-sm">Title</FormLabel>
                          <Input
                            value={day.title}
                            onChange={(e) => {
                              const newItinerary = [...itinerary];
                              newItinerary[index].title = e.target.value;
                              setItinerary(newItinerary);
                            }}
                            placeholder="e.g. Arrival and Welcome Dinner"
                          />
                        </div>
                        
                        <div>
                          <FormLabel className="text-sm">Description</FormLabel>
                          <Textarea
                            value={day.description}
                            onChange={(e) => {
                              const newItinerary = [...itinerary];
                              newItinerary[index].description = e.target.value;
                              setItinerary(newItinerary);
                            }}
                            placeholder="Describe the activities for this day"
                            className="resize-y min-h-[100px]"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            
            {/* Special Offers Section */}
            <div className="border-t pt-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-gray-900">Special Offers</h2>
                <Button type="button" variant="default" onClick={addSpecialOffer} className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-1" /> Add Offer
                </Button>
              </div>
              
              <div className="space-y-4">
                {specialOffers.map((offer, index) => (
                  <Card key={`offer-${index}`}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-md font-medium">Special Offer #{index + 1}</h3>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => removeSpecialOffer(index)}
                          disabled={specialOffers.length <= 1}
                        >
                          <X className="h-4 w-4 text-gray-500" />
                        </Button>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <FormLabel className="text-sm">Offer Title</FormLabel>
                          <Input
                            value={offer.title}
                            onChange={(e) => {
                              const newOffers = [...specialOffers];
                              newOffers[index].title = e.target.value;
                              setSpecialOffers(newOffers);
                            }}
                            placeholder="e.g. Early Bird Discount"
                          />
                        </div>
                        
                        <div>
                          <FormLabel className="text-sm">Description</FormLabel>
                          <Textarea
                            value={offer.description}
                            onChange={(e) => {
                              const newOffers = [...specialOffers];
                              newOffers[index].description = e.target.value;
                              setSpecialOffers(newOffers);
                            }}
                            placeholder="Describe the special offer"
                            className="resize-y"
                          />
                        </div>
                        
                        <div>
                          <FormLabel className="text-sm">Discount Percentage</FormLabel>
                          <div className="relative">
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={offer.discount_percentage}
                              onChange={(e) => {
                                const newOffers = [...specialOffers];
                                newOffers[index].discount_percentage = parseInt(e.target.value) || 0;
                                setSpecialOffers(newOffers);
                              }}
                              className="pr-8"
                            />
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                              <span className="text-gray-500">%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            
            {/* Images Section */}
            <div className="border-t pt-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-gray-900">Images</h2>
                <p className="text-sm text-gray-500">Upload up to 5 high-quality images of your travel package</p>
              </div>
              
              <div className="space-y-4">
                <ImageUpload
                  entityId={id || 'new-travel-package'}
                  entityType="travel-package"
                  images={uploadedImages}
                  onImagesChange={handleImagesChange}
                />
                <p className="text-sm text-gray-500 italic">
                  * High-quality images make your travel package more attractive to potential customers.
                </p>
              </div>
            </div>
            
            <div className="border-t pt-6 flex justify-end space-x-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setLocation('/dashboard/travel-packages')}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader size="sm" className="mr-2" />
                    {isEditMode ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  isEditMode ? 'Update Package' : 'Create Package'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </DashboardLayout>
  );
};

export default TravelPackageFormPage;