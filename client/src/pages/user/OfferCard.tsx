import React from "react";
import { Calendar } from "lucide-react";

interface Offer {
  image: string;
  title: string;
  price: number;
  description: string;
}

const OfferCard: React.FC = () => {
  const specialOffers: Offer[] = [
    {
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/84c093039bb4280decb2d7875d7a853b3f1e627aab2fddab3decd2df369ac51c?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      title: "3 Day Stay",
      price: 7000,
      description:
        "Enjoy a service charge-free stay with a 10% discount on bookings of 3 or more days!",
    },
    {
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/04c447a03bccd67765bae4c6931b0a58a1973e6c7c984011a6598fc9dc71e472?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      title: "5 Day stay",
      price: 15000,
      description:
        "Enjoy a service charge-free stay with a 10% discount on bookings of 5 or more days!",
    },
    {
      image:
        "https://cdn.builder.io/api/v1/image/assets/TEMP/fe2d4f58164b6756a8ca557167053c7e36e517edf349e11f4a1e8c87c26311d6?apiKey=7dd503c033744195b6a0fb4d489c27c1&",
      title: "7 Day stay",
      price: 20000,
      description:
        "Enjoy a service charge-free stay with a 10% discount on bookings of 7 or more days!",
    },
  ];

  return (
    <>
      {specialOffers.map((offer, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
        >
          <div className="relative h-64">
            <img
              src={offer.image}
              alt={offer.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder-offer.jpg";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <h3 className="text-2xl font-bold text-white mb-2">
                {offer.title}
              </h3>
              <div className="flex items-center gap-2 text-white/90">
                <Calendar className="w-5 h-5" />
                <span>Limited time offer</span>
              </div>
            </div>
          </div>

          <div className="p-6">
            <p className="text-gray-600 mb-4">{offer.description}</p>

            <div className="flex items-end justify-between">
              <div>
                <div className="text-2xl font-bold text-emerald-600">
                  PKR {offer.price.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">per night</div>
              </div>
              <button
                className="px-6 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors"
                aria-label={`Book ${offer.title} offer`}
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default OfferCard;
