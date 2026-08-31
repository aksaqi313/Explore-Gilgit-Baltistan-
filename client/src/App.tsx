import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "./hooks/use-auth";
import ChatButton from "@/components/ChatButton";
import PageLogo from "@/components/PageLogo";

// Main pages
import UserHomePage from "@/pages/UserHomePage";
import AuthRedirectPage from "@/pages/auth-redirect";
import VendorAuthPage from "@/pages/vendor-auth-page";
import TravelerAuthPage from "@/pages/traveler-auth-page";
import DashboardPage from "@/pages/DashboardPage";
import ProfilePage from "@/pages/ProfilePage";
import NotFound from "@/pages/not-found";

// Vendor management pages
import HotelsPage from "@/pages/HotelsPage";
import RestaurantsPage from "@/pages/RestaurantsPage";
import CarsPage from "@/pages/CarsPage";
import GuidesPage from "@/pages/GuidesPage";
import TravelPackagesPage from "@/pages/TravelPackagesPage";
import TravelPackageFormPage from "@/pages/TravelPackageFormPage";
import TravelPackageDetailsPage from "@/pages/TravelPackageDetailsPage";
import VendorBookingsPage from "@/pages/VendorBookingsPage";
import VendorReviewsPage from "@/pages/VendorReviewsPage";

// Public listing pages
import PublicHotelsPage from "@/pages/PublicHotelsPage";
import PublicRestaurantsPage from "@/pages/PublicRestaurantsPage";
import PublicCarsPage from "@/pages/PublicCarsPage";
import PublicGuidesPage from "@/pages/PublicGuidesPage";
import TravelPackagesListPage from "@/pages/TravelPackagesListPage";

// Detail pages
import HotelDetailPage from "@/pages/HotelDetailPage";
import RestaurantDetailPage from "@/pages/RestaurantDetailPage";
import CarDetailPage from "@/pages/CarDetailPage";
import GuideDetailPage from "@/pages/GuideDetailPage";

// Payment pages
import CheckoutPage from "@/pages/CheckoutPage";
import PaymentSuccessPage from "@/pages/PaymentSuccessPage";

// Admin pages
import AdminDashboardPage from "@/pages/admin/AdminDashboardPage";
import UserManagementPage from "@/pages/admin/UserManagementPage";
import AdminLoginPage from "@/pages/admin/AdminLoginPage";
import DirectAdminAccess from "@/pages/admin/DirectAdminAccess";
import BookingsManagementPage from "@/pages/admin/BookingsManagementPage";
import NotificationsPage from "@/pages/admin/NotificationsPage";
import SettingsPage from "@/pages/admin/SettingsPage";
import ActivityLogsPage from "@/pages/admin/ActivityLogsPage";

// Blog pages
import BlogPage from "@/pages/BlogPage";
import AdminBlogPage from "@/pages/AdminBlogPage";

// User pages
import TravelPage from "./pages/user/TravelPage";
import HelpCenterPage from "./pages/user/HelpCenterPage";
import SafetyInformationPage from "./pages/user/SafetyInformationPage";
import AboutUsPage from "./pages/user/AboutUsPage";
import PrivacyPolicyPage from "./pages/user/PrivacyPolicyPage";
import TermsServicePage from "./pages/user/TermsServicePage";
import AssistantPage from "@/pages/AssistantPage";
import SmsWeather from "./pages/user/SmsWeather";

// Destination pages
import Destinations from "./pages/user/Destinations";
import DistrictDetail from "./pages/user/DistrictDetail";
import DestinationDetail from "./pages/user/DestinationDetail";

// Component to render different home pages based on user type
const HomePageSelector = () => {
  const { user } = useAuth();

  if (!user) {
    return <UserHomePage />;
  }

  switch (user.user_type) {
    case "vendor":
      return <DashboardPage />;
    case "admin":
      return <AdminDashboardPage />;
    case "traveler":
    default:
      return <UserHomePage />;
  }
};

// Enhanced ProtectedRoute component
const ProtectedRoute = ({ component: Component, path, ...rest }: any) => {
  const { user } = useAuth();
  
  const isAuthenticated = !!user;

  // Handle unauthenticated users
  if (!isAuthenticated) {
    if (path.startsWith("/admin") && 
        path !== "/admin/login" && 
        path !== "/admin/direct-access") {
      return <Route path={path} component={AdminLoginPage} />;
    }
    // Redirect to vendor-auth instead of auth-redirect
    return <Route path={path} component={VendorAuthPage} />;
  }
  
  // Admin route protection
  if (path.startsWith("/admin") && 
      path !== "/admin/login" && 
      path !== "/admin/direct-access") {
    if (user?.user_type === "admin") {
      return <Route path={path} component={Component} />;
    }
    return <Route path={path} component={AdminLoginPage} />;
  }

  // Vendor dashboard protection
  if (path.startsWith("/dashboard") && user?.user_type !== "vendor") {
    return <Route path={path} component={UserHomePage} />;
  }
  
  return <Route path={path} component={Component} />;
};

