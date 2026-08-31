import React from "react";
import {
  Scroll,
  Shield,
  UserCheck,
  FileCheck,
  HeartHandshake,
} from "lucide-react";
import Navigation from "./Navigation";
import Footer from "./Footer";
const TermsServicePage = () => {
  const sections = [
    {
      id: "acceptance",
      title: "Acceptance of Terms",
      icon: <UserCheck className="w-8 h-8" />,
      content: `By accessing and using the Gilgit Tourism website and services, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service. These terms apply to all visitors, users, and others who access or use our service.`,
    },
    {
      id: "services",
      title: "Services Description",
      icon: <HeartHandshake className="w-8 h-8" />,
      content: `Our platform provides information and booking services for tourism activities in Gilgit-Baltistan, including but not limited to: accommodation bookings, tour packages, travel guides, and local experiences. We strive to maintain accurate and up-to-date information about tourism services in the region.`,
    },
    {
      id: "privacy",
      title: "Privacy Policy",
      icon: <Shield className="w-8 h-8" />,
      content: `We are committed to protecting your privacy. Any personal information collected through our platform is handled in accordance with our Privacy Policy. This includes how we collect, use, and protect your data when you use our services.`,
    },
    {
      id: "rules",
      title: "User Guidelines",
      icon: <FileCheck className="w-8 h-8" />,
      content: `Users must follow our community guidelines when using the platform. This includes respecting local customs and traditions, providing accurate information in bookings, and maintaining respectful communication with service providers and other users.`,
    },
  ];

  return (
    <>
      <Navigation />

      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        {/* Content Section */}
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="bg-white rounded-xl shadow-xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-8">
              <Scroll className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-semibold">
                Please read these terms carefully
              </h2>
            </div>

            <div className="space-y-12">
              {sections.map((section) => (
                <div
                  key={section.id}
                  className="border-b border-gray-200 pb-8 last:border-b-0"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                      {section.icon}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-4">
                        {section.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">
                        {section.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 p-6 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">
                Additional Information
              </h3>
              <p className="text-gray-600 mb-4">
                These terms of service were last updated on March 15, 2024. We
                reserve the right to update these terms at any time. Users will
                be notified of any significant changes to these terms.
              </p>
              <p className="text-gray-600">
                For any questions or concerns regarding these terms, please
                contact our support team at support@gilgittourism.com
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default TermsServicePage;
