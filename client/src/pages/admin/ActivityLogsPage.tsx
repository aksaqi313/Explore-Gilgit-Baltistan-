import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';
import AdminLayout from '@/components/admin/AdminLayout';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Search, UserRound, ShieldAlert, FileText, Download, Loader2 } from 'lucide-react';

// Simple Spinner component
const Spinner = ({ size = "md" }: { size?: "sm" | "md" | "lg" }) => {
  const sizeClass = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8"
  };
  
  return (
    <Loader2 className={`${sizeClass[size]} animate-spin`} />
  );
};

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

const ActivityLogsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const { data: activityLogs, isLoading, error } = useQuery<ActivityLog[]>({
    queryKey: ['/api/admin/activity-logs'],
    queryFn: getQueryFn(),
  });
  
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
  
  // Get the date from either created_at or createdAt field
  const getDateString = (log: ActivityLog) => {
    return log.created_at || log.createdAt || '';
  };
  
  // Filter logs based on search term
  const filteredLogs = activityLogs ? activityLogs.filter(log => {
    const searchTermLower = searchTerm.toLowerCase();
    return (
      log.activityType?.toLowerCase().includes(searchTermLower) ||
      log.details?.action?.toLowerCase().includes(searchTermLower) ||
      log.details?.entityType?.toLowerCase().includes(searchTermLower) ||
      log.userId?.toString().includes(searchTermLower) ||
      log.deviceType?.toLowerCase().includes(searchTermLower) ||
      log.browserInfo?.toLowerCase().includes(searchTermLower)
    );
  }) : [];
  
  // Sort logs by date (newest first)
  const sortedLogs = [...filteredLogs].sort((a, b) => {
    const dateA = new Date(getDateString(a));
    const dateB = new Date(getDateString(b));
    return dateB.getTime() - dateA.getTime();
  });
  
  // Get activity icon based on activity type
  const getActivityIcon = (log: ActivityLog) => {
    switch (log.activityType) {
      case 'login':
      case 'logout':
        return <UserRound className="h-5 w-5 text-blue-500" />;
      case 'security':
      case 'admin_action':
        return <ShieldAlert className="h-5 w-5 text-yellow-500" />;
      default:
        return <FileText className="h-5 w-5 text-gray-500" />;
    }
  };
  
  // Get action description
  const getActionDescription = (log: ActivityLog) => {
    if (log.details?.action) {
      const action = log.details.action.charAt(0).toUpperCase() + log.details.action.slice(1);
      if (log.details.entityType) {
        const entityType = log.details.entityType.charAt(0).toUpperCase() + log.details.entityType.slice(1);
        return `${action} ${entityType} ${log.details.entityId ? `#${log.details.entityId}` : ''}`;
      }
      return action;
    }
    return log.activityType.charAt(0).toUpperCase() + log.activityType.slice(1);
  };
  
  return (
    <AdminLayout title="Activity Logs">
      <div className="flex items-center mb-6 justify-between">
        <div className="relative w-1/3">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search activity logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export Logs
        </Button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="text-center py-8 text-red-500">
          Error loading activity logs. Please try again.
        </div>
      ) : (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">User</TableHead>
                <TableHead className="w-[140px]">Date & Time</TableHead>
                <TableHead>Activity Type</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Device / Browser</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No activity logs found
                  </TableCell>
                </TableRow>
              ) : (
                sortedLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          {log.userId ? log.userId.toString().charAt(0).toUpperCase() : 'A'}
                        </AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell className="font-medium">{formatDate(getDateString(log))}</TableCell>
                    <TableCell className="flex items-center gap-2">
                      {getActivityIcon(log)}
                      <span className="capitalize">{log.activityType}</span>
                    </TableCell>
                    <TableCell>{getActionDescription(log)}</TableCell>
                    <TableCell>{log.ipAddress || 'N/A'}</TableCell>
                    <TableCell>
                      {log.deviceType && <span className="mr-2 capitalize">{log.deviceType}</span>}
                      {log.browserInfo && <span className="text-muted-foreground">{log.browserInfo}</span>}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </AdminLayout>
  );
};

export default ActivityLogsPage; 