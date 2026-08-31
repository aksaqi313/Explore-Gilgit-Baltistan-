import React from "react";
import Header from "./TopHeader";
import Navigation from "./Navigation";
import Hero from "./Hero";
import BookNow from "./BookNow";
import ExploreSection from "./ExploreSection";
import PopularDestinations from "./PopularDestinations";
import TravelPage from "./TravelPage";
import AppPromoSection from "./AppPromoSection";
import TouristReview from "./TouristReview";
import FAQ from "./FAQ";
//import Footer from "./Footer";

const ExploreGilgitBaltistan: React.FC = () => {
  return (
    <div className="flex overflow-hidden flex-col items-center bg-white mt-auto">
      <Header />
      <Navigation />
      <Hero />
      <BookNow />
      <ExploreSection />
      <PopularDestinations />
      <TravelPage />
      <AppPromoSection />
      {<TouristReview />}
      <FAQ />

      {/* <Footer />*/}
    </div>
  );
};

export default ExploreGilgitBaltistan;
