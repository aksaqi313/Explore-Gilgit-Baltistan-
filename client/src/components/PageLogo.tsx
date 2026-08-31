import { useEffect } from 'react';
import { useLocation } from 'wouter';

// Default favicon path 
const DEFAULT_FAVICON = '/favicon.ico';

// Map of routes to their specific favicons
// You can add more routes and their corresponding favicons here
const ROUTE_FAVICONS: Record<string, string> = {
  '/hotels': '/icons/hotel-icon.png',
  '/restaurants': '/icons/restaurant-icon.png',
  '/cars': '/icons/car-icon.png',
  '/guides': '/icons/guide-icon.png',
  '/travel-packages': '/icons/package-icon.png',
  '/blog': '/icons/blog-icon.png',
  '/dashboard': '/icons/dashboard-icon.png',
  '/admin': '/icons/admin-icon.png',
};

// Function to get favicon based on the current path
const getFaviconForPath = (path: string): string => {
  // Check for exact matches first
  if (ROUTE_FAVICONS[path]) {
    return ROUTE_FAVICONS[path];
  }
  
  // Check for partial matches (for paths like /hotels/123)
  for (const route in ROUTE_FAVICONS) {
    if (path.startsWith(route)) {
      return ROUTE_FAVICONS[route];
    }
  }
  
  // Return default favicon if no match found
  return DEFAULT_FAVICON;
};

export function PageLogo() {
  const [location] = useLocation();

  useEffect(() => {
    // Get the favicon link element
    let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    
    // If it doesn't exist, create it
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    
    // Set the href to the favicon for the current path
    link.href = getFaviconForPath(location);
    
    // Update the page title as well if needed
    const pageName = location.split('/').pop() || 'Home';
    document.title = `Smart Tour Guide | ${pageName.charAt(0).toUpperCase() + pageName.slice(1)}`;
  }, [location]);

  // This component doesn't render anything visible
  return null;
}

export default PageLogo; 