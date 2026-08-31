import { createContext, ReactNode, useContext } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { insertUserSchema, User as SelectUser, InsertUser } from "@shared/schema";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type AuthContextType = {
  user: SelectUser | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<SelectUser, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<SelectUser, Error, InsertUser>;
  logout: () => Promise<void>;
};

type LoginData = Pick<InsertUser, "username" | "password">;

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const {
    data: user,
    error,
    isLoading,
  } = useQuery<SelectUser | null, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      try {
        console.log("Login mutation started with:", credentials);
        const res = await apiRequest({
          method: "POST", 
          endpoint: "/api/signin", 
          data: credentials
        });
        const userData = await res.json();
        console.log("Login API response data:", userData);
        return userData;
      } catch (error) {
        console.error("Login mutation error:", error);
        throw error;
      }
    },
    onSuccess: (user: SelectUser) => {
      console.log("Login successful:", user);
      
      // For admin users, set the user data and redirect immediately
      if (user.user_type === 'admin') {
        console.log('Admin login detected, immediately redirecting to admin dashboard');
        queryClient.setQueryData(["/api/user"], user);
        
        // Force a refresh of admin-specific data
        queryClient.invalidateQueries({ queryKey: ["/api/admin/blog"] });
        
        // Use direct navigation for admin users
        window.location.href = '/admin';
        return; // Stop execution here to prevent any further processing
      }
      
      // For other user types, continue with normal flow
      queryClient.setQueryData(["/api/user"], user);
      
      // Clear all cache entries and force a refetch of all data on login to ensure fresh data
      queryClient.removeQueries({ queryKey: ["/api/hotels"] }); 
      queryClient.removeQueries({ queryKey: ["/api/restaurants"] });
      queryClient.removeQueries({ queryKey: ["/api/cars"] });
      queryClient.removeQueries({ queryKey: ["/api/guides"] });
      
      // Then invalidate them to trigger a refetch
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/hotels"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/guides"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      
      console.log("Login cache cleared and invalidated to force fresh data fetch");
      
      // Handle redirection based on user type
      if (user.user_type === 'vendor') {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/';
      }
    },
    onError: (error: Error) => {
      console.error("Login error handler:", error);
      
      // Show appropriate error message to user
      toast({
        title: "Login failed",
        description: error.message || "Please check your credentials and try again",
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: InsertUser) => {
      try {
        console.log("Register mutation started with:", credentials);
        const res = await apiRequest({
          method: "POST", 
          endpoint: "/api/register", 
          data: credentials
        });
        const userData = await res.json();
        console.log("Register API response data:", userData);
        return userData;
      } catch (error) {
        console.error("Register mutation error:", error);
        throw error;
      }
    },
    onSuccess: (user: SelectUser) => {
      console.log("Registration successful:", user);
      queryClient.setQueryData(["/api/user"], user);
      // Force a refetch of the user data to ensure we have the latest
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    },
    onError: (error: Error) => {
      console.error("Registration error handler:", error);
      toast({
        title: "Registration failed",
        description: error.message || "Please check your information and try again",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      try {
        console.log("Logout mutation started");
        await apiRequest({
          method: "POST",
          endpoint: "/api/logout"
        });
        console.log("Logout API request completed");
      } catch (error) {
        console.error("Logout mutation error:", error);
        // We'll consider logout successful even if there's an error
        // This ensures users can always exit the application
      }
      
      // Always clear client-side data regardless of server response
      queryClient.setQueryData(["/api/user"], null);
      queryClient.resetQueries();
    },
    onSuccess: () => {
      console.log("Logout successful, clearing user data");
      
      // For additional safety, explicitly invalidate all known query keys
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/hotels"] });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/guides"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      
      // Redirect to the traveler-auth page instead of auth
      window.location.href = "/traveler-auth";
    },
    onError: (error: Error) => {
      console.error("Logout error handler:", error);
      
      // Even if we get an error, we should still redirect the user
      // and clear their session on the client side
      queryClient.setQueryData(["/api/user"], null);
      queryClient.resetQueries();
      
      // Redirect to the traveler-auth page
      window.location.href = "/traveler-auth";
    },
  });
  
  // Helper function to handle logout
  const logout = async (): Promise<void> => {
    return logoutMutation.mutateAsync();
  };

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
        registerMutation,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}