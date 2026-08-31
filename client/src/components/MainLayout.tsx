import React from 'react';
import Navigation from '../pages/user/Navigation';
import ChatButton from './ChatButton';

export interface MainLayoutProps {
  children: React.ReactNode;
  title?: string;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children, title }) => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {title && <h1 className="text-2xl font-bold mb-6 text-gray-900">{title}</h1>}
        
        <main>
          {children}
        </main>
        
        <footer className="mt-12 pt-6 border-t border-gray-200 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} Smart Tour Guide. All rights reserved.
        </footer>
      </div>
      
      {/* AI Assistant Chat Button */}
      <ChatButton />
    </div>
  );
};

export default MainLayout; 