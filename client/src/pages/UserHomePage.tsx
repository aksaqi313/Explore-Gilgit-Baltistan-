import React, { useEffect, useState } from "react";

import Footer from "./user/Footer";
import TopHeader from "./user/TopHeader.tsx";
import Navigation from "./user/Navigation";
import ExploreGilgitBaltistan from "./user/ExploreGilgitBaltistan";

const UserHomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <ExploreGilgitBaltistan />
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default UserHomePage;
