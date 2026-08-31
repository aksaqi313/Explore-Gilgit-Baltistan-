import React from "react";
import { useLocation } from "wouter";

interface FeatureItemProps {
  title: string;
  description: string;
}

const ExploreSection: React.FC = () => {
  const [_, setLocation] = useLocation();

  const handleExploreClick = () => {
    setLocation("/destinations");
  };

  return (
    <div className="mt-3.5 w-full max-w-[1085px] mx-auto">
      <div className="flex bg-stone-400 rounded-[37px] relative overflow-hidden">
        {/* Left side with image */}
        <div className="relative">
          <img
            loading="lazy"
            src="https://cdn.builder.io/api/v1/image/assets/TEMP/0034224c35d523fb5eeda0167b808cd899fbeb1d1b4b61279e12b450a16ed94a?apiKey=7dd503c033744195b6a0fb4d489c27c1&"
            className="object-contain w-[230px] h-[230px] rounded-full ml-10 my-10"
            alt="Passports for travel"
          />
        </div>
        
        {/* Right side with content */}
        <div className="flex flex-col flex-1 p-6">
          <h2 className="text-3xl font-bold text-center text-sky-950 mb-6">
            Explore Gilgit Baltistan – The Jewel of Pakistan <span role="img" aria-label="mountain">🏔️</span>
          </h2>
          
          <div className="flex gap-5 max-md:flex-col">
            <div className="flex flex-col w-1/2 max-md:w-full">
              <div className="text-sm text-black space-y-2">
                <p>
                  <span className="font-bold text-purple-700">✔️ Adventurous Escapes:</span> Trek through majestic 
                  mountains like Rakaposhi and Nanga Parbat.
                </p>
                <p>
                  <span className="font-bold text-purple-700">✔️ Cultural Wonders:</span> Explore the rich traditions of 
                  Hunza, Skardu, and beyond.
                </p>
                <p>
                  <span className="font-bold text-purple-700">✔️ Relaxation Guaranteed:</span> Stay in cozy 
                  accommodations amidst nature's tranquility.
                </p>
                <p>
                  <span className="font-bold text-purple-700">✔️ Family-Friendly Trips:</span> Safe and exciting itineraries 
                  for all ages.
                </p>
                <p>Unbeatable Prices: Exceptional value with customizable options.</p>
              </div>
            </div>
            
            <div className="flex flex-col w-1/2 max-md:w-full">
              <div className="text-sm text-black space-y-2">
                <p><span className="text-purple-700">✔️</span> Expert Local Guides</p>
                <p><span className="text-purple-700">✔️</span> Customized Affordable Packages</p>
                <p><span className="text-purple-700">✔️</span> Safe & Reliable Transport</p>
                <p><span className="text-purple-700">✔️</span> 24/7 Customer Support</p>
                <p><span className="text-purple-700">✔️</span> Eco-Friendly & Responsible Tourism</p>
              </div>
              
              <div className="flex justify-end mt-4">
                <button
                  className="px-5 py-3 text-xl font-bold text-white rounded-xl bg-sky-950"
                  aria-label="Explore more about Gilgit Baltistan"
                  onClick={handleExploreClick}
                >
                  Explore More
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExploreSection;
