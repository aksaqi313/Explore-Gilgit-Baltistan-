"use client";

import { useState } from "react";
import { ChevronRight, Heart } from "lucide-react";

interface DestinationCardProps {
  name: string;
  image: string;
  description: string;
}

const PopularDestinations: React.FC = () => {
  const destinations: DestinationCardProps[] = [
    {
      name: "Deosai National Park",
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/052201bbb0dd61fe025b1772214a0c33f261442f90c22c17603e4695786cd54a?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      description:
        "Gilgit-Baltistan A breathtaking paradise of towering peaks, serene valleys, and vibrant cultures.",
    },
    {
      name: "Karakoram Highway",
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/a22dc8dc9f3f4fcc689ea4dcb3d0d4d60888980278b78ac69d5a502c8f8b6eb6?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      description:
        "Skardu The jewel of Gilgit-Baltistan, where majestic mountains meet crystal-clear lakes.",
    },
    {
      name: "Attabad lake",
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/c70e22863033a510590ade8124bac84694e981e67a8631161c28853c3f9679bc?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      description:
        "Astore Valley: Home to enchanting spots like Rama Meadows, Sheosar Lake, and the majestic Deosai Plains.",
    },
    {
      name: "K2 Mountain",
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/7ba07c041f641c8b41780df66d633dd71e4ac3cf98da8d5e1a40741f2ad64d59?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      description:
        "Hunza A valley of wonders with iconic spots like Attabad Lake, Passu Cones, and Baltit Fort.",
    },
    {
      name: "Nanga Parbat",
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/12c97b2bdb16596a551cf7f68bf3eaa332123d0e1d79dfbde5c3d2a7d75be287?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      description:
        "Gilgit-Baltistan A breathtaking paradise of towering peaks, serene valleys, and vibrant cultures.",
    },
    {
      name: "Kharmang Valley",
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/d0a9f2d762d63eb2465fedd24e01ffe592536acd1123c64edfed7dc193714371?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      description:
        "Skardu The jewel of Gilgit-Baltistan, where majestic mountains meet crystal-clear lakes.",
    },
    {
      name: "Kunjerab Pass",
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/ea44729195028d0422098a4a337e0677ddca0432bd227d25ba60c6aa3087cf22?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      description:
        "Astore Valley: Home to enchanting spots like Rama Meadows, Sheosar Lake, and the majestic Deosai Plains.",
    },
    {
      name: "Passu Glacier",
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/27c87584be19eb5be799f99621122cbd546ebbc3234a29597e286c9120dd4596?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      description:
        "Hunza A valley of wonders with iconic spots like Attabad Lake, Passu Cones, and Baltit Fort.",
    },
  ];

  return (
    <section className="relative py-16 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center text-sky-950 mb-4">
          Popular Destinations
        </h2>
        <p className="text-lg text-center text-gray-600 mb-12 max-w-3xl mx-auto">
          Discover the hidden beauty of Gilgit Baltistan North Area Of Pakistan
          with our 2025 tour packages, offering adventures, cultural
          experiences, and relaxing family trips at unbeatable prices.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {destinations.map((destination, index) => (
            <DestinationCard key={index} {...destination} />
          ))}
        </div>
      </div>
      <img
        src="https://cdn.builder.io/api/v1/image/assets/TEMP/4375c0390c2ebe6f7cc8a48da21680487a9b51a064afdf60421a0e7a8892be8b?apiKey=7dd503c033744195b6a0fb4d489c27c1&"
        className="absolute bottom-0 left-0 w-full h-auto object-cover opacity-10 pointer-events-none"
        alt="Background decoration"
      />
    </section>
  );
};

const DestinationCard: React.FC<DestinationCardProps> = ({
  name,
  image,
  description,
}) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:scale-105">
      <div className="relative">
        <img
          src={image || "/placeholder.svg"}
          className="w-full h-48 object-cover"
          alt={`View of ${name}`}
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/placeholder.svg";
          }}
        />
        <button
          onClick={() => setIsFavorite(!isFavorite)}
          className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md transition-colors duration-300"
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart
            className={`w-5 h-5 ${isFavorite ? "text-red-500 fill-red-500" : "text-gray-400"}`}
          />
        </button>
      </div>
      <div className="p-4">
        <h3 className="text-xl font-semibold text-sky-950 mb-2">{name}</h3>
        <p className="text-sm text-gray-600">
          {isExpanded
            ? description
            : `${description.substring(0, 100)}${description.length > 100 ? "..." : ""}`}
        </p>
        {description.length > 100 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 text-sky-950 font-medium flex items-center hover:text-sky-700 transition-colors duration-300"
            aria-expanded={isExpanded}
            aria-controls={`${name}-description`}
          >
            {isExpanded ? "See less" : "See more"}
            <ChevronRight
              className={`w-4 h-4 ml-1 transition-transform ${isExpanded ? "rotate-90" : ""}`}
            />
          </button>
        )}
      </div>
    </div>
  );
};

export default PopularDestinations;
