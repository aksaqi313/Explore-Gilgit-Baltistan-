import React, { useState } from 'react';
import { User } from '@shared/schema';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  CheckCircle2,
  XCircle,
  UserCheck,
  Building,
  Utensils,
  Car,
  MapPin,
  MoreHorizontal,
  Eye,
  Phone,
  Mail,
  Search,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface VendorService {
  id: number;
  vendorId: number;
  name: string;
  type: 'hotel' | 'restaurant' | 'car' | 'guide';
  description: string;
  location: string;
  status: 'pending' | 'approved' | 'rejected';
  images: string[];
  createdAt: Date;
}

interface ApprovalWorkflowProps {
  userId?: number;
}

const VendorApprovalWorkflow: React.FC<ApprovalWorkflowProps> = ({ userId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedVendor, setSelectedVendor] = useState<User | null>(null);
  const [selectedService, setSelectedService] = useState<VendorService | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  
  const queryClient = useQueryClient();

  // Fetch pending vendors
  const { data: pendingVendors, isLoading: isLoadingVendors } = useQuery<User[]>({
    queryKey: ['/api/admin/users', { userType: 'vendor', status: 'pending' }],
    queryFn: () => getQueryFn()('/api/admin/users?userType=vendor&status=pending'),
  });

  // Fetch pending services
  const { data: pendingServices, isLoading: isLoadingServices } = useQuery<{
    hotels: any[];
    restaurants: any[];
    cars: any[];
    guides: any[];
  }>({
    queryKey: ['/api/admin/services/pending'],
    queryFn: getQueryFn(),
  });

  // Approve vendor
  const approveVendorMutation = useMutation<void, Error, { userId: number }>({
    mutationFn: async ({ userId }) => {
      const response = await fetch(`/api/admin/users/${userId}/approve`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error('Failed to approve vendor');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: 'Vendor approved',
        description: 'The vendor account has been approved successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Reject vendor
  const rejectVendorMutation = useMutation<void, Error, { userId: number, reason: string }>({
    mutationFn: async ({ userId, reason }) => {
      const response = await fetch(`/api/admin/users/${userId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      });
      if (!response.ok) {
        throw new Error('Failed to reject vendor');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setIsRejectDialogOpen(false);
      setRejectReason('');
      toast({
        title: 'Vendor rejected',
        description: 'The vendor account has been rejected.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Approve service
  const approveServiceMutation = useMutation<
    void,
    Error,
    { serviceType: string; serviceId: number }
  >({
    mutationFn: async ({ serviceType, serviceId }) => {
      const response = await fetch(`/api/admin/services/${serviceType}/${serviceId}/approve`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error('Failed to approve service');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/services/pending'] });
      toast({
        title: 'Service approved',
        description: 'The service has been approved successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Reject service
  const rejectServiceMutation = useMutation<
    void,
    Error,
    { serviceType: string; serviceId: number; reason: string }
  >({
    mutationFn: async ({ serviceType, serviceId, reason }) => {
      const response = await fetch(`/api/admin/services/${serviceType}/${serviceId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      });
      if (!response.ok) {
        throw new Error('Failed to reject service');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/services/pending'] });
      setIsRejectDialogOpen(false);
      setRejectReason('');
      toast({
        title: 'Service rejected',
        description: 'The service has been rejected.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Format date
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Calculate total pending items
  const getTotalPendingServices = () => {
    if (!pendingServices) return 0;
    
    return (
      pendingServices.hotels.length +
      pendingServices.restaurants.length +
      pendingServices.cars.length +
      pendingServices.guides.length
    );
  };

  // Filter vendors by search query
  const filteredVendors = pendingVendors
    ? pendingVendors.filter(
        (vendor) =>
          searchQuery === '' ||
          vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          vendor.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          vendor.company_name?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  // Render service icon based on type
  const renderServiceIcon = (type: string) => {
    switch (type) {
      case 'hotel':
        return <Building className="h-4 w-4 text-blue-500" />;
      case 'restaurant':
        return <Utensils className="h-4 w-4 text-amber-500" />;
      case 'car':
        return <Car className="h-4 w-4 text-green-500" />;
      case 'guide':
        return <UserCheck className="h-4 w-4 text-purple-500" />;
      default:
        return <Building className="h-4 w-4 text-gray-500" />;
    }
  };

  // Handle vendor rejection
  const handleRejectVendor = () => {
    if (!selectedVendor) return;
    
    rejectVendorMutation.mutate({
      userId: selectedVendor.id,
      reason: rejectReason,
    });
  };

  // Handle service rejection
  const handleRejectService = () => {
    if (!selectedService) return;
    
    rejectServiceMutation.mutate({
      serviceType: selectedService.type,
      serviceId: selectedService.id,
      reason: rejectReason,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Vendor Approval Workflow</CardTitle>
          <CardDescription>
            Manage vendor applications and service listings that require approval
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="pending">
                Pending Vendors {pendingVendors?.length ? `(${pendingVendors.length})` : ''}
              </TabsTrigger>
              <TabsTrigger value="services">
                Pending Services {getTotalPendingServices() ? `(${getTotalPendingServices()})` : ''}
              </TabsTrigger>
            </TabsList>
            
            {/* Pending Vendors Tab */}
            <TabsContent value="pending" className="space-y-4 mt-4">
              <div className="relative">
                <Search className="absolute left-2 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search vendors by name, email or company..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              {isLoadingVendors ? (
                <div className="py-8 text-center">Loading vendors...</div>
              ) : filteredVendors.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  No pending vendor applications found
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12"></TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Company</TableHead>
                        <TableHead>Applied On</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredVendors.map((vendor) => (
                        <TableRow key={vendor.id}>
                          <TableCell>
                            <Avatar className="h-8 w-8">
                              <AvatarFallback>
                                {vendor.name ? vendor.name.charAt(0).toUpperCase() : 'V'}
                              </AvatarFallback>
                            </Avatar>
                          </TableCell>
                          <TableCell className="font-medium">{vendor.name}</TableCell>
                          <TableCell>{vendor.email}</TableCell>
                          <TableCell>{vendor.company_name || 'N/A'}</TableCell>
                          <TableCell>{formatDate(vendor.created_at)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-1">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8"
                                onClick={() => {
                                  setSelectedVendor(vendor);
                                  setIsDetailsDialogOpen(true);
                                }}
                              >
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View details</span>
                              </Button>
                              <Button
                                variant="default"
                                size="sm"
                                className="h-8 bg-green-600 hover:bg-green-700"
                                onClick={() => approveVendorMutation.mutate({ userId: vendor.id })}
                              >
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                className="h-8"
                                onClick={() => {
                                  setSelectedVendor(vendor);
                                  setIsRejectDialogOpen(true);
                                }}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Reject
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
            
            {/* Pending Services Tab */}
            <TabsContent value="services" className="space-y-4 mt-4">
              {isLoadingServices ? (
                <div className="py-8 text-center">Loading services...</div>
              ) : !pendingServices || getTotalPendingServices() === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  No pending services found
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Hotels */}
                  {pendingServices.hotels.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-lg font-medium flex items-center">
                        <Building className="h-5 w-5 mr-2 text-blue-500" />
                        Hotels
                      </h3>
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Name</TableHead>
                              <TableHead>Location</TableHead>
                              <TableHead>Vendor</TableHead>
                              <TableHead>Submitted</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {pendingServices.hotels.map((hotel) => (
                              <TableRow key={hotel.id}>
                                <TableCell className="font-medium">{hotel.name}</TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    <MapPin className="h-3 w-3 mr-1 text-gray-500" />
                                    {hotel.city}, {hotel.country}
                                  </div>
                                </TableCell>
                                <TableCell>{hotel.vendorName}</TableCell>
                                <TableCell>{formatDate(hotel.createdAt)}</TableCell>
                                <TableCell className="text-right">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon">
                                        <MoreHorizontal className="h-4 w-4" />
                                        <span className="sr-only">Actions</span>
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem>View Details</DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        className="text-green-600"
                                        onClick={() =>
                                          approveServiceMutation.mutate({
                                            serviceType: 'hotel',
                                            serviceId: hotel.id,
                                          })
                                        }
                                      >
                                        <CheckCircle2 className="h-4 w-4 mr-2" />
                                        Approve
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        className="text-red-600"
                                        onClick={() => {
                                          setSelectedService({
                                            ...hotel,
                                            type: 'hotel',
                                          } as VendorService);
                                          setIsRejectDialogOpen(true);
                                        }}
                                      >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Reject
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  )}

                  {/* Restaurants */}
                  {pendingServices.restaurants.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-lg font-medium flex items-center">
                        <Utensils className="h-5 w-5 mr-2 text-amber-500" />
                        Restaurants
                      </h3>
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Name</TableHead>
                              <TableHead>Location</TableHead>
                              <TableHead>Vendor</TableHead>
                              <TableHead>Submitted</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {pendingServices.restaurants.map((restaurant) => (
                              <TableRow key={restaurant.id}>
                                <TableCell className="font-medium">{restaurant.name}</TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    <MapPin className="h-3 w-3 mr-1 text-gray-500" />
                                    {restaurant.city}, {restaurant.country}
                                  </div>
                                </TableCell>
                                <TableCell>{restaurant.vendorName}</TableCell>
                                <TableCell>{formatDate(restaurant.createdAt)}</TableCell>
                                <TableCell className="text-right">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon">
                                        <MoreHorizontal className="h-4 w-4" />
                                        <span className="sr-only">Actions</span>
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem>View Details</DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        className="text-green-600"
                                        onClick={() =>
                                          approveServiceMutation.mutate({
                                            serviceType: 'restaurant',
                                            serviceId: restaurant.id,
                                          })
                                        }
                                      >
                                        <CheckCircle2 className="h-4 w-4 mr-2" />
                                        Approve
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        className="text-red-600"
                                        onClick={() => {
                                          setSelectedService({
                                            ...restaurant,
                                            type: 'restaurant',
                                          } as VendorService);
                                          setIsRejectDialogOpen(true);
                                        }}
                                      >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Reject
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  )}

                  {/* Very similar sections for cars and guides would go here */}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Vendor Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Vendor Details</DialogTitle>
            <DialogDescription>
              Review the vendor application details before making a decision
            </DialogDescription>
          </DialogHeader>

          {selectedVendor && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-4">
                <div>
                  <Label>Vendor Name</Label>
                  <div className="font-medium text-lg">{selectedVendor.name}</div>
                </div>
                
                <div>
                  <Label>Company Name</Label>
                  <div>{selectedVendor.company_name || 'Not provided'}</div>
                </div>
                
                <div>
                  <Label>Contact Information</Label>
                  <div className="flex items-center mt-1">
                    <Mail className="h-4 w-4 mr-2 text-gray-500" />
                    {selectedVendor.email}
                  </div>
                  {selectedVendor.phone && (
                    <div className="flex items-center mt-1">
                      <Phone className="h-4 w-4 mr-2 text-gray-500" />
                      {selectedVendor.phone}
                    </div>
                  )}
                </div>
                
                <div>
                  <Label>Address</Label>
                  <div>{selectedVendor.address || 'Not provided'}</div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label>Bio/Description</Label>
                  <div className="text-sm mt-1">
                    {selectedVendor.bio || 'No description provided'}
                  </div>
                </div>
                
                <div>
                  <Label>Application Date</Label>
                  <div>{formatDate(selectedVendor.created_at)}</div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex justify-between">
            <Button
              variant="destructive"
              onClick={() => {
                setIsDetailsDialogOpen(false);
                setIsRejectDialogOpen(true);
              }}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject Vendor
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                Close
              </Button>
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  if (selectedVendor) {
                    approveVendorMutation.mutate({ userId: selectedVendor.id });
                    setIsDetailsDialogOpen(false);
                  }
                }}
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Approve Vendor
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rejection Dialog */}
      <AlertDialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {selectedVendor
                ? 'Reject Vendor Application'
                : selectedService
                ? `Reject ${selectedService.type.charAt(0).toUpperCase() + selectedService.type.slice(1)} Listing`
                : 'Reject Application'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Please provide a reason for rejection. This will be sent to the vendor.
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="py-4">
            <Label htmlFor="rejectReason">Reason for rejection</Label>
            <Textarea
              id="rejectReason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="Please provide a clear explanation for the rejection..."
              className="mt-1"
            />
          </div>
          
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={selectedVendor ? handleRejectVendor : handleRejectService}
              disabled={!rejectReason.trim()}
            >
              Reject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default VendorApprovalWorkflow; 