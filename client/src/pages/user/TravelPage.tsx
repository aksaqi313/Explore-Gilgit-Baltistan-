import React from "react";
import SubscriptionForm from "./SubscriptionForm";
import OfferCard from "./OfferCard";
import BlogPost from "./BlogPost";
import RecommendedTours from "./RecommendedTours";
import { useProtectedAction } from "../../hooks/use-protected-action";

const TravelPage: React.FC = () => {
  const { protectedAction } = useProtectedAction();

  // Protected action for subscribing
  const handleSubscribe = protectedAction((email: string) => {
    // Actual subscription logic would go here
    console.log('Subscribing with email:', email);
  }, 'subscribe to our newsletter');

  // Protected action for viewing all offers
  const handleViewAllOffers = protectedAction(() => {
    // Navigation to offers page or showing more offers would go here
    console.log('Viewing all offers');
  }, 'view all offers');

  // Protected action for viewing all blog posts
  const handleViewAllPosts = protectedAction(() => {
    // Navigation to blog page would go here
    console.log('Viewing all blog posts');
  }, 'view all blog posts');

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Hero Section with Subscription */}
      <section className="relative w-full max-w-7xl mx-auto px-4 py-16">
        <div className="flex flex-col lg:flex-row items-center gap-8 bg-white rounded-3xl shadow-lg overflow-hidden">
          <div className="lg:w-1/2 p-8 lg:p-16">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-6">
              Get special offers and more from Travel NorthArea of Pakistan
            </h1>
            <SubscriptionForm onSubscribe={handleSubscribe} />
          </div>
          <div className="lg:w-1/2">
            <img
              src="https://images.unsplash.com/photo-1586500036706-41963de24d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80"
              alt="Northern Pakistan landscape"
              className="w-full h-[400px] object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder-travel.jpg";
              }}
            />
          </div>
        </div>
      </section>

      <div className="w-full max-w-7xl mx-auto px-4">
        <RecommendedTours />
      </div>

      
      {/* Blog Section */}
      <section className="w-full max-w-7xl mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div className="mb-4 md:mb-0">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Latest Updates
            </h2>
            <p className="text-gray-600 max-w-3xl">
              Stay updated with the latest news and developments from Smart Tour
              Guide! Explore new features, travel tips, and updates on road
              conditions, hotel availability, and exclusive offers.
            </p>
          </div>
          <button
            onClick={handleViewAllPosts}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors self-start md:self-center"
            aria-label="View all blog posts"
          >
            View All Posts
          </button>
        </div>
        
        {/* Use the BlogPost component directly without extra container */}
        <BlogPost />
      </section>
    </div>
  );
};

export default TravelPage;
