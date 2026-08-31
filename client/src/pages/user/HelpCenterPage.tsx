import React, { useState } from "react";
import {
  Search,
  Phone,
  Calendar,
  CreditCard,
  Map,
  Book,
  Globe,
  DollarSign,
  Shield,
  ChevronDown,
} from "lucide-react";
import Navigation from "./Navigation";
import Footer from "./Footer";
interface HelpSection {
  title: string;
  icon: React.ReactNode;
  questions: Array<{
    question: string;
    answer: string;
  }>;
}

export default function HelpCenterPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);

  const helpSections: HelpSection[] = [
    {
      title: "Travel Planning",
      icon: <Map className="w-6 h-6" />,
      questions: [
        {
          question: "Best time to visit Gilgit (seasonal guide)",
          answer:
            "The best time to visit Gilgit is from May to October when the weather is most favorable. Summer (June-August) offers perfect conditions for trekking and outdoor activities. Spring (March-May) brings beautiful cherry blossoms, while autumn (September-October) offers stunning fall colors.",
        },
        {
          question: "Do I need a visa/Permit for Gilgit-Baltistan?",
          answer:
            "Foreign tourists need a valid Pakistani visa to visit Gilgit-Baltistan. Some restricted areas may require additional permits. We recommend checking with your local Pakistani embassy or our travel desk for the most up-to-date requirements.",
        },
        {
          question: "Local customs & cultural etiquette",
          answer:
            'Gilgit has a conservative culture. Dress modestly, respect religious sites, and ask permission before photographing people. Remove shoes when entering homes or mosques. Greet people with "Assalam-o-Alaikum" and respect local traditions.',
        },
        {
          question: "What to pack for Gilgit's weather?",
          answer:
            "Pack layers regardless of season. Essential items include: warm jacket, sun protection, comfortable walking shoes, modest clothing, and any necessary medications. For summer, include light clothing and rain gear. For winter, bring heavy winter clothing and thermal wear.",
        },
      ],
    },
    {
      title: "On-Trip Support",
      icon: <Phone className="w-6 h-6" />,
      questions: [
        {
          question: "Emergency Contacts",
          answer:
            "Tourist Police: +92-XXX-XXXXXXX\nEmergency Medical Services: +92-XXX-XXXXXXX\nTourist Helpline: +92-XXX-XXXXXXX\nSave these numbers in your phone before your trip. Our 24/7 support center can be reached at support@gilgittourism.com",
        },
        {
          question: "How to reach my tour guide in case of delay?",
          answer:
            "Your tour confirmation email includes your guide's contact details. We recommend saving these numbers before your trip. You can also contact our 24/7 support center who will coordinate with your guide on your behalf.",
        },
        {
          question: "Lost luggage/item assistance",
          answer:
            "Report lost items immediately to your hotel or tour guide. For lost luggage at airports, file a report with the airline and keep the reference number. Contact our support team with these details, and we'll assist in tracking and recovery.",
        },
      ],
    },
    {
      title: "Activities & Attractions",
      icon: <Book className="w-6 h-6" />,
      questions: [
        {
          question: "Must-visit places in Gilgit",
          answer:
            "Key attractions include Hunza Valley, Baltit Fort, Attabad Lake, and Naltar Valley. The Karakoram Highway offers spectacular views. Visit the ancient Buddha Rock Carvings and the suspension bridges connecting mountain villages. Each destination offers unique experiences and photo opportunities.",
        },
        {
          question: "Do I need advance tickets for attractions?",
          answer:
            "Most natural attractions don't require tickets. However, historical sites like Baltit Fort and museums do require entrance fees. We recommend booking guided tours in advance, especially during peak season (June-August). Some restricted areas may require permits.",
        },
        {
          question: "Trekking & adventure tour guidelines",
          answer:
            "All trekkers must register with local authorities. Hire licensed guides for challenging treks. Carry necessary permits, adequate water, and emergency supplies. Inform your hotel/guide of your route. Check weather conditions before starting any trek.",
        },
      ],
    },
    {
      title: "Language & Communication",
      icon: <Globe className="w-6 h-6" />,
      questions: [
        {
          question: "Basic Urdu/Shina phrases for tourists",
          answer:
            "Essential phrases:\n- Hello: Assalam-o-Alaikum\n- Thank you: Shukriya\n- Yes: Ji/Han\n- No: Nahi\n- Please: Meherbani\n- How are you?: Aap kaise hain?\n- Good: Acha\n- Water: Pani",
        },
        {
          question: "Is English widely understood?",
          answer:
            "English is commonly understood in tourist areas, hotels, and by tour guides. However, in remote villages and local markets, basic Urdu might be necessary. Our guides are fluent in English and can help with translations when needed.",
        },
        {
          question: "Wi-Fi & mobile network availability",
          answer:
            "Major towns have 4G coverage and Wi-Fi is available in most hotels. Remote areas may have limited connectivity. We recommend downloading offline maps and essential apps before traveling to remote locations. Local SIM cards are available with proper documentation.",
        },
      ],
    },
    {
      title: "Money & Expenses",
      icon: <DollarSign className="w-6 h-6" />,
      questions: [
        {
          question: "Currency exchange options in Gilgit",
          answer:
            "Exchange currency at authorized banks or exchange offices in Gilgit city. Major hotels also offer exchange services. Always ask for a receipt and count your money carefully. Current exchange rates are displayed at authorized dealers.",
        },
        {
          question: "Are credit cards accepted, or should I carry cash?",
          answer:
            "While major hotels and restaurants accept credit cards, many local shops and markets only accept cash. We recommend carrying both. ATMs are available in major towns but may be scarce in remote areas. Inform your bank about your travel plans.",
        },
        {
          question: "Tipping customs in restaurants/tour guides",
          answer:
            "Tipping is appreciated but not mandatory. In restaurants, 10% is standard if service charge isn't included. For tour guides, PKR 2,000-4,000 per day is customary. Porter tips are usually PKR 200-400 per bag. Always tip in local currency when possible.",
        },
      ],
    },
  ];

  const filteredSections = helpSections
    .map((section) => ({
      ...section,
      questions: section.questions.filter(
        (q) =>
          q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.answer.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    }))
    .filter((section) => section.questions.length > 0);

  return (
    <>
      <Navigation />

      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Help Center
            </h1>
            <p className="text-lg text-gray-600">
              Find answers to your questions about Gilgit Tourism
            </p>
          </div>

          <div className="relative mb-8">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search for help..."
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="grid gap-6">
            {filteredSections.map((section) => (
              <div
                key={section.title}
                className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden"
              >
                <button
                  className="w-full px-6 py-4 flex items-center justify-between bg-white hover:bg-gray-50 transition-colors"
                  onClick={() =>
                    setExpandedSection(
                      expandedSection === section.title ? null : section.title,
                    )
                  }
                >
                  <div className="flex items-center gap-3">
                    {section.icon}
                    <h2 className="text-xl font-semibold text-gray-900">
                      {section.title}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-gray-500 transition-transform ${
                      expandedSection === section.title
                        ? "transform rotate-180"
                        : ""
                    }`}
                  />
                </button>
                {expandedSection === section.title && (
                  <div className="px-6 pb-4">
                    <ul className="space-y-3">
                      {section.questions.map((q, idx) => (
                        <li
                          key={idx}
                          className="border-b border-gray-100 last:border-0"
                        >
                          <button
                            className="w-full text-left py-3 px-4 rounded-md hover:bg-gray-50 transition-colors"
                            onClick={() =>
                              setSelectedQuestion(
                                selectedQuestion === q.question
                                  ? null
                                  : q.question,
                              )
                            }
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-gray-700 font-medium">
                                {q.question}
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 text-gray-400 transition-transform ${
                                  selectedQuestion === q.question
                                    ? "transform rotate-180"
                                    : ""
                                }`}
                              />
                            </div>
                            {selectedQuestion === q.question && (
                              <div className="mt-3 text-gray-600 text-sm whitespace-pre-line">
                                {q.answer}
                              </div>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
