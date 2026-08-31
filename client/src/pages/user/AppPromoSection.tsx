import React from "react";
import HotelCard from "./HotelCard";

const AppPromoSection: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center bg-gradient-to-br from-purple-600 via-blue-500 to-teal-400 p-4 md:p-8">
      <div className="container mx-auto flex flex-col md:flex-row items-center gap-8 md:gap-16">
        {/* App Interface Mockup */}
        <div className="relative w-full md:w-1/2 flex-shrink-0">
          <div className="relative z-10">
            <div className="bg-white rounded-2xl shadow-xl p-4 max-w-md mx-auto">
              {/* Navigation Tabs */}
              <div className="flex gap-4 mb-4">
                <button className="text-gray-600">SEARCH</button>
                <button className="text-cyan-500 font-medium">NEARBY</button>
                <button className="text-gray-600">FAVORITES</button>
              </div>

              <div className="text-sm text-gray-500 mb-4">
                30 HOTELS FOUND NEAR YOU
              </div>

              {/* Hotel Cards */}
              <div className="space-y-4">
                <HotelCard
                  name="Hotel Seagull Int."
                  location="Cox's Bazar"
                  price={34}
                  rating={4}
                  reviews={28}
                  image="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GB_Web-GFgSKq4lGDoZ0WGyO3ys5sPqsQUXGk.png"
                />
                <HotelCard
                  name="Ocean Paradise Hotel"
                  location="Cox's Bazar"
                  price={34}
                  rating={4}
                  reviews={28}
                  image="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GB_Web-GFgSKq4lGDoZ0WGyO3ys5sPqsQUXGk.png"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="text-white md:w-1/2">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Explore Gilgit Baltistan Tour Mobile App
          </h1>
          <div className="text-lg mb-2">Available on Android</div>
          <p className="text-gray-100 mb-8">
            Discover the ultimate travel companion with the Gilgit-Baltistan
            Tour App! Designed for adventurers and nature lovers, this app
            offers a seamless guide to the breathtaking beauty of Pakistan's
            northern region. Find top destinations, detailed maps, and cultural
            insights. Book accommodations, plan itineraries, and access weather
            updates—all in one place. Whether you're exploring majestic
            mountains, serene lakes, or historic landmarks, this app ensures a
            hassle-free experience. Start your journey today!
          </p>
          <button className="bg-yellow-400 hover:bg-yellow-500 transition-colors text-black font-semibold px-8 py-4 rounded-full text-lg">
            Download For Android
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppPromoSection;
