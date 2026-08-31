
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function DirectAdminAccess() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const queryClient = useQueryClient();
  const auth = useAuth();
  
  const grantAdminAccess = async () => {
    setLoading(true);
    
    try {
      // Create mock admin user
      const mockAdminUser = {
        id: 999,
        username: "temp_admin",
        email: "admin@example.com",
        name: "Temporary Admin",
        userType: "admin", // Changed to match auth context expectations
        user_type: "admin",
        is_approved: true,
        is_active: true,
        created_at: new Date().toISOString()
      };

      // Update auth context and query cache
      queryClient.setQueryData(['/api/user'], mockAdminUser);
      auth.loginMutation.reset();

      toast({
        title: "Admin Access Granted",
        description: "You now have temporary admin access",
      });

      setSuccess(true);
      
      // Redirect to admin dashboard using direct navigation
      setTimeout(() => {
        // Use direct window location instead of React router for more reliable navigation
        window.location.replace('/admin');
      }, 1000);
    } catch (error) {
      console.error("Error granting admin access:", error);
      toast({
        variant: 'destructive',
        title: "Failed to grant admin access",
        description: "An error occurred while setting up admin access",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-orange-500/10 flex items-center justify-center">
              <ShieldAlert className="h-8 w-8 text-orange-500" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-center">Emergency Admin Access</CardTitle>
          <CardDescription className="text-center">
            This is a temporary direct access method for administrators
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6 bg-amber-50 border-amber-200">
            <AlertTitle className="text-amber-800">Warning</AlertTitle>
            <AlertDescription className="text-amber-700">
              This grants temporary admin access without authentication. 
              Use this only for emergency access when the normal login is unavailable.
            </AlertDescription>
          </Alert>
          
          {success ? (
            <div className="flex flex-col items-center justify-center space-y-4 py-4">
              <div className="bg-green-100 text-green-800 p-3 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-center font-medium">Access granted! Redirecting to admin dashboard...</p>
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <Button 
              onClick={grantAdminAccess} 
              className="w-full bg-amber-600 hover:bg-amber-700" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Granting Access...
                </>
              ) : (
                "Grant Admin Access"
              )}
            </Button>
          )}
        </CardContent>
        <CardFooter className="flex flex-col">
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Please fix the normal admin login as soon as possible.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
