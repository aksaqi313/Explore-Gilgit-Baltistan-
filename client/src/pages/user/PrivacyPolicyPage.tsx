import {
  Shield,
  Eye,
  Database,
  Share2,
  Settings,
  Mail,
  ChevronRight,
} from "lucide-react";
import StaticPageTemplate from "@/components/StaticPageTemplate";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "./Navigation";
import Footer from "./Footer";
const PrivacyPolicyPage = () => {
  return (
    <>
      <Navigation />
      <StaticPageTemplate title="Privacy Policy">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="mb-10 text-center">
            <div className="inline-flex items-center justify-center p-3 bg-emerald-100 rounded-full mb-4">
              <Shield className="h-8 w-8 text-emerald-600" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Privacy Policy
            </h1>
            <p className="text-gray-500">Last Updated: April 15, 2025</p>
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-amber-800">
                This Privacy Policy describes how Visit Gilgit-Baltistan ("we,"
                "us," or "our") collects, uses, and shares your personal
                information when you use our website, mobile applications, and
                services.
              </p>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-12">
            <section id="information" className="scroll-mt-20">
              <div className="flex items-center mb-4">
                <Database className="h-6 w-6 text-emerald-600 mr-3" />
                <h2 className="text-2xl font-semibold">
                  Information We Collect
                </h2>
              </div>

              <Card className="mb-6">
                <CardContent className="p-6">
                  <h3 className="text-xl font-medium mb-3 text-emerald-700">
                    Information You Provide to Us
                  </h3>
                  <p className="mb-4 text-gray-700">
                    We collect information you provide directly to us when you:
                  </p>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-6">
                    {[
                      "Create an account or user profile",
                      "Make a booking or reservation",
                      "Contact customer service",
                      "Subscribe to our newsletter",
                      "Participate in surveys or promotions",
                      "Post reviews or comments",
                      "Complete your profile",
                    ].map((item, index) => (
                      <li key={index} className="flex items-center">
                        <ChevronRight className="h-4 w-4 text-emerald-500 mr-2 flex-shrink-0" />
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mb-4 text-gray-700">
                    This information may include your name, email address, phone
                    number, postal address, payment information, travel
                    preferences, and any other information you choose to
                    provide.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <h3 className="text-xl font-medium mb-3 text-emerald-700">
                    Information We Collect Automatically
                  </h3>
                  <p className="mb-4 text-gray-700">
                    When you access or use our Services, we automatically
                    collect information about you, including:
                  </p>

                  <div className="space-y-4">
                    {[
                      {
                        title: "Log Information",
                        description:
                          "We collect log information about your use of the Services, including your IP address, browser type, access times, pages viewed, and the page you visited before navigating to our Services.",
                      },
                      {
                        title: "Device Information",
                        description:
                          "We collect information about the device you use to access our Services, including the hardware model, operating system and version, unique device identifiers, and mobile network information.",
                      },
                      {
                        title: "Location Information",
                        description:
                          "We may collect information about your location when you access or use our Services. The types of location data we collect depend on your device settings and the permissions you've granted.",
                      },
                      {
                        title: "Cookies and Similar Technologies",
                        description:
                          "We use cookies, web beacons, and similar technologies to collect information about your interactions with our Services and other websites.",
                      },
                    ].map((item, index) => (
                      <div key={index} className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-emerald-800 mb-2">
                          {item.title}
                        </h4>
                        <p className="text-gray-700">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="usage" className="scroll-mt-20">
              <div className="flex items-center mb-4">
                <Eye className="h-6 w-6 text-emerald-600 mr-3" />
                <h2 className="text-2xl font-semibold">
                  How We Use Your Information
                </h2>
              </div>

              <Card>
                <CardContent className="p-6">
                  <p className="mb-4 text-gray-700">
                    We use the information we collect to:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                    {[
                      "Provide, maintain, and improve our Services",
                      "Process transactions and send related information",
                      "Send you technical notices and security alerts",
                      "Respond to your comments and requests",
                      "Communicate about products and promotions",
                      "Monitor and analyze trends and usage",
                      "Detect and prevent fraud and illegal activities",
                      "Personalize your experience on our Services",
                    ].map((item, index) => (
                      <div
                        key={index}
                        className="flex items-start p-3 bg-gray-50 rounded-lg"
                      >
                        <ChevronRight className="h-4 w-4 text-emerald-500 mr-2 mt-1 flex-shrink-0" />
                        <span className="text-gray-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="sharing" className="scroll-mt-20">
              <div className="flex items-center mb-4">
                <Share2 className="h-6 w-6 text-emerald-600 mr-3" />
                <h2 className="text-2xl font-semibold">
                  Sharing of Information
                </h2>
              </div>

              <Card>
                <CardContent className="p-6">
                  <p className="mb-6 text-gray-700">
                    We may share the information we collect about you as
                    described in this Privacy Policy or as disclosed to you at
                    the time of collection, including:
                  </p>

                  <div className="space-y-4">
                    {[
                      {
                        title: "With Service Providers",
                        description:
                          "We share information with vendors, consultants, and other service providers who need access to such information to carry out work on our behalf.",
                      },
                      {
                        title: "With Partners",
                        description:
                          "When you book a travel service through our platform, we share your information with the relevant service providers (hotels, guides, transportation providers, etc.) as necessary to fulfill your booking.",
                      },
                      {
                        title: "For Legal Reasons",
                        description:
                          "We may disclose information if we believe that disclosure is necessary to comply with any applicable law, regulation, legal process, or governmental request.",
                      },
                      {
                        title: "With Your Consent",
                        description:
                          "We may share information with third parties when you give us your consent to do so.",
                      },
                    ].map((item, index) => (
                      <div
                        key={index}
                        className="p-4 border-l-4 border-emerald-400 bg-gray-50 rounded-r-lg"
                      >
                        <h4 className="font-medium text-emerald-800 mb-2">
                          {item.title}
                        </h4>
                        <p className="text-gray-700">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="choices" className="scroll-mt-20">
              <div className="flex items-center mb-4">
                <Settings className="h-6 w-6 text-emerald-600 mr-3" />
                <h2 className="text-2xl font-semibold">Your Choices</h2>
              </div>

              <Card>
                <CardContent className="p-6">
                  <p className="mb-6 text-gray-700">
                    You have several choices regarding the information we
                    collect and how it's used:
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      {
                        title: "Account Information",
                        description:
                          "You can update or correct your account information at any time by logging into your account.",
                      },
                      {
                        title: "Marketing Communications",
                        description:
                          "You can opt out of receiving promotional emails from us by following the instructions in those emails.",
                      },
                      {
                        title: "Cookies",
                        description:
                          "Most web browsers are set to accept cookies by default. You can usually set your browser to remove or reject cookies.",
                      },
                    ].map((item, index) => (
                      <div
                        key={index}
                        className="p-5 bg-emerald-50 rounded-lg border border-emerald-100"
                      >
                        <h4 className="font-medium text-emerald-800 mb-3">
                          {item.title}
                        </h4>
                        <p className="text-gray-700 text-sm">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="contact" className="scroll-mt-20">
              <div className="flex items-center mb-4">
                <Mail className="h-6 w-6 text-emerald-600 mr-3" />
                <h2 className="text-2xl font-semibold">Contact Us</h2>
              </div>

              <Card>
                <CardContent className="p-6">
                  <p className="mb-6 text-gray-700">
                    If you have any questions about this Privacy Policy, please
                    contact us at:
                  </p>

                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-lg border border-emerald-200">
                    <h3 className="text-xl font-semibold mb-4 text-emerald-800">
                      Visit Gilgit-Baltistan
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-start">
                        <Mail className="h-5 w-5 text-emerald-600 mr-3 mt-0.5" />
                        <div>
                          <p className="font-medium text-gray-900">Email</p>
                          <a
                            href="mailto:privacy@visitgb.com"
                            className="text-emerald-600 hover:underline"
                          >
                            privacy@visitgb.com
                          </a>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-emerald-600 mr-3 mt-0.5"
                        >
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                        </svg>
                        <div>
                          <p className="font-medium text-gray-900">Phone</p>
                          <a
                            href="tel:+92355467834"
                            className="text-emerald-600 hover:underline"
                          >
                            +92 355 467834
                          </a>
                        </div>
                      </div>
                      <div className="flex items-start md:col-span-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-emerald-600 mr-3 mt-0.5"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                          <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        <div>
                          <p className="font-medium text-gray-900">Address</p>
                          <p className="text-gray-700">
                            Tourism Department Office, Main Secretariat, Gilgit,
                            Pakistan
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          </div>
        </div>
      </StaticPageTemplate>
      <Footer />
    </>
  );
};

export default PrivacyPolicyPage;