function Router() {
  return (
    <Switch>
      {/* Landing page - accessible to all */}
      <Route path="/" component={HomePageSelector} />
      
      {/* Vendor routes */}
      <ProtectedRoute path="/dashboard" component={DashboardPage} />
      <ProtectedRoute path="/dashboard/hotels" component={HotelsPage} />
      <ProtectedRoute path="/dashboard/restaurants" component={RestaurantsPage} />
      <ProtectedRoute path="/dashboard/cars" component={CarsPage} />
      <ProtectedRoute path="/dashboard/guides" component={GuidesPage} />
      <ProtectedRoute path="/dashboard/travel-packages" component={TravelPackagesPage} />
      <ProtectedRoute path="/dashboard/travel-packages/create" component={TravelPackageFormPage} />
      <ProtectedRoute path="/dashboard/travel-packages/:id/edit" component={TravelPackageFormPage} />
      <ProtectedRoute path="/dashboard/travel-packages/:id" component={TravelPackageDetailsPage} />
      <ProtectedRoute path="/dashboard/bookings" component={VendorBookingsPage} />
      <ProtectedRoute path="/dashboard/reviews" component={VendorReviewsPage} />
      <ProtectedRoute path="/profile" component={ProfilePage} />
      <ProtectedRoute path="/dashboard/profile" component={ProfilePage} />

      {/* Admin routes */}
      <ProtectedRoute path="/admin" component={AdminDashboardPage} />
      <ProtectedRoute path="/admin/dashboard" component={AdminDashboardPage} />
      <ProtectedRoute path="/admin/users" component={UserManagementPage} />
      <ProtectedRoute path="/admin/services" component={NotFound} />
      <ProtectedRoute path="/admin/advisories" component={NotFound} />
      <ProtectedRoute path="/admin/bookings" component={BookingsManagementPage} />
      <ProtectedRoute path="/admin/notifications" component={NotificationsPage} />
      <ProtectedRoute path="/admin/settings" component={SettingsPage} />
      <ProtectedRoute path="/admin/blog" component={AdminBlogPage} />
      <ProtectedRoute path="/admin/activity-logs" component={ActivityLogsPage} />

      {/* Public routes */}
      <Route path="/hotels" component={PublicHotelsPage} />
      <Route path="/hotels/:id" component={HotelDetailPage} />
      <Route path="/restaurants" component={PublicRestaurantsPage} />
      <Route path="/restaurants/:id" component={RestaurantDetailPage} />
      <Route path="/cars" component={PublicCarsPage} />
      <Route path="/cars/:id" component={CarDetailPage} />
      <Route path="/guides" component={PublicGuidesPage} />
      <Route path="/guides/:id" component={GuideDetailPage} />
      <Route path="/travel-packages" component={TravelPackagesListPage} />
      <Route path="/travel-packages/:id" component={TravelPackageDetailsPage} />
      <Route path="/travel-package/:id" component={TravelPackageDetailsPage} />
      
      {/* Destination routes */}
      <Route path="/destinations" component={Destinations} />
      <Route path="/destination/:districtId" component={DistrictDetail} />
      <Route path="/destination/:districtId/:destinationId" component={DestinationDetail} />
      
      <Route path="/blog" component={BlogPage} />
      <Route path="/blog/:slug" component={BlogPage} />
      <Route path="/blog/category/:category" component={BlogPage} />
      <Route path="/travel" component={TravelPage} />
      
      {/* Payment routes */}
      <ProtectedRoute path="/checkout/:bookingId" component={CheckoutPage} />
      <ProtectedRoute path="/checkout" component={CheckoutPage} />
      <ProtectedRoute path="/payment-success" component={PaymentSuccessPage} />

      {/* User routes */}
      <Route path="/help-center" component={HelpCenterPage} />
      <Route path="/safety-information" component={SafetyInformationPage} />
      <Route path="/about-us" component={AboutUsPage} />
      <Route path="/privacy-policy" component={PrivacyPolicyPage} />
      <Route path="/terms-service" component={TermsServicePage} />
      <Route path="/sms-weather" component={SmsWeather} />
      <Route path="/assistant" component={AssistantPage} />

      {/* Auth routes */}
      <Route path="/auth" component={AuthRedirectPage} />
      <Route path="/vendor-auth" component={VendorAuthPage} />
      <Route path="/traveler-auth" component={TravelerAuthPage} />

      {/* Admin auth routes */}
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin/direct-access" component={DirectAdminAccess} />

      {/* 404 route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <AuthProvider>
      <PageLogo />
      <Router />
      <Toaster />
      <ChatButton />
    </AuthProvider>
  );
}

export default App;