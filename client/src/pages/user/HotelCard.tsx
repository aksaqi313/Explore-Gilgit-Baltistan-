import React from "react";
import { Star, Wifi, Car, MapPin } from "lucide-react";

interface HotelCardProps {
  name: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  hasWifi?: boolean;
  hasParking?: boolean;
}

const HotelCard: React.FC<HotelCardProps> = ({
  name,
  location,
  price,
  rating,
  reviews,
  image,
  hasWifi = true,
  hasParking = true,
}) => {
  return (
    <div className="bg-white rounded-lg overflow-hidden shadow">
      <img
        src={image || "/placeholder.svg"}
        alt={name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-medium">{name}</h3>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <MapPin size={16} />
              <span>{location}</span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              {hasWifi && <Wifi size={16} className="text-cyan-500" />}
              {hasParking && <Car size={16} className="text-cyan-500" />}
            </div>
          </div>
          <div className="bg-cyan-500 text-white px-2 py-1 rounded text-sm">
            ${price}/n
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <div className="flex text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={16}
                fill={i < rating ? "currentColor" : "none"}
                className="text-yellow-400"
              />
            ))}
          </div>
          <span className="text-sm text-gray-500">({reviews})</span>
        </div>
      </div>
    </div>
  );
};

export default HotelCard;
