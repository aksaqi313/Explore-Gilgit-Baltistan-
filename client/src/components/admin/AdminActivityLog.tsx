import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Trash2,
  Edit,
  CheckCircle2,
  XCircle,
  UserCheck,
  UserX,
  Building,
  Car,
  Utensils,
  UserRound,
} from 'lucide-react';
import { getQueryFn } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

interface ActivityLog {
  id: number;
  userId: number;
  activityType: string;
  ipAddress?: string;
  userAgent?: string;
  deviceType?: string;
  browserInfo?: string;
  locationInfo?: any;
  sessionId?: string;
  loginStatus?: string;
  details?: {
    action?: string;
    entityType?: string;
    entityId?: number;
    [key: string]: any;
  };
  created_at: string;
  createdAt?: string;
}

interface AdminActivityLogProps {
  limit?: number;
}

const AdminActivityLog: React.FC<AdminActivityLogProps> = ({ limit = 8 }) => {
  const { data: activityLogs, isLoading, refetch } = useQuery<ActivityLog[]>({
    queryKey: ['/api/admin/activity-logs'],
    queryFn: getQueryFn(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });
  
  // Also refetch when component mounts
  React.useEffect(() => {
    refetch();
  }, [refetch]);

  const formatDate = (dateString: string) => {
    // Validate date string first
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      // Check if date is valid
      if (isNaN(date.getTime())) return 'N/A';
      
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'N/A';
    }
  };

  const getActionIcon = (action: string | undefined, entity: string) => {
    if (!action) return getEntityIcon(entity);
    switch (action.toLowerCase()) {
      case 'approve':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'reject':
      case 'decline':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'delete':
        return <Trash2 className="h-5 w-5 text-red-500" />;
      case 'edit':
      case 'update':
        return <Edit className="h-5 w-5 text-blue-500" />;
      case 'activate':
        return <UserCheck className="h-5 w-5 text-green-500" />;
      case 'deactivate':
      case 'suspend':
        return <UserX className="h-5 w-5 text-red-500" />;
      default:
        // Return entity-based icon for default cases
        return getEntityIcon(entity);
    }
  };

  const getEntityIcon = (entity: string | undefined) => {
    if (!entity) return <Edit className="h-5 w-5 text-gray-500" />;
    switch (entity.toLowerCase()) {
      case 'hotel':
        return <Building className="h-5 w-5 text-blue-500" />;
      case 'restaurant':
        return <Utensils className="h-5 w-5 text-amber-500" />;
      case 'car':
        return <Car className="h-5 w-5 text-green-500" />;
      case 'guide':
        return <UserRound className="h-5 w-5 text-purple-500" />;
      case 'user':
      case 'vendor':
      case 'traveler':
      case 'admin':
        return <UserRound className="h-5 w-5 text-gray-500" />;
      default:
        return <Edit className="h-5 w-5 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Admin Activity Log</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading activity logs...</p>
        </CardContent>
      </Card>
    );
  }

  // Get the date from either created_at or createdAt field
  const getDateString = (log: ActivityLog) => {
    return log.created_at || log.createdAt || '';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Activity Log</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {!activityLogs || activityLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity logs found</p>
          ) : (
            activityLogs.slice(0, limit).map((log) => (
              <div key={log.id} className="flex items-start space-x-4">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>
                    {log.userId ? log.userId.toString().charAt(0).toUpperCase() : 'A'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium leading-none">
                      Admin {log.userId} ({log.activityType})
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(getDateString(log))}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {getActionIcon(
                      log.details?.action, 
                      log.details?.entityType || ''
                    )}
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium">
                        {log.details?.action 
                          ? log.details.action.charAt(0).toUpperCase() + log.details.action.slice(1) 
                          : log.activityType
                        }
                      </span>{' '}
                      {log.details?.entityType && (
                        <>
                          <span className="capitalize">{log.details.entityType}</span> 
                          {log.details.entityId ? `#${log.details.entityId}` : ''}
                        </>
                      )}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {log.deviceType && (
                      <span className="mr-2">Device: {log.deviceType}</span>
                    )}
                    {log.browserInfo && (
                      <span>Browser: {log.browserInfo}</span>
                    )}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        {activityLogs && activityLogs.length > 0 && (
          <Link href="/admin/activity-logs">
            <Button variant="link" className="mt-4 px-0 w-full text-center">
              View All Activity
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminActivityLog;