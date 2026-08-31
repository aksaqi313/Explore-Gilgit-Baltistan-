import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import { Badge } from '@/components/ui/badge';
import {
  Car,
  Building2,
  Utensils,
  UserRound,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/queryClient';

interface Booking {
  id: number;
  userId: number;
  serviceType: string;
  serviceId: number;
  startDate: string;
  endDate: string;
  guestCount?: number;
  specialRequests?: string;
  status: string;
  createdAt: string;
  totalPrice?: number;
  amount?: number;
  customerName?: string;
  paymentStatus?: string;
  roomId?: string;
  roomIndex?: number;
  user?: {
    name?: string;
    username: string;
    email?: string;
    phone?: string;
  };
  serviceName?: string;
  roomInfo?: {
    name?: string;
    type?: string;
    roomNumber?: string;
  };
  menu?: {
    items: Array<{ itemId: string; quantity: number }>;
    estimatedTotal: number;
  };
  bookedMenu?: Array<{ name: string; quantity: number }>;
  estimatedTotal?: number;
  room_No?: string;
}

const serviceTypeIcons = {
  hotel: <Building2 className="h-4 w-4 text-blue-500" />,
  restaurant: <Utensils className="h-4 w-4 text-green-500" />,
  car: <Car className="h-4 w-4 text-yellow-500" />,
  guide: <UserRound className="h-4 w-4 text-purple-500" />,
  travelPackage: <Calendar className="h-4 w-4 text-pink-500" />,
  package: <Calendar className="h-4 w-4 text-pink-500" />,
  travel_package: <Calendar className="h-4 w-4 text-pink-500" />,
  'travel package': <Calendar className="h-4 w-4 text-pink-500" />,
};

const statusBadges = {
  pending: <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">Pending</Badge>,
  confirmed: <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">Confirmed</Badge>,
  completed: <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">Completed</Badge>,
  cancelled: <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">Cancelled</Badge>,
  processing_payment: <Badge variant="outline" className="bg-purple-50 text-purple-600 border-purple-200">Processing Payment</Badge>,
  expired: <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">Expired</Badge>,
};

const VendorBookingsList: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [serviceTypeFilter, setServiceTypeFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<string>('all');
  const [revenueSummary, setRevenueSummary] = useState({
    totalBookings: 0,
    confirmedBookings: 0,
    totalRevenue: 0,
    paidRevenue: 0,
    confirmedRevenue: 0,
  });

  const { data, isLoading, error, refetch } = useQuery<Booking[]>({
    queryKey: ['/api/vendor-bookings', statusFilter, serviceTypeFilter],
    queryFn: async () => {
      try {
        // When filtering for packages, we need to look for multiple service types
        let endpoint = `/api/vendor-bookings?status=${statusFilter}`;
        
        if (serviceTypeFilter !== 'all') {
          endpoint += `&serviceType=${serviceTypeFilter}`;
        }
        
        console.log(`Fetching bookings with endpoint: ${endpoint}`);
        
        const response = await apiRequest('GET', endpoint);
        let result = await response.json();
        let bookings = Array.isArray(result) ? result : (result.bookings || []);
        
        console.log(`Retrieved ${bookings.length} bookings from server`);
        
        // Calculate revenue summary from all bookings
        let totalRev = 0;
        let paidRev = 0;
        let confirmedRev = 0;
        let confirmedCount = 0;
        
        bookings.forEach((booking: Booking) => {
          const price = booking.totalPrice || booking.amount || 0;
          totalRev += price;
          
          if (booking.paymentStatus === 'paid') {
            paidRev += price;
          }
          
          if (booking.status === 'confirmed' || booking.status === 'completed') {
            confirmedCount++;
            confirmedRev += price;
          }
        });
        
        setRevenueSummary({
          totalBookings: bookings.length,
          confirmedBookings: confirmedCount,
          totalRevenue: totalRev,
          paidRevenue: paidRev,
          confirmedRevenue: confirmedRev
        });
        
        // Fetch additional booking information (customer details and service details)
        const enhancedBookings = await Promise.all(
          bookings.map(async (booking: Booking) => {
            try {
              // Get user (customer) information
              if (booking.userId) {
                try {
                  const userResponse = await apiRequest('GET', `/api/users/${booking.userId}`);
                  if (userResponse.ok) {
                    const userData = await userResponse.json();
                    booking.user = userData;
                    
                    // Set customerName if not already set
                    if (!booking.customerName) {
                      booking.customerName = userData.name || userData.username;
                    }
                  }
                } catch (userError) {
                  console.error(`Error fetching user data for booking ${booking.id}:`, 
                    userError instanceof Error ? userError.message : String(userError));
                }
              }
              
              // Get service name and details based on type
              if (booking.serviceId && booking.serviceType) {
                try {
                  // For travel packages, use the correct endpoint
                  let endpoint;
                  if (isPackageType(booking.serviceType)) {
                    endpoint = `/api/travel-packages/${booking.serviceId}`;
                  } else {
                    endpoint = `/api/${booking.serviceType}s/${booking.serviceId}`;
                  }
                  const serviceResponse = await apiRequest('GET', endpoint);
                  if (serviceResponse.ok) {
                    const serviceData = await serviceResponse.json();
                    
                    if (serviceData) {
                      // Set service name with proper handling for different service types
                      if (booking.serviceType === 'car' && serviceData.make && serviceData.model) {
                        booking.serviceName = `${serviceData.make} ${serviceData.model}`;
                      } else if (booking.serviceType === 'guide' && serviceData.name) {
                        booking.serviceName = serviceData.name;
                      } else if (isPackageType(booking.serviceType)) {
                        booking.serviceName = serviceData.name || 'Travel Package';
                      } else {
                        booking.serviceName = serviceData.name || `${booking.serviceType} #${booking.serviceId}`;
                      }
                      
                      // For hotel bookings, enhance with room information
                      if (booking.serviceType === 'hotel' && booking.roomIndex !== undefined && serviceData.rooms) {
                        try {
                          // Find the specific room information
                          const roomInfo = Array.isArray(serviceData.rooms) && serviceData.rooms[booking.roomIndex];
                          if (roomInfo) {
                            booking.roomInfo = {
                              name: roomInfo.name || roomInfo.type,
                              type: roomInfo.type,
                              roomNumber: roomInfo.roomNumber
                            };
                          }
                        } catch (error) {
                          console.error(`Error processing room info for booking ${booking.id}:`, error instanceof Error ? error.message : String(error));
                        }
                      }
                      
                      // Calculate total price if amount is 0 or not set
                      if ((!booking.totalPrice || booking.totalPrice === 0) && 
                          (!booking.amount || booking.amount === 0)) {
                        const startDate = new Date(booking.startDate);
                        const endDate = new Date(booking.endDate);
                        const days = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
                        
                        // Set price based on service type
                        switch(booking.serviceType) {
                          case 'hotel':
                            // For hotels, if there are specific rooms data available
                            if (serviceData.rooms && Array.isArray(serviceData.rooms) && serviceData.rooms.length > 0) {
                              // Get the average room price if multiple rooms exist
                              const roomPrices = serviceData.rooms
                                .map((room: any) => parseFloat(room.price) || 0)
                                .filter((price: number) => price > 0);
                              
                              if (roomPrices.length > 0) {
                                const avgRoomPrice = roomPrices.reduce((sum: number, price: number) => sum + price, 0) / roomPrices.length;
                                booking.totalPrice = avgRoomPrice * days;
                              } else {
                                booking.totalPrice = serviceData.pricePerNight * days;
                              }
                            } else {
                              booking.totalPrice = serviceData.pricePerNight * days;
                            }
                            break;
                          case 'car':
                            booking.totalPrice = serviceData.pricePerDay * days;
                            break;
                          case 'guide':
                            booking.totalPrice = serviceData.pricePerDay * days;
                            break;
                          case 'restaurant':
                            // For restaurants, calculate based on guests and a per-person rate
                            const perPersonRate = serviceData.priceRange === 'high' ? 100 : 
                                                serviceData.priceRange === 'medium' ? 50 : 30;
                            booking.totalPrice = booking.guestCount ? booking.guestCount * perPersonRate : 100;
                            break;
                          default:
                            // Handle all package types using our isPackageType function
                            if (isPackageType(booking.serviceType)) {
                              // For travel packages, use package price (per person or total)
                              if (serviceData.pricePerPerson || serviceData.price_per_person) {
                                booking.totalPrice = (serviceData.pricePerPerson || serviceData.price_per_person) * (booking.guestCount || 1);
                              } else if (serviceData.price) {
                                booking.totalPrice = parseFloat(serviceData.price) || serviceData.price;
                              } else if (serviceData.pricePerDay) {
                                booking.totalPrice = serviceData.pricePerDay * days;
                              } else {
                                booking.totalPrice = booking.amount || 0;
                              }
                            } else {
                              booking.totalPrice = booking.amount || 0;
                            }
                            break;
                        }
                      }
                    }
                  }
                } catch (serviceError) {
                  console.error(`Error fetching service data for booking ${booking.id}:`, 
                    serviceError instanceof Error ? serviceError.message : String(serviceError));
                }
              }
              
              return booking;
            } catch (error) {
              console.error(`Error enhancing booking ${booking.id}:`, error instanceof Error ? error.message : String(error));
              return booking;
            }
          })
        );
        
        // Sort bookings by createdAt date (most recent first)
        const sortedBookings = enhancedBookings.sort((a, b) => {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
        
        return sortedBookings;
      } catch (error) {
        console.error("Error fetching bookings:", error instanceof Error ? error.message : String(error));
        return [];
      }
    },
    refetchOnWindowFocus: false
  });

  const isPackageType = (type: string): boolean => {
    return ['package', 'travelPackage', 'travel_package', 'travel package'].includes(type);
  };

  const getServiceTypeLabel = (type: string) => {
    switch (type) {
      case 'hotel': return 'Hotel';
      case 'restaurant': return 'Restaurant';
      case 'car': return 'Car';
      case 'guide': return 'Guide';
      case 'travelPackage': 
      case 'package': 
      case 'travel_package':
      case 'travel package': return 'Travel Package';
      default: return type;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-amber-500" />;
      case 'processing_payment': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-blue-500" />;
      case 'cancelled': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'expired': return <XCircle className="h-4 w-4 text-gray-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setServiceTypeFilter(value === 'all' ? 'all' : value);
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error Loading Bookings</CardTitle>
          <CardDescription>There was a problem loading your bookings. Please try again later.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
          <div>
            <CardTitle className="flex items-center">
              <Calendar className="mr-2 h-5 w-5 text-blue-500" />
              Your Bookings
            </CardTitle>
            <CardDescription>Manage all bookings for your services</CardDescription>
          </div>
          <div className="mt-3 sm:mt-0">
            <div className="flex space-x-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing_payment">Processing Payment</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
              <button 
                onClick={() => refetch()}
                className="inline-flex items-center justify-center rounded-md border border-gray-200 px-3 py-2 text-sm font-medium hover:bg-gray-50"
                title="Refresh bookings"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
                Refresh
              </button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-0">
        {/* Revenue Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6 mx-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Total Bookings</span>
                <span className="text-2xl font-bold">{revenueSummary.totalBookings}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Confirmed Bookings</span>
                <span className="text-2xl font-bold">{revenueSummary.confirmedBookings}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Total Revenue</span>
                <span className="text-2xl font-bold">PKR {new Intl.NumberFormat('en-US').format(revenueSummary.totalRevenue)}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 bg-blue-50">
              <div className="flex flex-col">
                <span className="text-sm text-blue-700">Confirmed Revenue</span>
                <span className="text-2xl font-bold text-blue-700">PKR {new Intl.NumberFormat('en-US').format(revenueSummary.confirmedRevenue)}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 bg-green-50">
              <div className="flex flex-col">
                <span className="text-sm text-green-700">Paid Revenue</span>
                <span className="text-2xl font-bold text-green-700">PKR {new Intl.NumberFormat('en-US').format(revenueSummary.paidRevenue)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <Tabs defaultValue="all" value={activeTab} onValueChange={handleTabChange} className="mx-6">
          <TabsList className="grid grid-cols-6 w-full">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="hotel">Hotels</TabsTrigger>
            <TabsTrigger value="restaurant">Restaurants</TabsTrigger>
            <TabsTrigger value="car">Cars</TabsTrigger>
            <TabsTrigger value="guide">Guides</TabsTrigger>
            <TabsTrigger value="package">Packages</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-full h-16 bg-gray-100 rounded-md animate-pulse"></div>
              ))}
            </div>
          ) : !data || data.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-3 text-lg font-medium text-gray-900">No bookings found</h3>
              <p className="mt-2 text-sm text-gray-500">
                There are no bookings matching your filters. Try changing your filter options.
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Booking ID</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead className="hidden md:table-cell">Customer</TableHead>
                      <TableHead className="hidden md:table-cell">Dates</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden md:table-cell">Payment</TableHead>
                      <TableHead className="hidden md:table-cell">Price</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium">#{booking.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <span className="mr-2">
                              {serviceTypeIcons[booking.serviceType as keyof typeof serviceTypeIcons] || null}
                            </span>
                            <div>
                              <div className="font-medium">{getServiceTypeLabel(booking.serviceType)}</div>
                              <div className="text-sm text-gray-500 hidden md:block">{booking.serviceName || `ID: ${booking.serviceId}`}</div>
                              {booking.serviceType === 'hotel' && (
                                <div className="text-xs text-blue-600 mt-1">
                                  {booking.roomInfo?.roomNumber && (
                                    <span className="font-medium">
                                      Room No: {booking.roomInfo.roomNumber}
                                    </span>
                                  )}
                                  {booking.room_No && !booking.roomInfo?.roomNumber && (
                                    <span className="font-medium">
                                      Room No: {booking.room_No}
                                    </span>
                                  )}
                                  {!booking.roomInfo?.roomNumber && !booking.room_No && (
                                    <span className="font-medium">
                                      {booking.roomInfo?.name || booking.roomInfo?.type || 'Standard Room'}
                                    </span>
                                  )}
                                </div>
                              )}
                              {booking.serviceType === 'restaurant' && booking.menu && booking.menu.items && booking.menu.items.length > 0 && (
                                <div className="text-xs text-green-600 mt-1 max-w-xs">
                                  <span className="font-medium">Ordered Items: </span>
                                  <span className="block mt-1 bg-gray-50 p-1 rounded border border-gray-100">
                                    {booking.menu.items.map((item, idx) => (
                                      <span key={idx} className="flex justify-between text-gray-600">
                                        <span>{item.itemId}</span>
                                        <span>Qty: {item.quantity}</span>
                                      </span>
                                    ))}
                                    {booking.menu.estimatedTotal > 0 && (
                                      <span className="flex justify-between font-medium mt-1 pt-1 border-t border-gray-200">
                                        <span>Estimated Total:</span>
                                        <span>PKR {booking.menu.estimatedTotal}</span>
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}
                              {booking.serviceType === 'restaurant' && booking.bookedMenu && booking.bookedMenu.length > 0 && (
                                <div className="text-xs text-green-600 mt-1 max-w-xs">
                                  <span className="font-medium">Ordered Items: </span>
                                  <span className="block mt-1 bg-gray-50 p-1 rounded border border-gray-100">
                                    {booking.bookedMenu.map((item, idx) => (
                                      <span key={idx} className="flex justify-between text-gray-600">
                                        <span>{item.name}</span>
                                        <span>Qty: {item.quantity}</span>
                                      </span>
                                    ))}
                                    {booking.estimatedTotal && (
                                      <span className="flex justify-between font-medium mt-1 pt-1 border-t border-gray-200">
                                        <span>Estimated Total:</span>
                                        <span>PKR {booking.estimatedTotal}</span>
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="font-medium">
                            {booking.user?.name || booking.customerName || (booking.user?.username ? `@${booking.user.username}` : 'Unknown Customer')}
                          </div>
                          <div className="text-sm text-gray-500">
                            {booking.user?.email || 'No contact email available'}
                            {booking.user?.phone && <span className="ml-1">• {booking.user.phone}</span>}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="font-medium">{format(new Date(booking.startDate), 'MMM d, yyyy')}</div>
                          <div className="text-sm text-gray-500">
                            to {format(new Date(booking.endDate), 'MMM d, yyyy')}
                          </div>
                          <div className="text-xs text-gray-400">
                            {Math.ceil((new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) / (1000 * 60 * 60 * 24))} days
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="hidden md:inline">{getStatusIcon(booking.status)}</span>
                            <span>{statusBadges[booking.status as keyof typeof statusBadges] || booking.status}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {booking.paymentStatus === 'paid' ? (
                            <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">Paid</Badge>
                          ) : booking.paymentStatus === 'pending' ? (
                            <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">Pending</Badge>
                          ) : booking.paymentStatus === 'refunded' ? (
                            <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">Refunded</Badge>
                          ) : (
                            <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">Not Paid</Badge>
                          )}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {booking.totalPrice 
                            ? `PKR ${new Intl.NumberFormat('en-US').format(booking.totalPrice)}`
                            : typeof booking.amount === 'number' && booking.amount > 0 
                              ? `PKR ${new Intl.NumberFormat('en-US').format(booking.amount)}`
                              : 'PKR 0'
                          }
                        </TableCell>
                        <TableCell>
                          {(booking.paymentStatus === 'pending' || !booking.paymentStatus) && booking.status !== 'cancelled' && (
                            <a 
                              href={`/checkout/${booking.id}`}
                              className="inline-flex items-center justify-center rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                              Pay Now
                            </a>
                          )}
                          {booking.paymentStatus === 'paid' && (
                            <span className="text-sm text-green-600">Paid</span>
                          )}
                          {booking.status === 'cancelled' && (
                            <span className="text-sm text-red-600">Cancelled</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VendorBookingsList;