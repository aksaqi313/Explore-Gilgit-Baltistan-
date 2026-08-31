import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import NotificationsPanel from '@/components/admin/NotificationsPanel';

const NotificationsPage: React.FC = () => {
  console.log('Rendering notifications page');
  
  return (
    <AdminLayout title="Notifications">
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          <NotificationsPanel />
        </div>
      </div>
    </AdminLayout>
  );
};

export default NotificationsPage;