import React from 'react';
import { useAuth } from '../hooks/use-auth';
import { Settings, Link as LinkIcon } from 'lucide-react';
import { Link } from 'wouter';
import NotificationsDropdown from './NotificationsDropdown';

interface HeaderProps {
  title: string;
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  const { user } = useAuth();
  
  return (
    <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
      <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
      
      <div className="flex items-center space-x-4">
        <NotificationsDropdown />
        
        <Link href="/dashboard/profile">
          <button className="p-2 rounded-full hover:bg-gray-100 transition duration-150">
            <Settings size={20} className="text-gray-600" />
          </button>
        </Link>
        
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-700">{user?.name || user?.username || 'Vendor'}</p>
            <p className="text-xs text-gray-500">{user?.userType === 'vendor' ? 'Service Provider' : 'Customer'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
