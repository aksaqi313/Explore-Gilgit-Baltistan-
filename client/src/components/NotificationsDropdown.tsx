import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { format } from 'date-fns';
import { queryClient, apiRequest } from '@/lib/queryClient';

interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  relatedId: number;
  isRead: boolean;
  createdAt: string;
}

const NotificationsDropdown: React.FC = () => {
  const { data: notifications = [], refetch } = useQuery<Notification[]>({
    queryKey: ['/api/notifications'],
  });

  const { data: unreadCount = { count: 0 }, refetch: refetchCount } = useQuery<{ count: number }>({
    queryKey: ['/api/notifications/unread-count'],
  });

  // Sort notifications by createdAt date in descending order (newest first)
  const sortedNotifications = [...notifications].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Mark notification as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('POST', `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/unread-count'] });
    },
  });

  // Mark all as read mutation  
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', '/api/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/unread-count'] });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  // Periodically check for new notifications
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
      refetchCount();
    }, 60000); // Check every minute
    
    return () => clearInterval(interval);
  }, [refetch, refetchCount]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'booking':
        return <span className="flex-shrink-0 h-2 w-2 rounded-full bg-green-500 mr-2" />;
      case 'review':
        return <span className="flex-shrink-0 h-2 w-2 rounded-full bg-yellow-500 mr-2" />;
      default:
        return <span className="flex-shrink-0 h-2 w-2 rounded-full bg-blue-500 mr-2" />;
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount.count > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 text-xs bg-red-500 text-white rounded-full flex items-center justify-center">
              {unreadCount.count > 9 ? '9+' : unreadCount.count}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="p-3 border-b flex justify-between items-center">
          <h3 className="font-medium">Notifications</h3>
          {unreadCount.count > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleMarkAllAsRead}
              disabled={markAllAsReadMutation.isPending}
            >
              Mark all as read
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {sortedNotifications.length > 0 ? (
            sortedNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-3 border-b flex items-start cursor-pointer hover:bg-gray-50 ${
                  !notification.isRead ? 'bg-blue-50' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                {getNotificationIcon(notification.type)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 truncate">
                    {notification.title}
                  </p>
                  <p className="text-sm text-gray-600 mt-0.5">
                    {notification.message}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {format(new Date(notification.createdAt), 'MMM d, yyyy • h:mm a')}
                  </p>
                </div>
                {!notification.isRead && (
                  <span className="flex-shrink-0 h-2 w-2 rounded-full bg-blue-500 ml-2" />
                )}
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">
              No notifications
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationsDropdown;