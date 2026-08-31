import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from '../utils/axios';
import { toast } from 'react-hot-toast'; // Assuming react-hot-toast is used

interface User {
  id: number;
  username: string;
  email: string;
  name: string;
  userType?: string;
  companyName?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (userData: any) => Promise<{ error?: string; user?: User }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if user is authenticated on initial load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (token) {
          // Try both /api/me and /api/user endpoints for compatibility
          try {
            const { data } = await axios.get('/api/user');
            setUser(data);
          } catch (userErr) {
            // Fallback to /api/me endpoint
            const { data } = await axios.get('/api/me');
            setUser(data);
          }
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [token]);

  const signIn = async (email: string, password: string) => {
    try {
      // Try /api/login endpoint first (matches server routes)
      let data;
      try {
        const response = await axios.post('/api/login', { email, password });
        data = response.data;
      } catch (loginErr) {
        // Fallback to /api/signin endpoint
        const response = await axios.post('/api/signin', { email, password });
        data = response.data;
      }

      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user || data); // Handle both formats: {user, token} or just user object

      // Handle redirection based on user type
      if (data.user_type === 'vendor') {
        window.location.href = '/dashboard';
      } else if (data.user_type === 'admin') {
        window.location.href = '/admin/dashboard';
      } else {
        window.location.href = '/';
      }

      return { error: undefined };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Login failed';
      // Show toast for inactive account
      if (errorMessage.includes('inactive')) {
        toast({
          title: "Account Inactive",
          description: "Your account has been deactivated. Please contact the administrator.",
          variant: "destructive"
        });
      }
      // Extract the message from the error response
      const errorMessage = err.response?.data?.message || 'Login failed';
      
      // Show toast for inactive account with clearer message
      if (errorMessage.toLowerCase().includes('deactivated') || errorMessage.toLowerCase().includes('inactive')) {
        toast({
          title: "Account Deactivated",
          description: "Your account has been deactivated. Please contact the administrator for assistance.",
          variant: "destructive",
          duration: 5000
        });
      }
      
      return { error: errorMessage };
    }
  };

  const signUp = async (userData: any) => {
    try {
      const { data } = await axios.post('/api/register', userData);
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data);
      return { error: undefined, user: data };
    } catch (err: any) {
      return { error: err.response?.data?.message || 'Registration failed', user: undefined };
    }
  };

  const signOut = () => {
    axios.post('/api/logout').then(() => {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    }).catch(err => {
      console.error('Logout failed:', err);
    });
  };

  const value = {
    user,
    token,
    loading,
    error,
    signIn,
    signUp,
    signOut
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};