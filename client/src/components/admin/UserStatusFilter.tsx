import React from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  ShieldCheck,
  UserCheck,
  Store,
} from 'lucide-react';

interface UserStatusFilterProps {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  pendingVendors: number;
  admins: number;
  vendors: number;
  travelers: number;
  onFilterChange: (filter: string, type: 'status' | 'type') => void;
}

const UserStatusFilter: React.FC<UserStatusFilterProps> = ({
  totalUsers,
  activeUsers,
  inactiveUsers,
  pendingVendors,
  admins,
  vendors,
  travelers,
  onFilterChange,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>User Status Overview</CardTitle>
        <CardDescription>
          Filter users by status or type to manage accounts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="status" className="space-y-4">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="status">Status</TabsTrigger>
            <TabsTrigger value="type">User Type</TabsTrigger>
          </TabsList>
          
          <TabsContent value="status" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                variant="outline"
                className="flex flex-col items-center justify-center h-24 space-y-2"
                onClick={() => onFilterChange('all', 'status')}
              >
                <Users className="h-8 w-8 text-blue-500" />
                <div className="text-center">
                  <div className="text-sm font-medium">All Users</div>
                  <Badge variant="secondary" className="mt-1">
                    {totalUsers}
                  </Badge>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="flex flex-col items-center justify-center h-24 space-y-2"
                onClick={() => onFilterChange('active', 'status')}
              >
                <CheckCircle2 className="h-8 w-8 text-green-500" />
                <div className="text-center">
                  <div className="text-sm font-medium">Active</div>
                  <Badge variant="secondary" className="mt-1">
                    {activeUsers}
                  </Badge>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="flex flex-col items-center justify-center h-24 space-y-2"
                onClick={() => onFilterChange('inactive', 'status')}
              >
                <XCircle className="h-8 w-8 text-red-500" />
                <div className="text-center">
                  <div className="text-sm font-medium">Inactive</div>
                  <Badge variant="secondary" className="mt-1">
                    {inactiveUsers}
                  </Badge>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="flex flex-col items-center justify-center h-24 space-y-2"
                onClick={() => onFilterChange('pending', 'status')}
              >
                <Clock className="h-8 w-8 text-amber-500" />
                <div className="text-center">
                  <div className="text-sm font-medium">Pending</div>
                  <Badge variant="secondary" className="mt-1">
                    {pendingVendors}
                  </Badge>
                </div>
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="type" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                variant="outline"
                className="flex flex-col items-center justify-center h-24 space-y-2"
                onClick={() => onFilterChange('all', 'type')}
              >
                <Users className="h-8 w-8 text-blue-500" />
                <div className="text-center">
                  <div className="text-sm font-medium">All Types</div>
                  <Badge variant="secondary" className="mt-1">
                    {totalUsers}
                  </Badge>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="flex flex-col items-center justify-center h-24 space-y-2"
                onClick={() => onFilterChange('admin', 'type')}
              >
                <ShieldCheck className="h-8 w-8 text-purple-500" />
                <div className="text-center">
                  <div className="text-sm font-medium">Admins</div>
                  <Badge variant="secondary" className="mt-1">
                    {admins}
                  </Badge>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="flex flex-col items-center justify-center h-24 space-y-2"
                onClick={() => onFilterChange('vendor', 'type')}
              >
                <Store className="h-8 w-8 text-blue-500" />
                <div className="text-center">
                  <div className="text-sm font-medium">Vendors</div>
                  <Badge variant="secondary" className="mt-1">
                    {vendors}
                  </Badge>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="flex flex-col items-center justify-center h-24 space-y-2"
                onClick={() => onFilterChange('traveler', 'type')}
              >
                <UserCheck className="h-8 w-8 text-green-500" />
                <div className="text-center">
                  <div className="text-sm font-medium">Travelers</div>
                  <Badge variant="secondary" className="mt-1">
                    {travelers}
                  </Badge>
                </div>
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default UserStatusFilter; 