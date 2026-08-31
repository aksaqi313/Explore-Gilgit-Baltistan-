import React from "react";
import Navigation from "./Navigation";
import Footer from "./Footer";
import StaticPageTemplate from "@/components/StaticPageTemplate";
import {
  Globe,
  Award,
  Users,
  Heart,
  BookOpen,
  Code,
  Mountain,
  Star,
} from "lucide-react";

const AboutUsPage: React.FC = () => {
  return (
    <>
      <Navigation />

      <StaticPageTemplate title="About Us">
        <section className="mb-10">
          <div className="relative h-80 mb-8 rounded-xl overflow-hidden">
            <img
              src="https://thekarakoram.com.pk/wp-content/uploads/2023/04/IMG_5399-e1680776311328.jpeg"
              alt="Gilgit-Baltistan Mountains"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <h1 className="text-4xl font-bold text-white text-center">
                Discover Gilgit-Baltistan Tourism Portal
              </h1>
            </div>
          </div>

          <h2 className="text-2xl font-semibold mb-4">Our Project Vision</h2>
          <p className="mb-6 text-gray-700">
            Welcome to our Final Year Project - a comprehensive tourism portal
            for Gilgit-Baltistan. Our vision is to create a modern,
            user-friendly platform that promotes sustainable tourism in the
            region while preserving its natural beauty and cultural heritage.
            Through this portal, we aim to bridge the gap between tourists and
            local communities, making travel information more accessible and
            organized.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 my-10">
            <div className="text-center p-6 bg-white rounded-lg shadow-sm border">
              <BookOpen className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Information Hub</h3>
              <p className="text-gray-600">
                Comprehensive guide for tourists planning to visit
                Gilgit-Baltistan
              </p>
            </div>

            <div className="text-center p-6 bg-white rounded-lg shadow-sm border">
              <Code className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Modern Technology</h3>
              <p className="text-gray-600">
                Built with latest web technologies for optimal user experience
              </p>
            </div>

            <div className="text-center p-6 bg-white rounded-lg shadow-sm border">
              <Mountain className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Local Insights</h3>
              <p className="text-gray-600">
                Authentic information about destinations and experiences
              </p>
            </div>

            <div className="text-center p-6 bg-white rounded-lg shadow-sm border">
              <Star className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">User Experience</h3>
              <p className="text-gray-600">
                Intuitive design focused on visitor needs and accessibility
              </p>
            </div>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Project Overview</h2>
          <p className="mb-4 text-gray-700">
            This tourism portal is developed as a Final Year Project at our
            university, with the goal of creating a comprehensive digital
            platform for Gilgit-Baltistan tourism. Our team has worked to
            combine modern web technologies with user-centered design principles
            to create an informative and engaging experience.
          </p>
          <p className="mb-4 text-gray-700">
            The project focuses on providing accurate, up-to-date information
            about destinations, local culture, accommodation options, and travel
            tips. We've incorporated features that make it easier for tourists
            to plan their visits while ensuring that the information promotes
            responsible tourism practices.
          </p>
          <p className="text-gray-700">
            Through extensive research and development, we've created a platform
            that we believe will serve as a valuable resource for both tourists
            and the local tourism industry. Our work represents not just a
            technical achievement, but a contribution to promoting tourism in
            our beautiful region.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Project Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
              <div className="w-32 h-32 rounded-full overflow-hidden mx-auto mb-4 bg-emerald-100 flex items-center justify-center">
                <Users className="w-16 h-16 text-emerald-500" />
              </div>
              <h3 className="text-xl font-medium">Asif Iqbal</h3>
              <p className="text-emerald-600 mb-2">Team Lead & Developer</p>
              <p className="text-gray-600 text-sm">
                Frontend Development & Project Architecture
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
              <div className="w-32 h-32 rounded-full overflow-hidden mx-auto mb-4 bg-emerald-100 flex items-center justify-center">
                <Users className="w-16 h-16 text-emerald-500" />
              </div>
              <h3 className="text-xl font-medium">Asifa Khan</h3>
              <p className="text-emerald-600 mb-2">
                Developer & Content Manager
              </p>
              <p className="text-gray-600 text-sm">
                Backend Development & Content Strategy
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
              <div className="w-32 h-32 rounded-full overflow-hidden mx-auto mb-4 bg-emerald-100 flex items-center justify-center">
                <Users className="w-16 h-16 text-emerald-500" />
              </div>
              <h3 className="text-xl font-medium">Javeria</h3>
              <p className="text-emerald-600 mb-2">
                Developer & UI/UX Designer
              </p>
              <p className="text-gray-600 text-sm">
                User Interface Design & User Experience
              </p>
            </div>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Acknowledgments</h2>
          <p className="text-gray-700">
            We would like to express our gratitude to our project supervisor and
            the faculty members who have guided us throughout this project.
            Special thanks to the local tourism stakeholders who provided
            valuable insights and feedback during the development process.
          </p>
        </section>
      </StaticPageTemplate>
      <Footer />
    </>
  );
};

export default AboutUsPage;
