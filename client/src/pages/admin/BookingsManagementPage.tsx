import React, { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';
import { Booking } from '@shared/schema';
import {
  CheckCircle2,
  XCircle,
  Clock,
  MoreHorizontal,
  Search,
  Filter,
  Eye,
  Building,
  Car,
  Utensils,
  UserRound,
  Calendar,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import { toast } from '@/hooks/use-toast';

const BookingsManagementPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const pageSize = 10;

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<{bookings: Booking[], totalPages: number}>({
    queryKey: ['/api/admin/bookings', statusFilter, serviceTypeFilter, currentPage, pageSize],
    queryFn: async () => {
      let endpoint = `/api/admin/bookings?page=${currentPage}&pageSize=${pageSize}`;
      
      if (statusFilter !== 'all') {
        endpoint += `&status=${statusFilter}`;
      }
      
      if (serviceTypeFilter !== 'all') {
        endpoint += `&serviceType=${serviceTypeFilter}`;
      }
      
      const response = await fetch(endpoint);
      return await response.json();
    },
  });

  const bookings = data?.bookings || [];
  const totalPages = data?.totalPages || 1;

  const updateBookingStatusMutation = useMutation<void, Error, { bookingId: number, status: string }>({
    mutationFn: async ({ bookingId, status }) => {
      const response = await fetch(`/api/admin/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update booking status');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/bookings'] });
      toast({
        title: 'Booking status updated',
        description: 'The booking status has been successfully updated.',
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

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch = searchQuery.trim() === '' || 
      (booking.customerName && booking.customerName.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesSearch;
  });

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PKR',
    }).format(amount);
  };

  const handleStatusChange = (bookingId: number, status: string) => {
    updateBookingStatusMutation.mutate({ bookingId, status });
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Confirmed
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case 'cancelled':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelled
          </Badge>
        );
      case 'completed':
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
            {status}
          </Badge>
        );
    }
  };

  const getServiceTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'hotel':
        return <Building className="h-4 w-4 text-blue-500" />;
      case 'restaurant':
        return <Utensils className="h-4 w-4 text-amber-500" />;
      case 'car':
        return <Car className="h-4 w-4 text-green-500" />;
      case 'guide':
        return <UserRound className="h-4 w-4 text-purple-500" />;
      default:
        return <Calendar className="h-4 w-4 text-gray-500" />;
    }
  };

  const getServiceTypeBadge = (type: string) => {
    return (
      <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
        {getServiceTypeIcon(type)}
        <span className="ml-1">{type}</span>
      </Badge>
    );
  };

  const renderPagination = () => {
    return (
      <Pagination className="mt-6">
        <PaginationContent>
          <PaginationItem>
            {currentPage === 1 ? (
              <span className="cursor-not-allowed opacity-50 px-4 py-2">Previous</span>
            ) : (
              <PaginationLink 
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage(prev => Math.max(prev - 1, 1));
                }}
                className="cursor-pointer"
              >
                Previous
              </PaginationLink>
            )}
          </PaginationItem>
          {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
            let pageNumber;
            if (totalPages <= 5) {
              pageNumber = i + 1;
            } else {
              const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
              pageNumber = startPage + i;
            }
            
            return (
              <PaginationItem key={pageNumber}>
                <PaginationLink
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentPage(pageNumber);
                  }}
                  isActive={currentPage === pageNumber}
                  className="cursor-pointer"
                >
                  {pageNumber}
                </PaginationLink>
              </PaginationItem>
            );
          })}
          <PaginationItem>
            {currentPage === totalPages ? (
              <span className="cursor-not-allowed opacity-50 px-4 py-2">Next</span>
            ) : (
              <PaginationLink 
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage(prev => Math.min(prev + 1, totalPages));
                }}
                className="cursor-pointer"
              >
                Next
              </PaginationLink>
            )}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    );
  };

  return (
    <AdminLayout title="Bookings Management">
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Filter Bookings</CardTitle>
            <CardDescription>Search and filter bookings by status and service type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col space-y-4 md:flex-row md:space-x-4 md:space-y-0">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by customer name..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex space-x-2">
                <div className="w-40">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-40">
                  <Select value={serviceTypeFilter} onValueChange={setServiceTypeFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Service Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="hotel">Hotel</SelectItem>
                      <SelectItem value="restaurant">Restaurant</SelectItem>
                      <SelectItem value="car">Car</SelectItem>
                      <SelectItem value="guide">Guide</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4">
            <CardTitle>Bookings</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center p-6">
                <p>Loading bookings...</p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="flex justify-center p-6">
                <p>No bookings found matching the filter criteria.</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium">
                          {booking.customerName || 'Unknown Customer'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getServiceTypeBadge(booking.serviceType)}
                            <span className="text-sm">{(booking as any).serviceName || 'Unknown Service'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatDate(booking.startDate || (booking as any).start_date)} - {formatDate(booking.endDate || (booking as any).end_date)}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(booking.amount || (booking as any).totalPrice || 0)}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(booking.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => {
                                // View booking details logic
                                setSelectedBooking(booking);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">View details</span>
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                  <span className="sr-only">Open menu</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => {
                                  // View details logic
                                  setSelectedBooking(booking);
                                }}>
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem>Contact Customer</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {booking.status === 'pending' && (
                                  <>
                                    <DropdownMenuItem 
                                      className="text-green-600"
                                      onClick={() => handleStatusChange(booking.id, 'confirmed')}
                                    >
                                      Confirm Booking
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      className="text-red-600"
                                      onClick={() => handleStatusChange(booking.id, 'cancelled')}
                                    >
                                      Cancel Booking
                                    </DropdownMenuItem>
                                  </>
                                )}
                                {booking.status === 'confirmed' && (
                                  <DropdownMenuItem 
                                    className="text-blue-600"
                                    onClick={() => handleStatusChange(booking.id, 'completed')}
                                  >
                                    Mark as Completed
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between p-4">
            <div className="text-sm text-muted-foreground">
              Showing {filteredBookings.length} of {bookings.length || 0} bookings
            </div>
            {renderPagination()}
          </CardFooter>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default BookingsManagementPage; 