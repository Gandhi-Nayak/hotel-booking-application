import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Star, Wifi, Car, Utensils } from "lucide-react";
import { Hotel } from "../types/types";

interface HotelCardProps {
  hotel: Hotel;
}

const HotelCard: React.FC<HotelCardProps> = ({ hotel }) => {
  const getAmenityIcon = (amenity: string) => {
    if (amenity.toLowerCase().includes("wifi")) return <Wifi className="h-4 w-4" />;
    if (amenity.toLowerCase().includes("parking")) return <Car className="h-4 w-4" />;
    if (amenity.toLowerCase().includes("restaurant")) return <Utensils className="h-4 w-4" />;
    return null;
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="relative h-48 overflow-hidden">
        <img
          src={hotel.images?.[0] || "https://via.placeholder.com/400x300"}
          alt={hotel.name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        />
        <div className="absolute top-4 right-4 bg-white rounded-lg px-2 py-1 flex items-center space-x-1">
          <Star className="h-4 w-4 text-yellow-500 fill-current" />
          <span className="text-sm font-semibold">{hotel.rating}</span>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{hotel.name}</h3>
          <div className="text-right">
            <p className="text-lg font-bold text-primary-600">₹{hotel.priceRange.min}-₹{hotel.priceRange.max}</p>
            <p className="text-xs text-gray-500">per night</p>
          </div>
        </div>

        <div className="flex items-center text-gray-600 mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">{hotel.city}</span>
        </div>

        <p className="text-gray-700 text-sm mb-4 line-clamp-2">{hotel.description}</p>

        <div className="flex items-center space-x-3 mb-4">
          {hotel.amenities.slice(0, 3).map((amenity, idx) => (
            <div key={idx} className="flex items-center space-x-1 text-xs text-gray-600">
              {getAmenityIcon(amenity)}
              <span>{amenity}</span>
            </div>
          ))}
          {hotel.amenities.length > 3 && (
            <span className="text-xs text-gray-500">+{hotel.amenities.length - 3} more</span>
          )}
        </div>

        <Link
          to={`/hotels/${hotel._id}`}
          className="block btn-primary w-full text-center px-4 py-2 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default HotelCard;
