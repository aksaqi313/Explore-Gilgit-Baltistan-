import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard,
  Users,
  Building,
  FileText,
  CreditCard,
  BellRing,
  Settings,
  LogOut,
  Menu,
  X,
  BookOpen,
  Calendar,
  ActivitySquare
} from 'lucide-react';
import { 
  Sheet, 
  SheetContent, 
  SheetTrigger 
} from '@/components/ui/sheet';
import { useMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, title = 'Admin Panel' }) => {
  const [location] = useLocation();
  const isMobile = useMobile();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const navigationItems = [
    {
      title: 'Dashboard',
      href: '/admin',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      title: 'Users',
      href: '/admin/users',
      icon: <Users className="w-5 h-5" />,
    },
    {
      title: 'Bookings',
      href: '/admin/bookings',
      icon: <Calendar className="w-5 h-5" />,
    },
    {
      title: 'Blog',
      href: '/admin/blog',
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      title: 'Notifications',
      href: '/admin/notifications',
      icon: <BellRing className="w-5 h-5" />,
    },
    {
      title: 'Activity Logs',
      href: '/admin/activity-logs',
      icon: <ActivitySquare className="w-5 h-5" />,
    },
    {
      title: 'Settings',
      href: '/admin/settings',
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  const renderNavigation = () => (
    <div className="space-y-1">
      {navigationItems.map((item) => {
        const isActive = location === item.href;
        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant={isActive ? 'default' : 'ghost'}
              className={`w-full justify-start ${
                isActive ? 'bg-primary' : ''
              }`}
              onClick={() => setOpen(false)}
            >
              {item.icon}
              <span className="ml-2">{item.title}</span>
            </Button>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Sidebar for desktop */}
      {!isMobile && (
        <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-xl font-bold">Admin Panel</h1>
          </div>
          <div className="flex flex-col flex-1 overflow-y-auto">
            <nav className="flex-1 px-4 py-4 space-y-6">
              {renderNavigation()}
              <div className="pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900"
                  onClick={handleLogout}
                >
                  <LogOut className="w-5 h-5" />
                  <span className="ml-2">Logout</span>
                </Button>
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Mobile navigation */}
      {isMobile && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden absolute top-4 left-4 z-50">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
              <h1 className="text-xl font-bold">Admin Panel</h1>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>
            <div className="px-4 py-4">
              {renderNavigation()}
              <div className="pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900"
                  onClick={handleLogout}
                >
                  <LogOut className="w-5 h-5" />
                  <span className="ml-2">Logout</span>
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}

      {/* Main content */}
      <div className={`flex-1 ${!isMobile ? 'lg:ml-64' : ''}`}>
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <div className="flex items-center">
              {isMobile && (
                <h1 className="text-xl font-bold ml-10">Admin Panel</h1>
              )}
              <h2 className="text-lg font-semibold hidden lg:block">{title}</h2>
            </div>
            <div className="flex items-center gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-500">
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8">
          {isMobile && (
            <h2 className="text-2xl font-bold mb-6">{title}</h2>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;