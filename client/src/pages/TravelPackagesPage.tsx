import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Briefcase, Plus, Search, Edit, Trash2, Eye, Tag, MapPin, Calendar, Users, X, Check } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../hooks/use-auth';
import { useToast } from '../hooks/use-toast';
import axios from '../utils/axios';
import Loader from '../components/Loader';
import ConfirmDialog from '../components/ConfirmDialog';

interface TravelPackage {
  id: number;
  name: string;
  description: string;
  location: string;
  city: string;
  country: string;
  pricePerPerson: number;
  duration: number;
  maxGroupSize: number;
  included: any;
  excluded: any;
  itinerary: any;
  images: any[];
  startDates: string[];
  isAvailable: boolean;
  difficulty: string;
  specialOffers: any;
  contactPhone: string;
  contactEmail: string;
  averageRating: number;
  reviewCount: number;
  isApproved: boolean;
  createdAt: string;
}

const TravelPackagesPage: React.FC = () => {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);

  // Fetch travel packages
  const { data: travelPackages, isLoading } = useQuery({
    queryKey: ['/api/travel-packages'],
    enabled: !!user
  });

  // Delete a travel package
  const deleteMutation = useMutation({
    mutationFn: (id: number) => axios.delete(`/api/travel-packages/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/travel-packages'] });
      toast({
        title: 'Travel package deleted',
        description: 'The travel package has been successfully deleted.',
        variant: 'default'
      });
      setIsDeleteDialogOpen(false);
    },
    onError: (error) => {
      console.error('Error deleting travel package:', error);
      toast({
        title: 'Error deleting travel package',
        description: 'There was an error deleting the travel package. Please try again.',
        variant: 'destructive'
      });
    }
  });

  // Filter travel packages based on search term
  const filteredPackages = Array.isArray(travelPackages) 
    ? travelPackages.filter((pkg: TravelPackage) => 
      pkg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.country.toLowerCase().includes(searchTerm.toLowerCase())
    ) 
    : [];
  
  const handleDeleteClick = (id: number) => {
    setSelectedPackageId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedPackageId) {
      deleteMutation.mutate(selectedPackageId);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <DashboardLayout title="Travel Packages">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
          <Briefcase className="mr-2 h-6 w-6 text-indigo-600" />
          Travel Packages
        </h1>
        <Link to="/dashboard/travel-packages/create">
          <button className="px-4 py-2 bg-indigo-600 text-white rounded-md flex items-center hover:bg-indigo-700 transition-colors">
            <Plus className="mr-2 h-4 w-4" />
            Add New Package
          </button>
        </Link>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="p-4 border-b">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search packages by name, location, or country..."
              className="pl-10 pr-4 py-2 border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 flex justify-center">
            <Loader size="lg" />
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="p-8 text-center">
            <Briefcase className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">No travel packages found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm ? 'No packages match your search criteria.' : 'You haven\'t added any travel packages yet.'}
            </p>
            <Link to="/dashboard/travel-packages/create">
              <button className="px-4 py-2 bg-indigo-600 text-white rounded-md inline-flex items-center hover:bg-indigo-700 transition-colors">
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Package
              </button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Package
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPackages.map((pkg: TravelPackage) => (
                  <tr key={pkg.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 rounded-md overflow-hidden bg-gray-100">
                          {pkg.images && pkg.images.length > 0 ? (
                            <img
                              src={Array.isArray(pkg.images) 
                                ? (pkg.images[0].url || pkg.images[0]) 
                                : ''}
                              alt={pkg.name}
                              className="h-full w-full object-cover"
                              onError={(e) => (e.currentTarget.src = '/placeholder.svg')}
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center bg-gray-200">
                              <Briefcase className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 line-clamp-1 max-w-[200px]">
                            {pkg.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {pkg.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                        <span>
                          {pkg.city}, {pkg.country}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                        <span>{pkg.duration} days</span>
                      </div>
                      <div className="flex items-center text-xs text-gray-500 mt-1">
                        <Users className="h-3 w-3 text-gray-400 mr-1" />
                        <span>Max {pkg.maxGroupSize} people</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-medium">
                        {formatCurrency(pkg.pricePerPerson)}
                      </div>
                      <div className="text-xs text-gray-500">per person</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {pkg.isAvailable ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            <Check className="h-3 w-3 mr-1" /> Available
                          </span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                            <X className="h-3 w-3 mr-1" /> Unavailable
                          </span>
                        )}
                      </div>
                      {/* Removed approval status display as requested */}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {pkg.averageRating > 0 ? (
                          <>
                            <span className="text-sm font-medium text-gray-900">
                              {pkg.averageRating.toFixed(1)}
                            </span>
                            <svg className="h-4 w-4 text-yellow-400 ml-1" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </>
                        ) : (
                          <span className="text-sm text-gray-500">No ratings</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {pkg.reviewCount} {pkg.reviewCount === 1 ? 'review' : 'reviews'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setLocation(`/dashboard/travel-packages/${pkg.id}`)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="View details"
                        >
                          <Eye className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => setLocation(`/dashboard/travel-packages/${pkg.id}/edit`)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit"
                        >
                          <Edit className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(pkg.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Travel Package"
        description="Are you sure you want to delete this travel package? This action cannot be undone and all associated bookings will be affected."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
      />
    </DashboardLayout>
  );
};

export default TravelPackagesPage;