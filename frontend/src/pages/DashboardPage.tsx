import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, CreditCard, Check, Clock, X } from 'lucide-react';
import { format } from 'date-fns';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Booking } from '../types/types';
import BookingModal from '../components/BookingModal';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    loadBookings();
    const interval = setInterval(() => setNow(Date.now()), 1000);
    const refresh = setInterval(loadBookings, 30000);
    return () => {
      clearInterval(interval);
      clearInterval(refresh);
    };
  }, []);

  const loadBookings = async () => {
    try {
      const endpoint = user?.role === 'admin' ? '/bookings' : '/bookings/my';
      const response = await axios.get(`${import.meta.env.VITE_API_URL}${endpoint}`);
      setBookings(response.data);
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <Check className="h-4 w-4 text-green-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'cancelled': return <X className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'cancelled': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await axios.patch(`${import.meta.env.VITE_API_URL}/bookings/${bookingId}/status`, { status: 'cancelled' });
      loadBookings();
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('Failed to cancel booking');
    }
  };

  const handleCompletePayment = (booking: Booking) => {
    setSelectedBooking(booking);
  };

  const formatTimer = (expiresAt: string) => {
    const diff = Math.max(Math.floor((new Date(expiresAt).getTime() - now) / 1000), 0);
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Helpers
  const getHotelName = (hotel: Booking['hotel']) => typeof hotel === 'string' ? 'Hotel' : hotel.name || 'Hotel';
  const getHotelCity = (hotel: Booking['hotel']) => typeof hotel === 'string' ? '' : hotel.city || '';
  const getRoomId = (room: Booking['room']) => typeof room === 'string' ? room : room._id;
  const getRoomType = (room: Booking['room']) => typeof room === 'string' ? 'Room' : room.type || 'Room';
  const getRoomNumber = (room: Booking['room']) => typeof room === 'string' ? '' : room.roomNumber || '';
  const getUserName = (userData: Booking['user']) => typeof userData === 'string' ? 'User' : userData.name || 'User';
  const getUserEmail = (userData: Booking['user']) => typeof userData === 'string' ? '' : userData.email || '';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {user?.role === 'admin' ? 'Admin Dashboard' : 'My Bookings'}
          </h1>
          <p className="text-gray-600 mt-2">
            {user?.role === 'admin' ? 'Manage all hotels and bookings' : 'View and manage your hotel reservations'}
          </p>
        </div>

        {user?.role === 'admin' && (
          <div className="flex justify-end mb-6 space-x-4">
            <button
              onClick={() => (window.location.href = '/manage-hotel')}
              className="bg-primary-600 hover:bg-primary-700 text-black font-medium px-5 py-2 rounded-lg shadow-md"
            >
              + Add Hotel/Room
            </button>
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-600 mb-6">
              {user?.role === 'admin' ? 'No bookings have been made yet' : "You haven't made any bookings yet"}
            </p>
            <button onClick={() => window.location.href = '/'} className="btn-primary">
              {user?.role === 'admin' ? 'View Hotels' : 'Book Your First Stay'}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => {
              const isExpired = booking.status === 'pending' && booking.pendingExpiresAt && new Date(booking.pendingExpiresAt).getTime() <= now;
              return (
                <div key={booking._id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-900">{getHotelName(booking.hotel)}</h3>
                          <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(isExpired ? 'cancelled' : booking.status)}`}>
                            {getStatusIcon(isExpired ? 'cancelled' : booking.status)}
                            <span className="capitalize">{isExpired ? 'cancelled' : booking.status}</span>
                          </div>
                        </div>

                        <div className="flex items-center text-gray-600 mb-3">
                          <MapPin className="h-4 w-4 mr-1" />
                          <span className="text-sm">{getHotelCity(booking.hotel)}</span>
                        </div>

                        {user?.role === 'admin' && (
                          <div className="text-sm text-gray-600 mb-3">
                            <strong>Guest:</strong> {getUserName(booking.user)} ({getUserEmail(booking.user)})
                          </div>
                        )}

                        {booking.status === 'pending' && booking.pendingExpiresAt && !isExpired && (
                          <div className="text-sm text-yellow-600 font-semibold">
                            Expires in {formatTimer(booking.pendingExpiresAt)}
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary-600">₹{booking.totalPrice}</p>
                        <p className="text-sm text-gray-500">Total amount</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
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

                      <div className="flex items-center space-x-2">
                        <CreditCard className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="text-xs text-gray-500">Payment</p>
                          <p className={`font-semibold capitalize ${booking.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                            {booking.paymentStatus}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-gray-900">
                          {getRoomType(booking.room)} {getRoomNumber(booking.room)}
                        </p>
                        <p className="text-sm text-gray-500">
                          Booked on {booking.createdAt ? format(new Date(booking.createdAt), 'MMM dd, yyyy') : '-'}
                        </p>
                      </div>
                    </div>

                    {booking.specialRequests && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-1">Special Requests:</p>
                        <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{booking.specialRequests}</p>
                      </div>
                    )}

                    {(booking.status === 'pending' || booking.status === 'confirmed') && !isExpired && user?.role !== 'admin' && (
                      <div className="flex space-x-3">
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          className="btn-secondary text-red-600 hover:bg-red-50 border-red-200"
                        >
                          Cancel Booking
                        </button>

                        {booking.status === 'pending' && (
                          <button
                            onClick={() => handleCompletePayment(booking)}
                            className="btn-primary text-white"
                          >
                            Complete Payment
                          </button>
                        )}
                      </div>
                    )}

                    {user?.role === 'admin' && (
                      <div className="flex space-x-3 pt-4 border-t">
                        <select
                          value={booking.status}
                          onChange={async (e) => {
                            try {
                              await axios.patch(`${import.meta.env.VITE_API_URL}/bookings/${booking._id}/status`, {
                                status: e.target.value
                              });
                              loadBookings();
                            } catch (error) {
                              console.error('Error updating booking:', error);
                            }
                          }}
                          className="input-field max-w-xs"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment Modal (reuses BookingModal) */}
      {selectedBooking && (
        <BookingModal
          room={getRoomId(selectedBooking.room)}
          hotelName={getHotelName(selectedBooking.hotel)}
          checkIn={selectedBooking.checkIn}
          checkOut={selectedBooking.checkOut}
          guests={selectedBooking.guests}
          existingBooking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onSuccess={loadBookings}
        />
      )}
    </div>
  );
};

export default DashboardPage;
