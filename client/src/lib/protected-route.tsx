import { useAuth } from '../hooks/use-auth';
import { Loader2 } from 'lucide-react';
import { Route, useLocation } from 'wouter';
import { useEffect } from 'react';

// A component that performs the redirect
function RedirectToAuth() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    // Redirect to auth page and avoid 404 after logout
    // Use the auth redirect which will handle displaying the appropriate login page
    setLocation('/traveler-auth');
  }, [setLocation]);
  
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-border" />
    </div>
  );
}

export function ProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: React.FC<any> | (() => React.JSX.Element);
}) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  if (!user) {
    return (
      <Route path={path}>
        <RedirectToAuth />
      </Route>
    );
  }

  // If this is a dashboard route, check if user is a vendor
  if (path.startsWith('/dashboard') && user.user_type !== 'vendor') {
    return (
      <Route path={path}>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="mb-4">You need a vendor account to access the dashboard.</p>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            onClick={() => setLocation('/')}
          >
            Go to Home
          </button>
        </div>
      </Route>
    );
  }
  
  // If this is an admin route, check if user is an admin
  if (path.startsWith('/admin')) {
    console.log(`Checking admin access for ${path}, user type: ${user.user_type}`);
    
    if (user.user_type !== 'admin') {
      console.log('Admin access denied - redirecting to access denied page');
      
      // Use effect to perform navigation immediately and avoid race conditions
      useEffect(() => {
        console.log('Redirecting to admin access denied page');
        // Use window.location for more reliable navigation out of admin areas
        window.location.href = '/admin/login';
      }, []);
      
      return (
        <Route path={path}>
          <div className="flex flex-col items-center justify-center min-h-screen">
            <h1 className="text-2xl font-bold mb-4">Admin Access Denied</h1>
            <p className="mb-4">You need an admin account to access this area.</p>
            <div className="flex space-x-2 mt-2">
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                onClick={() => window.location.href = '/admin/login'}
              >
                Admin Login
              </button>
              <button
                className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700"
                onClick={() => window.location.href = '/admin/direct-access'}
              >
                Emergency Access
              </button>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              If you are unable to log in, use the emergency access option.
            </p>
          </div>
        </Route>
      );
    } else {
      console.log('Admin access granted for path:', path);
    }
  }

  return <Route path={path}><Component /></Route>;
}