import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getQueryFn } from '@/lib/queryClient';
import { Booking } from '@shared/schema';
import {
  CheckCircle2,
  XCircle,
  Clock,
  MoreVertical,
  Building,
  Car,
  Utensils,
  UserRound,
  Calendar,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

interface RecentBookingsProps {
  limit?: number;
}

const RecentBookings: React.FC<RecentBookingsProps> = ({ limit = 5 }) => {
  const { data: bookings, isLoading } = useQuery<Booking[]>({
    queryKey: ['/api/admin/bookings/recent'],
    queryFn: getQueryFn(),
  });

  const formatDate = (date: Date) => {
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
        return <Building className="h-4 w-4 mr-1 text-blue-500" />;
      case 'restaurant':
        return <Utensils className="h-4 w-4 mr-1 text-amber-500" />;
      case 'car':
        return <Car className="h-4 w-4 mr-1 text-green-500" />;
      case 'guide':
        return <UserRound className="h-4 w-4 mr-1 text-purple-500" />;
      default:
        return <Calendar className="h-4 w-4 mr-1 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle>Recent Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading recent bookings...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>Recent Bookings</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {!bookings || bookings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No bookings found</p>
          ) : (
            bookings.slice(0, limit).map((booking) => (
              <div key={booking.id} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    {getServiceTypeIcon(booking.serviceType)}
                  </div>
                  <div>
                    <p className="text-sm font-medium leading-none">
                      {booking.customerName || 'Unknown Customer'}
                    </p>
                    <div className="flex items-center mt-1">
                      <span className="text-xs text-muted-foreground">
                        {formatDate(booking.startDate || (booking as any).start_date)}
                        {' - '}
                        {formatDate(booking.endDate || (booking as any).end_date)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {getStatusBadge(booking.status)}
                      <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                        {booking.serviceType}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-sm font-medium">{formatCurrency(booking.amount)}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View Details</DropdownMenuItem>
                      <DropdownMenuItem>Contact Customer</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {booking.status === 'pending' && (
                        <>
                          <DropdownMenuItem className="text-green-600">
                            Confirm Booking
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            Cancel Booking
                          </DropdownMenuItem>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <DropdownMenuItem className="text-blue-600">
                          Mark as Completed
                        </DropdownMenuItem>
                      )}
                      {booking.hasReview ? (
                        <DropdownMenuItem>View Review</DropdownMenuItem>
                      ) : (
                        booking.status === 'completed' && (
                          <DropdownMenuItem>Request Review</DropdownMenuItem>
                        )
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))
          )}
        </div>
        {bookings && bookings.length > 0 && (
          <Link href="/admin/bookings">
            <Button variant="link" className="mt-4 px-0 w-full text-center">
              View All Bookings
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentBookings;