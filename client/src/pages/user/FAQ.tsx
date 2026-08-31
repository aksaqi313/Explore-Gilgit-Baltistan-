import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

type FAQItemProps = {
  question: string;
  answer: string;
};

const FAQItem: React.FC<FAQItemProps> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="bg-white rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl">
      <button
        className="w-full text-left px-6 py-5 flex items-center justify-between gap-4"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span className="font-semibold text-gray-900">{question}</span>
        <ChevronDown
          className={`w-5 h-5 text-emerald-600 transition-transform duration-200 flex-shrink-0 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-200 ${
          isOpen ? "max-h-96" : "max-h-0"
        }`}
      >
        <p className="px-6 pb-5 text-gray-600 leading-relaxed">{answer}</p>
      </div>
    </div>
  );
};

const FAQ: React.FC = () => {
  const faqs: FAQItemProps[] = [
    {
      question: "How do I get to Gilgit-Baltistan",
      answer:
        "Gilgit-Baltistan is accessible by air, road, and (in some places) by trekking. The region can be reached via flights from Islamabad to Gilgit or Skardu. The Karakoram Highway connects Gilgit-Baltistan with the rest of Pakistan, though road conditions can vary, especially in winter.",
    },
    {
      question: "What is the best time to visit Gilgit-Baltistan?",
      answer:
        "The best time to visit depends on your preferences. Summer (June to September) is ideal for general tourism and trekking. Spring (April to May) offers beautiful blossoms. Autumn (October to November) provides stunning fall colors. Winter (December to March) is perfect for snow sports but some areas may be inaccessible.",
    },
    {
      question: "What is the weather like in Gilgit-Baltistan?",
      answer:
        "The weather varies greatly depending on the altitude and season. Summers are generally mild to warm (15-35°C), while winters can be very cold (-10 to 10°C). Higher altitudes experience colder temperatures year-round. Always check local forecasts and pack accordingly.",
    },
    {
      question: "What are the major tourist attractions in Gilgit-Baltistan?",
      answer:
        "Key attractions include the Hunza Valley, Skardu, Deosai Plains, K2 Base Camp, Fairy Meadows, Naltar Valley, Khunjerab Pass, and numerous glaciers and lakes. Historical sites like Baltit Fort and Kharpocho Fort are also popular.",
    },
    {
      question: "Is it safe to visit Gilgit-Baltistan?",
      answer:
        "Gilgit-Baltistan is generally considered safe for tourists. However, as with any travel, it's important to stay informed about current conditions, respect local customs, and take standard precautions. Always check travel advisories before your trip.",
    },
    {
      question:
        "Are there any cultural or historical sites in Gilgit-Baltistan?",
      answer:
        "Yes, the region is rich in culture and history. Notable sites include Baltit Fort and Altit Fort in Hunza, Buddha Rock Carving in Skardu, Shigar Fort, and various ancient mosques and rock art sites throughout the region.",
    },
    {
      question:
        "Can I use mobile networks and the internet in Gilgit-Baltistan?",
      answer:
        "Mobile network coverage is available in most populated areas, but can be limited in remote locations. 3G/4G services are available in major towns. Wi-Fi is often provided in hotels and guesthouses, though the speed may vary.",
    },
  ];

  return (
    <section className="py-16 px-4 min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Everything you need to know about traveling to Gilgit-Baltistan
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {faqs.map((faq, index) => (
            <FAQItem key={index} {...faq} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
