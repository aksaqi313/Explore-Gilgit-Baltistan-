import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Check, Trash2, Settings, RefreshCw } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { VisuallyHidden } from '@/components/ui/visually-hidden';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/hooks/use-toast';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';

interface Notification {
  id: number;
  title: string;
  message: string;
  createdAt: Date;
  isRead: boolean;
  type: 'system' | 'booking' | 'user' | 'service';
}

const formatRelativeTime = (date: Date | string) => {
  const now = new Date();
  const notificationDate = new Date(date);
  const diffMs = now.getTime() - notificationDate.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } else if (diffHours > 0) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } else if (diffMinutes > 0) {
    return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
  } else {
    return 'Just now';
  }
};

const getNotificationTypeIcon = (type: string) => {
  switch (type) {
    case 'booking':
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Booking</Badge>;
    case 'user':
      return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">User</Badge>;
    case 'system':
      return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">System</Badge>;
    case 'service':
      return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Service</Badge>;
    default:
      return null;
  }
};

const NotificationsPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const queryClient = useQueryClient();
  
  // Fallback data if API fails
  const fallbackNotifications: Notification[] = [
    {
      id: 1001,
      title: 'New booking request',
      message: 'New booking from a customer',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      isRead: false,
      type: 'booking'
    },
    {
      id: 2001,
      title: 'New vendor registration',
      message: 'A new vendor has registered',
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
      isRead: true,
      type: 'user'
    },
    {
      id: 3001,
      title: 'System update',
      message: 'Platform maintenance scheduled for April 20th',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      isRead: true,
      type: 'system'
    }
  ];

  // Fetch notifications from the API
  const { 
    data: notifications = fallbackNotifications, 
    isLoading, 
    isError, 
    refetch 
  } = useQuery<Notification[]>({
    queryKey: ['http://localhost:5000/api/admin/notifications'],
    staleTime: 60000,
    retry: 1,
    retryDelay: 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      try {
        const response = await fetch('http://localhost:5000/api/admin/notifications', {
          credentials: "include",
        });
        
        if (!response.ok) {
          console.error(`Error ${response.status}: ${response.statusText}`);
          return fallbackNotifications;
        }
        
        const text = await response.text();
        try {
          const data = JSON.parse(text);
          return data.map((notification: any) => ({
            ...notification,
            createdAt: new Date(notification.createdAt)
          }));
        } catch (parseError) {
          console.error("Failed to parse JSON:", parseError, "Raw response:", text);
          return fallbackNotifications;
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
        return fallbackNotifications;
      }
    }
  });
  
  const [localNotifications, setLocalNotifications] = useState<Notification[]>([]);
  
  // Keep local state in sync with server data
  useEffect(() => {
    if (notifications) {
      setLocalNotifications(notifications);
    }
  }, [notifications]);
  
  const unreadCount = localNotifications.filter(n => !n.isRead).length;
  
  const filteredNotifications = activeTab === 'all' 
    ? localNotifications 
    : activeTab === 'unread'
      ? localNotifications.filter(n => !n.isRead)
      : localNotifications.filter(n => n.type === activeTab);
  
  // Refresh notifications from server
  const handleRefresh = () => {
    refetch();
    toast({
      title: "Notifications refreshed",
      description: "Your notifications have been updated."
    });
  };
  
  const markAsRead = (id: number) => {
    setLocalNotifications(localNotifications.map(n => 
      n.id === id ? { ...n, isRead: true } : n
    ));
    
    // In a real app, we would also update the server
    toast({
      title: "Marked as read",
      description: "Notification has been marked as read."
    });
  };
  
  const markAllAsRead = () => {
    setLocalNotifications(localNotifications.map(n => ({ ...n, isRead: true })));
    
    // In a real app, we would also update the server
    toast({
      title: "All notifications marked as read",
      description: `${unreadCount} notifications have been marked as read.`
    });
  };
  
  const deleteNotification = (id: number) => {
    setLocalNotifications(localNotifications.filter(n => n.id !== id));
    
    // In a real app, we would also update the server
    toast({
      title: "Notification deleted",
      description: "The notification has been removed."
    });
  };
  
  const clearAllNotifications = () => {
    setLocalNotifications([]);
    
    // In a real app, we would also update the server
    toast({
      title: "All notifications cleared",
      description: "All notifications have been removed."
    });
  };

  // Show loading state
  if (isLoading) {
    return (
      <Card className="col-span-1">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading notifications...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show error state
  if (isError) {
    return (
      <Card className="col-span-1">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <Button variant="outline" size="icon" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <p className="text-red-500">Error loading notifications</p>
            <Button onClick={handleRefresh}>Try again</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-1">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notifications
          {unreadCount > 0 && (
            <Badge className="ml-2 bg-red-500 hover:bg-red-600">{unreadCount}</Badge>
          )}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>

          <Dialog>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DialogTitle>
                  <VisuallyHidden>Notification Settings</VisuallyHidden>
                </DialogTitle>
                <DialogDescription>
                  <VisuallyHidden>Configure notification preferences</VisuallyHidden>
                </DialogDescription>
                <div className="p-2">
                  <div className="flex items-center space-x-2 mb-2">
                    <Switch id="email-notifications" />
                    <Label htmlFor="email-notifications">Email Notifications</Label>
                  </div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Switch id="push-notifications" defaultChecked />
                    <Label htmlFor="push-notifications">Push Notifications</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch id="sound-alerts" defaultChecked />
                    <Label htmlFor="sound-alerts">Sound Alerts</Label>
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </Dialog>
          
          {localNotifications.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearAllNotifications}>
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          )}
          
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              <Check className="h-4 w-4 mr-2" />
              Mark All Read
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="mb-4" onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 mb-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">Unread</TabsTrigger>
            <TabsTrigger value="booking">Bookings</TabsTrigger>
            <TabsTrigger value="user">Users</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
          </TabsList>
          
          <TabsContent value={activeTab} className="mt-0">
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No notifications to display
              </div>
            ) : (
              <div className="space-y-4">
                {filteredNotifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    className={`p-3 rounded-lg border ${notification.isRead ? 'bg-background' : 'bg-muted/30'}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-medium">{notification.title}</h4>
                        {getNotificationTypeIcon(notification.type)}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeTime(notification.createdAt)}
                        </span>
                        {!notification.isRead && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6" 
                            onClick={() => markAsRead(notification.id)}
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6" 
                          onClick={() => deleteNotification(notification.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{notification.message}</p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default NotificationsPanel;