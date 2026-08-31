import React from "react";
import StaticPageTemplate from "@/components/StaticPageTemplate";
import Navigation from "./Navigation";
import Footer from "./Footer";
import { ShieldCheck, Umbrella, Mountain, Phone } from "lucide-react";

const SafetyInformationPage: React.FC = () => {
  return (
    <>
      <Navigation />

      <StaticPageTemplate title="Safety Information">
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            Travel Safety Guidelines
          </h2>
          <p className="mb-6">
            Your safety is our top priority. Please take a moment to review
            these important safety guidelines for traveling in Gilgit-Baltistan:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border flex items-start">
              <ShieldCheck className="w-8 h-8 text-emerald-500 mr-4 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-medium mb-2">General Safety</h3>
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                  <li>
                    Keep your important documents (passport, visa, permits)
                    secure and have digital copies.
                  </li>
                  <li>
                    Register with your country's embassy or consulate before
                    traveling to remote areas.
                  </li>
                  <li>
                    Purchase comprehensive travel insurance that covers
                    adventure activities.
                  </li>
                  <li>
                    Respect local customs and dress modestly, especially when
                    visiting religious sites.
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border flex items-start">
              <Umbrella className="w-8 h-8 text-emerald-500 mr-4 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-medium mb-2">Weather Awareness</h3>
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                  <li>
                    Check weather forecasts regularly before heading out,
                    especially in mountain areas.
                  </li>
                  <li>
                    Be prepared for sudden weather changes in high-altitude
                    regions.
                  </li>
                  <li>
                    Avoid traveling during heavy rain or snowfall, which can
                    cause landslides.
                  </li>
                  <li>
                    Pack appropriate clothing for extreme temperature variations
                    between day and night.
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border flex items-start">
              <Mountain className="w-8 h-8 text-emerald-500 mr-4 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-medium mb-2">Mountain Safety</h3>
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                  <li>
                    Never trek alone; always hire a local guide for unfamiliar
                    routes.
                  </li>
                  <li>
                    Acclimatize properly to prevent altitude sickness in
                    high-elevation areas.
                  </li>
                  <li>
                    Carry essential survival gear including first aid kit,
                    emergency food, and warm clothing.
                  </li>
                  <li>
                    Inform your hotel or a trusted contact about your trekking
                    plans and expected return.
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border flex items-start">
              <Phone className="w-8 h-8 text-emerald-500 mr-4 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-medium mb-2">Emergency Contacts</h3>
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                  <li>Police Emergency: 15</li>
                  <li>Ambulance: 1122</li>
                  <li>Tourism Police: +92-5811-920294</li>
                  <li>GB Tourist Information: +92-5811-920857</li>
                  <li>Tourist Helpline: +92-300-5991022</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">COVID-19 Information</h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <p className="mb-4">
              Please stay updated with the latest COVID-19 protocols for
              traveling in Gilgit-Baltistan:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Check vaccination and testing requirements before travel.</li>
              <li>
                Follow mask guidelines in indoor spaces and crowded areas.
              </li>
              <li>Practice good hygiene and use hand sanitizer regularly.</li>
              <li>
                Monitor your health and avoid travel if you have symptoms.
              </li>
            </ul>
          </div>
        </section>
      </StaticPageTemplate>
      <Footer />
    </>
  );
};

export default SafetyInformationPage;
