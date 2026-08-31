import React, { useState } from 'react';
import { User } from '@shared/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, UserCheck, Pencil, UserX } from 'lucide-react';

interface UserProfileModalProps {
  user: User | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const UserProfileModal: React.FC<UserProfileModalProps> = ({ user, isOpen, onOpenChange }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState<Partial<User>>({});
  const [isEditing, setIsEditing] = useState(false);
  
  const queryClient = useQueryClient();

  const updateUserMutation = useMutation<void, Error, Partial<User>>({
    mutationFn: async (userData) => {
      if (!user) return;
      
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update user');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setIsEditing(false);
      toast({
        title: 'User updated',
        description: 'User profile has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const approveUserMutation = useMutation<void, Error, { userId: number }>({
    mutationFn: async ({ userId }) => {
      const response = await fetch(`/api/admin/users/${userId}/approve`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error('Failed to approve user');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: 'User approved',
        description: 'The vendor account has been approved.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const rejectUserMutation = useMutation<void, Error, { userId: number }>({
    mutationFn: async ({ userId }) => {
      const response = await fetch(`/api/admin/users/${userId}/reject`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error('Failed to reject user');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: 'User rejected',
        description: 'The vendor account has been rejected.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const toggleUserStatusMutation = useMutation<
    void,
    Error,
    { userId: number; activate: boolean }
  >({
    mutationFn: async ({ userId, activate }) => {
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ activate }),
      });
      if (!response.ok) {
        throw new Error(`Failed to ${activate ? 'activate' : 'deactivate'} user`);
      }
    },
    onSuccess: (_, { activate }) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: activate ? 'User activated' : 'User deactivated',
        description: `The user account has been ${activate ? 'activated' : 'deactivated'}.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const handleSelectChange = (id: string, value: string) => {
    setFormData({ ...formData, [id]: value });
  };

  const handleSave = () => {
    if (!user) return;
    updateUserMutation.mutate(formData);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setFormData({});
    } else {
      setFormData({
        name: user?.name,
        email: user?.email,
        phone: user?.phone,
        address: user?.address,
        bio: user?.bio,
        company_name: user?.company_name,
      });
    }
    setIsEditing(!isEditing);
  };

  // Format date
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderUserStatusBadge = (user: User | null) => {
    if (!user) return null;
    
    if (user.userType === 'vendor' && user.is_approved !== null) {
      if (user.is_approved) {
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      } else {
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      }
    } else if (user.userType === 'vendor') {
      return (
        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
          <UserCheck className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
    }

    if (user.is_active) {
      return (
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Active
        </Badge>
      );
    } else {
      return (
        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
          <XCircle className="h-3 w-3 mr-1" />
          Inactive
        </Badge>
      );
    }
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback>
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </AvatarFallback>
            </Avatar>
            {user.name}
          </DialogTitle>
          <DialogDescription>
            {user.email} • {user.username} • {renderUserStatusBadge(user)}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="profile" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="management">Management</TabsTrigger>
          </TabsList>
          
          <TabsContent value="profile" className="space-y-4 py-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">User Information</h3>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleEditToggle}
                className={isEditing ? "bg-blue-50" : ""}
              >
                {isEditing ? 'Cancel' : 'Edit'} <Pencil className="ml-2 h-4 w-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                {isEditing ? (
                  <Input 
                    id="name" 
                    value={formData.name || user.name} 
                    onChange={handleInputChange} 
                  />
                ) : (
                  <div className="p-2 border rounded-md bg-gray-50">{user.name}</div>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                {isEditing ? (
                  <Input 
                    id="email" 
                    value={formData.email || user.email} 
                    onChange={handleInputChange} 
                  />
                ) : (
                  <div className="p-2 border rounded-md bg-gray-50">{user.email}</div>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="userType">User Type</Label>
                {isEditing ? (
                  <Select 
                    value={formData.user_type || user.user_type} 
                    onValueChange={(value) => handleSelectChange('user_type', value)}
                  >
                    <SelectTrigger id="userType">
                      <SelectValue placeholder="Select user type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vendor">Vendor</SelectItem>
                      <SelectItem value="traveler">Traveler</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="p-2 border rounded-md bg-gray-50 capitalize">{user.user_type}</div>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                {isEditing ? (
                  <Input 
                    id="phone" 
                    value={formData.phone || user.phone || ''} 
                    onChange={handleInputChange} 
                  />
                ) : (
                  <div className="p-2 border rounded-md bg-gray-50">{user.phone || 'Not provided'}</div>
                )}
              </div>

              {user.user_type === 'vendor' && (
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="company_name">Company Name</Label>
                  {isEditing ? (
                    <Input 
                      id="company_name" 
                      value={formData.company_name || user.company_name || ''} 
                      onChange={handleInputChange} 
                    />
                  ) : (
                    <div className="p-2 border rounded-md bg-gray-50">{user.company_name || 'Not provided'}</div>
                  )}
                </div>
              )}
              
              <div className="space-y-2 col-span-2">
                <Label htmlFor="address">Address</Label>
                {isEditing ? (
                  <Input 
                    id="address" 
                    value={formData.address || user.address || ''} 
                    onChange={handleInputChange} 
                  />
                ) : (
                  <div className="p-2 border rounded-md bg-gray-50">{user.address || 'Not provided'}</div>
                )}
              </div>
              
              <div className="space-y-2 col-span-2">
                <Label htmlFor="bio">Bio/Description</Label>
                {isEditing ? (
                  <Textarea 
                    id="bio" 
                    value={formData.bio || user.bio || ''} 
                    onChange={handleInputChange} 
                    rows={3}
                  />
                ) : (
                  <div className="p-2 border rounded-md bg-gray-50 min-h-[80px]">{user.bio || 'No bio provided'}</div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Registration Date</Label>
                <div className="p-2 border rounded-md bg-gray-50">{formatDate(user.created_at)}</div>
              </div>
              
              <div className="space-y-2">
                <Label>Account Status</Label>
                <div className="p-2 border rounded-md bg-gray-50 flex items-center">
                  {renderUserStatusBadge(user)}
                </div>
              </div>
            </div>
            
            {isEditing && (
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={handleEditToggle}>Cancel</Button>
                <Button onClick={handleSave}>Save Changes</Button>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="activity" className="space-y-4 py-4">
            <h3 className="text-lg font-medium">Activity & History</h3>
            <div className="p-4 border rounded-md bg-gray-50 text-center">
              Activity history will be shown here.
              <br />
              <span className="text-sm text-muted-foreground">Coming soon</span>
            </div>
          </TabsContent>
          
          <TabsContent value="management" className="space-y-4 py-4">
            <h3 className="text-lg font-medium">Account Management</h3>
            
            <div className="space-y-4">
              <div className="p-4 border rounded-md">
                <h4 className="font-medium mb-2">Account Status</h4>
                <div className="flex gap-2">
                  {user.is_active ? (
                    <Button 
                      variant="destructive" 
                      onClick={() => toggleUserStatusMutation.mutate({ userId: user.id, activate: false })}
                    >
                      <UserX className="mr-2 h-4 w-4" /> Deactivate Account
                    </Button>
                  ) : (
                    <Button 
                      variant="default" 
                      onClick={() => toggleUserStatusMutation.mutate({ userId: user.id, activate: true })}
                    >
                      <UserCheck className="mr-2 h-4 w-4" /> Activate Account
                    </Button>
                  )}
                </div>
              </div>
              
              {user.user_type === 'vendor' && (
                <div className="p-4 border rounded-md">
                  <h4 className="font-medium mb-2">Vendor Approval</h4>
                  <div className="flex gap-2">
                    {user.is_approved === null && (
                      <>
                        <Button 
                          variant="default" 
                          className="bg-green-600 hover:bg-green-700" 
                          onClick={() => approveUserMutation.mutate({ userId: user.id })}
                        >
                          <CheckCircle2 className="mr-2 h-4 w-4" /> Approve Vendor
                        </Button>
                        <Button 
                          variant="destructive" 
                          onClick={() => rejectUserMutation.mutate({ userId: user.id })}
                        >
                          <XCircle className="mr-2 h-4 w-4" /> Reject Vendor
                        </Button>
                      </>
                    )}
                    {user.is_approved === true && (
                      <div className="flex items-center text-green-600">
                        <CheckCircle2 className="mr-2 h-5 w-5" /> 
                        This vendor has been approved
                      </div>
                    )}
                    {user.is_approved === false && (
                      <div className="flex items-center text-red-600">
                        <XCircle className="mr-2 h-5 w-5" /> 
                        This vendor has been rejected
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              <div className="p-4 border rounded-md">
                <h4 className="font-medium mb-2">Security Management</h4>
                <Button variant="outline">Reset Password</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UserProfileModal; 