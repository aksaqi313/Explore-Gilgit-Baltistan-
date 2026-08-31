import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import SettingsPanel from '@/components/admin/SettingsPanel';

const SettingsPage: React.FC = () => {
  console.log('Rendering settings page');
  
  return (
    <AdminLayout title="Settings">
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          <SettingsPanel />
        </div>
      </div>
    </AdminLayout>
  );
};

export default SettingsPage;