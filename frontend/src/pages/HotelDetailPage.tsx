import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Star, Wifi, Car, Utensils, Users, Calendar, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../contexts/AuthContext';

const HotelDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [bookingData, setBookingData] = useState({
    checkIn: format(new Date(), 'yyyy-MM-dd'),
    checkOut: format(new Date(Date.now() + 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    guests: 1
  });

  useEffect(() => {
    loadHotel();
  }, [id]);

  const loadHotel = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/hotels/${id}`);
      setHotel(response.data);
    } catch (error) {
      console.error('Error loading hotel:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const getAmenityIcon = (amenity: string) => {
    if (amenity.toLowerCase().includes('wifi')) return <Wifi className="h-5 w-5 text-primary-600" />;
    if (amenity.toLowerCase().includes('parking')) return <Car className="h-5 w-5 text-primary-600" />;
    if (amenity.toLowerCase().includes('restaurant')) return <Utensils className="h-5 w-5 text-primary-600" />;
    return <div className="h-5 w-5 bg-primary-600 rounded-full"></div>;
  };

  const handleBookRoom = (room: any) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSelectedRoom(room);
  };

  const handleBookingSuccess = () => {
    setSelectedRoom(null);
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Hotel not found</h2>
          <button onClick={() => navigate('/')} className="btn-primary">
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back</span>
        </button>

        {/* Hotel Images */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <div className="relative h-64 lg:h-96 rounded-xl overflow-hidden">
            <img
              src={hotel.images[0]}
              alt={hotel.name}
              className="w-full h-full object-cover"
            />
          </div>
          {hotel.images.length > 1 && (
            <div className="grid grid-cols-2 gap-4">
              {hotel.images.slice(1, 5).map((image: string, index: number) => (
                <div key={index} className="relative h-28 lg:h-44 rounded-xl overflow-hidden">
                  <img
                    src={image}
                    alt={`${hotel.name} ${index + 2}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Hotel Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{hotel.name}</h1>
                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="h-5 w-5 mr-2" />
                    <span>{hotel.address}</span>
                  </div>
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-500 fill-current mr-1" />
                    <span className="font-semibold text-lg">{hotel.rating}</span>
                    <span className="text-gray-500 ml-1">/ 5</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Starting from</p>
                  <p className="text-2xl font-bold text-primary-600">₹{hotel.priceRange.min}</p>
                  <p className="text-sm text-gray-500">per night</p>
                </div>
              </div>

              <p className="text-gray-700 mb-6">{hotel.description}</p>

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {hotel.amenities.map((amenity: string, index: number) => (
                    <div key={index} className="flex items-center space-x-3">
                      {getAmenityIcon(amenity)}
                      <span className="text-gray-700">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Available Rooms */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Available Rooms</h3>
              <div className="space-y-4">
                {hotel.rooms.map((room: any) => (
                  <div key={room._id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-2">
                          <h4 className="font-semibold text-lg text-gray-900">
                            {room.type.charAt(0).toUpperCase() + room.type.slice(1)} Room
                          </h4>
                          <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm">
                            Room {room.roomNumber}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 mb-3">
                          <div className="flex items-center space-x-1">
                            <Users className="h-4 w-4 text-gray-500" />
                            <span className="text-sm text-gray-600">Up to {room.capacity} guests</span>
                          </div>
                        </div>
                        <p className="text-gray-700 text-sm mb-3">{room.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {room.amenities.slice(0, 3).map((amenity: string, index: number) => (
                            <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                              {amenity}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right ml-6">
                        <p className="text-2xl font-bold text-primary-600 mb-2">₹{room.price}</p>
                        <p className="text-sm text-gray-500 mb-4">per night</p>
                        <button
                          onClick={() => handleBookRoom(room)}
                          className="btn-primary px-6 py-2"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Booking</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Check-in</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="date"
                      value={bookingData.checkIn}
                      onChange={(e) => setBookingData(prev => ({ ...prev, checkIn: e.target.value }))}
                      className="input-field pl-10"
                      min={format(new Date(), 'yyyy-MM-dd')}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Check-out</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="date"
                      value={bookingData.checkOut}
                      onChange={(e) => setBookingData(prev => ({ ...prev, checkOut: e.target.value }))}
                      className="input-field pl-10"
                      min={bookingData.checkIn || format(new Date(Date.now() + 24 * 60 * 60 * 1000), 'yyyy-MM-dd')}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Guests</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <select
                      value={bookingData.guests}
                      onChange={(e) => setBookingData(prev => ({ ...prev, guests: Number(e.target.value) }))}
                      className="input-field pl-10"
                    >
                      {[1, 2, 3, 4, 5, 6].map(num => (
                        <option key={num} value={num}>{num} Guest{num > 1 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-primary-50 rounded-lg p-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Starting from</p>
                    <p className="text-2xl font-bold text-primary-600">₹{hotel.priceRange.min}</p>
                    <p className="text-xs text-gray-500">per night</p>
                  </div>
                </div>

                <p className="text-xs text-gray-500 text-center">
                  Select a room above to complete your booking
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {selectedRoom && (
        <BookingModal
          room={selectedRoom}
          hotelName={hotel.name}
          checkIn={bookingData.checkIn}
          checkOut={bookingData.checkOut}
          guests={bookingData.guests}
          onClose={() => setSelectedRoom(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
};

export default HotelDetailPage;