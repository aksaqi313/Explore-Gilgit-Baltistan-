import { useCallback } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from './use-auth';
import { useToast } from '@/hooks/use-toast';

/**
 * A hook that handles protected actions requiring authentication
 * Redirects to vendor-auth page if user is not authenticated when trying to perform an action
 */
export function useProtectedAction() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const protectedAction = useCallback(
    <T extends any[]>(callback: (...args: T) => void, actionName = 'action') => {
      return (...args: T) => {
        if (!user) {
          toast({
            title: 'Authentication required',
            description: `Please sign in to ${actionName}`,
            variant: 'destructive',
          });
          setLocation('/vendor-auth');
          return;
        }
        
        // User is authenticated, proceed with the action
        callback(...args);
      };
    },
    [user, setLocation, toast]
  );

  return { protectedAction, isAuthenticated: !!user };
} 