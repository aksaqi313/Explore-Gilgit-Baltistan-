import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { getQueryFn } from '@/lib/queryClient';
import {
  CheckCircle2,
  XCircle,
  Clock,
  MoreVertical,
  UserCog,
  UserX,
  ShieldCheck,
  User,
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

interface UserData {
  id: number;
  username: string;
  email: string;
  name: string;
  user_type: string;
  is_approved: boolean | null;
  is_active: boolean;
  created_at: Date;
}

interface RecentUsersProps {
  limit?: number;
}

const RecentUsers: React.FC<RecentUsersProps> = ({ limit = 5 }) => {
  const { data: users, isLoading } = useQuery<UserData[]>({
    queryKey: ['/api/admin/users/recent'],
    queryFn: getQueryFn(),
  });

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getUserTypeLabel = (type: string) => {
    switch (type) {
      case 'vendor':
        return (
          <Badge className="bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100">
            <UserCog className="h-3 w-3 mr-1" />
            Vendor
          </Badge>
        );
      case 'admin':
        return (
          <Badge className="bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-100">
            <ShieldCheck className="h-3 w-3 mr-1" />
            Admin
          </Badge>
        );
      case 'customer':
      case 'traveler':
        return (
          <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
            <User className="h-3 w-3 mr-1" />
            Traveler
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-100">
            <User className="h-3 w-3 mr-1" />
            User
          </Badge>
        );
    }
  };

  const getApprovalStatus = (isApproved: boolean | null) => {
    if (isApproved === true) {
      return (
        <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Approved
        </Badge>
      );
    } else if (isApproved === false) {
      return (
        <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100">
          <XCircle className="h-3 w-3 mr-1" />
          Rejected
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-100">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
    }
  };

  if (isLoading) {
    return (
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle>Recent Users</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading recent users...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>Recent Users</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {!users || users.length === 0 ? (
            <p className="text-sm text-muted-foreground">No users found</p>
          ) : (
            users.slice(0, limit).map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>
                      {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {getUserTypeLabel(user.user_type)}
                      {user.user_type === 'vendor' && getApprovalStatus(user.is_approved)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-xs text-muted-foreground text-right">
                    {formatDate(user.created_at)}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View Profile</DropdownMenuItem>
                      <DropdownMenuItem>Edit User</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {user.is_approved === null && user.user_type === 'vendor' && (
                        <>
                          <DropdownMenuItem className="text-green-600">
                            Approve Vendor
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            Reject Vendor
                          </DropdownMenuItem>
                        </>
                      )}
                      {user.is_active ? (
                        <DropdownMenuItem className="text-red-600">
                          <UserX className="h-4 w-4 mr-2" />
                          Suspend User
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem className="text-green-600">
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Activate User
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))
          )}
        </div>
        {users && users.length > 0 && (
          <Link href="/admin/users">
            <Button variant="link" className="mt-4 px-0 w-full text-center text-blue-500 hover:text-blue-600">
              View All Users
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentUsers;