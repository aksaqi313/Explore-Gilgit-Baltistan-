import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, title }) => {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      
      <div className="flex-1 flex flex-col ml-0 md:ml-64 transition-all duration-300">
        <Header title={title} />
        
        <main className="flex-1 p-6">
          {children}
        </main>
        
        <footer className="bg-white p-4 text-center text-gray-500 text-sm border-t">
          &copy; {new Date().getFullYear()} Smart Tour Guide. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default DashboardLayout;
