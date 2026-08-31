import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import DashboardStatsGrid from '@/components/admin/DashboardStatsGrid';
import RecentUsers from '@/components/admin/RecentUsers';
import RecentBookings from '@/components/admin/RecentBookings';
import AdminActivityLog from '@/components/admin/AdminActivityLog';
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';
import { formatCurrency } from '@/lib/format';

interface RevenueData {
  name: string;
  total: number;
  hotels: number;
  restaurants: number;
  cars: number;
  guides: number;
  travelPackages?: number;
}

const AdminDashboardPage: React.FC = () => {
  const { data: revenueData, isLoading: isRevenueLoading } = useQuery<RevenueData[]>({
    queryKey: ['/api/admin/revenue-chart'],
    queryFn: getQueryFn(),
  });

  // Default data for the chart if API data is not available
  const defaultChartData = [
    { name: 'Jan', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Feb', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Mar', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Apr', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'May', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Jun', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Jul', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Aug', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Sep', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Oct', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Nov', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
    { name: 'Dec', total: 0, hotels: 0, restaurants: 0, cars: 0, guides: 0, travelPackages: 0 },
  ];

  const chartData = revenueData || defaultChartData;

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6">
        {/* Stats Grid */}
        <DashboardStatsGrid />

        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
            <CardDescription>Monthly revenue breakdown by service types</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="total" className="space-y-4">
              <TabsList>
                <TabsTrigger value="total">Total</TabsTrigger>
                <TabsTrigger value="hotels">Hotels</TabsTrigger>
                <TabsTrigger value="restaurants">Restaurants</TabsTrigger>
                <TabsTrigger value="cars">Cars</TabsTrigger>
                <TabsTrigger value="guides">Guides</TabsTrigger>
                <TabsTrigger value="travelPackages">Travel Packages</TabsTrigger>
              </TabsList>
              <TabsContent value="total" className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `PKR ${value}`}
                    />
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                      horizontal={true}
                      vertical={false}
                    />
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="total"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="hotels" className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `PKR ${value}`}
                    />
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                      horizontal={true}
                      vertical={false}
                    />
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="hotels"
                      stroke="#0ea5e9"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="restaurants" className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `PKR ${value}`}
                    />
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                      horizontal={true}
                      vertical={false}
                    />
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="restaurants"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="cars" className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `PKR ${value}`}
                    />
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                      horizontal={true}
                      vertical={false}
                    />
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="cars"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="guides" className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `PKR ${value}`}
                    />
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                      horizontal={true}
                      vertical={false}
                    />
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="guides"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="travelPackages" className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `PKR ${value}`}
                    />
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                      horizontal={true}
                      vertical={false}
                    />
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="travelPackages"
                      stroke="#ec4899"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Recent Activity Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <RecentUsers limit={5} />
          <RecentBookings limit={5} />
        </div>

        {/* Admin Activity Log */}
        <AdminActivityLog limit={8} />
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;