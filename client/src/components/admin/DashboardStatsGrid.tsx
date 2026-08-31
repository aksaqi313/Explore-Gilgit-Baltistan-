import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Users,
  CreditCard,
  Utensils,
  Building,
  Car,
  UserRound,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
} from 'lucide-react';

interface Stat {
  id: string;
  name: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  changeType?: 'up' | 'down' | 'neutral';
  changeText?: string;
}

interface DashboardStats {
  totalUsers: number;
  totalVendors: number;
  totalBookings: number;
  totalRevenue: number;
  totalListings: number;
  pendingApprovals: number;
  recentUsers: any[];
  recentBookings: any[];
  userGrowth?: number;
  revenueGrowth?: number;
  bookingGrowth?: number;
}

const DashboardStatsGrid: React.FC = () => {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/admin/stats'],
    queryFn: getQueryFn(),
  });

  const getChangeType = (value?: number): 'up' | 'down' | 'neutral' => {
    if (!value) return 'neutral';
    if (value > 0) return 'up';
    if (value < 0) return 'down';
    return 'neutral';
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  // Default stats for loading state
  const defaultStats: Stat[] = [
    {
      id: 'total-users',
      name: 'Total Users',
      value: '-',
      icon: <Users className="h-5 w-5 text-blue-500" />,
    },
    {
      id: 'total-bookings',
      name: 'Total Bookings',
      value: '-',
      icon: <CreditCard className="h-5 w-5 text-indigo-500" />,
    },
    {
      id: 'total-revenue',
      name: 'Total Revenue',
      value: '-',
      icon: <TrendingUp className="h-5 w-5 text-green-500" />,
    },
    {
      id: 'active-listings',
      name: 'Active Listings',
      value: '-',
      icon: <Building className="h-5 w-5 text-amber-500" />,
    },
    {
      id: 'pending-approvals',
      name: 'Pending Approvals',
      value: '-',
      icon: <Clock className="h-5 w-5 text-orange-500" />,
    },
  ];

  // If data is available, format it
  const getStatsItems = (): Stat[] => {
    if (!stats) return defaultStats;

    return [
      {
        id: 'total-users',
        name: 'Total Users',
        value: stats.totalUsers.toLocaleString(),
        icon: <Users className="h-5 w-5 text-blue-500" />,
        ...(stats.userGrowth !== undefined && {
          change: `${Math.abs(stats.userGrowth)}%`,
          changeType: getChangeType(stats.userGrowth),
          changeText: stats.userGrowth > 0 ? 'more than last month' : 'less than last month',
        }),
      },
      {
        id: 'total-bookings',
        name: 'Total Bookings',
        value: stats.totalBookings.toLocaleString(),
        icon: <CreditCard className="h-5 w-5 text-indigo-500" />,
        ...(stats.bookingGrowth !== undefined && {
          change: `${Math.abs(stats.bookingGrowth)}%`,
          changeType: getChangeType(stats.bookingGrowth),
          changeText: stats.bookingGrowth > 0 ? 'more than last month' : 'less than last month',
        }),
      },
      {
        id: 'total-revenue',
        name: 'Total Revenue',
        value: formatCurrency(stats.totalRevenue),
        icon: <TrendingUp className="h-5 w-5 text-green-500" />,
        ...(stats.revenueGrowth !== undefined && {
          change: `${Math.abs(stats.revenueGrowth)}%`,
          changeType: getChangeType(stats.revenueGrowth),
          changeText: stats.revenueGrowth > 0 ? 'more than last month' : 'less than last month',
        }),
      },
      {
        id: 'active-listings',
        name: 'Active Listings',
        value: stats.totalListings.toLocaleString(),
        icon: <Building className="h-5 w-5 text-amber-500" />,
      },
      {
        id: 'pending-approvals',
        name: 'Pending Approvals',
        value: stats.pendingApprovals.toLocaleString(),
        icon: <Clock className="h-5 w-5 text-orange-500" />,
      },
    ];
  };

  const statsItems = getStatsItems();

  const renderChangeIndicator = (type: 'up' | 'down' | 'neutral' | undefined) => {
    switch (type) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      case 'neutral':
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {statsItems.map((stat) => (
        <Card key={stat.id} className={isLoading ? 'opacity-70' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
            {stat.icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            {stat.change && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center">
                {renderChangeIndicator(stat.changeType || 'neutral')}
                <span className="ml-1">
                  {stat.change} {stat.changeText}
                </span>
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default DashboardStatsGrid;