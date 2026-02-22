import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Users, MapPin, Check } from 'lucide-react';
import { format } from 'date-fns';
import axios from 'axios';

const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooking();
  }, [id]);

  const loadBooking = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/bookings/${id}`);
      setBooking(response.data);
    } catch (error) {
      console.error('Error loading booking:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking not found</h2>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Success Header */}
          <div className="bg-green-50 border-b border-green-200 p-6">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-green-900">Booking Confirmed!</h1>
                <p className="text-green-700">Your reservation has been successfully processed.</p>
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div className="p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Booking Details</h2>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900">{booking.hotel.name}</h3>
                    <div className="flex items-center text-gray-600 mt-1">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span className="text-sm">{booking.hotel.city}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-600">${booking.totalPrice}</p>
                    <p className="text-sm text-gray-500">Total paid</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Check-in</p>
                    <p className="font-semibold">{format(new Date(booking.checkIn), 'MMM dd, yyyy')}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Check-out</p>
                    <p className="font-semibold">{format(new Date(booking.checkOut), 'MMM dd, yyyy')}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Guests</p>
                    <p className="font-semibold">{booking.guests}</p>
                  </div>
                </div>
              </div>

              <div className="bg-primary-50 rounded-lg p-4">
                <h4 className="font-semibold text-primary-900 mb-2">Room Information</h4>
                <p className="text-primary-800">
                  {booking.room.type.charAt(0).toUpperCase() + booking.room.type.slice(1)} Room - 
                  Room {booking.room.roomNumber}
                </p>
              </div>

              {booking.specialRequests && (
                <div className="mt-6">
                  <h4 className="font-semibold text-gray-900 mb-2">Special Requests</h4>
                  <p className="text-gray-700 bg-gray-50 rounded-lg p-3">{booking.specialRequests}</p>
                </div>
              )}
            </div>

            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Important Information</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Please arrive after 3:00 PM on your check-in date</p>
                <p>• Check-out is before 11:00 AM on your departure date</p>
                <p>• Please bring a valid ID for check-in</p>
                <p>• Contact the hotel directly for any special arrangements</p>
              </div>
            </div>

            <div className="mt-8 flex space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-primary flex-1"
              >
                View All Bookings
              </button>
              
              <button
                onClick={() => navigate('/')}
                className="btn-secondary flex-1"
              >
                Book Another Stay
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;