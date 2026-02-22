import React, { useState, useEffect } from "react";
import { X, Calendar, Users, CreditCard } from "lucide-react";
import { format } from "date-fns";
import axios from "axios";
import { Room, Booking } from "../types/types";

interface BookingModalProps {
  room: string | Room; // 👈 can be ID or full room
  hotelName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  existingBooking?: Booking;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

const BookingModal: React.FC<BookingModalProps> = ({
  room,
  hotelName,
  checkIn,
  checkOut,
  guests,
  existingBooking,
  onClose,
  onSuccess,
}) => {
  const [roomData, setRoomData] = useState<Room | null>(
    typeof room === "string" ? null : room
  );
  const [step, setStep] = useState(existingBooking ? 2 : 1);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(
    existingBooking || null
  );
  const [specialRequests, setSpecialRequests] = useState("");
  const [timer, setTimer] = useState<number | null>(null);

  // ✅ Fetch room data if only ID provided
  useEffect(() => {
    const fetchRoom = async () => {
      if (typeof room === "string") {
        try {
          setLoading(true);
          const res = await axios.get(
            `${import.meta.env.VITE_API_URL}/rooms/${room}`
          );
          setRoomData(res.data);
        } catch (err) {
          console.error("Failed to fetch room:", err);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchRoom();
  }, [room]);

  const nights = roomData
    ? Math.ceil(
        (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  const totalPrice = roomData ? roomData.price * nights : 0;

  // Countdown for pending bookings
  useEffect(() => {
    if (!booking || booking.status !== "pending" || !booking.pendingExpiresAt)
      return;

    const endTime = new Date(booking.pendingExpiresAt).getTime();

    const interval = setInterval(() => {
      const diff = Math.max(Math.floor((endTime - Date.now()) / 1000), 0);
      setTimer(diff);

      if (diff <= 0) {
        clearInterval(interval);
        alert("Pending booking expired!");
        onClose();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [booking, onClose]);

  const handleBooking = async () => {
    if (!roomData) return;
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/bookings`,
        {
          hotel: roomData.hotel || hotelName,
          room: roomData._id,
          checkIn,
          checkOut,
          guests,
          specialRequests,
        }
      );
      setBooking(data);
      setStep(2);
    } catch (error: any) {
      console.error(error);
      alert(error.response?.data?.message || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!booking || !roomData) return;
    setLoading(true);

    try {
      // Create Razorpay order
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/payments/create-order`,
        {
          bookingId: booking._id,
          amount: totalPrice * 100, // in paise
        }
      );

      if (!data?.order) {
        alert("Unable to create payment order.");
        setLoading(false);
        return;
      }

      // Razorpay setup
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: data.order.currency,
        name: hotelName,
        description: `Booking for ${roomData.type}`,
        order_id: data.order.id,
        handler: async (response: any) => {
          try {
            const verifyRes = await axios.post(
              `${import.meta.env.VITE_API_URL}/payments/verify`,
              {
                ...response,
                bookingId: booking._id,
              }
            );

            if (verifyRes.data.success) {
              const bookingRes = await axios.patch(
                `${import.meta.env.VITE_API_URL}/bookings/${booking._id}/status`,
                {
                  status: "confirmed",
                  paymentStatus: "paid",
                }
              );

              alert("✅ Payment successful! Booking confirmed.");
              setBooking(bookingRes.data);
              onSuccess(bookingRes.data);
              onClose();
            } else {
              alert("Payment verification failed. Please try again.");
            }
          } catch (err) {
            console.error("Payment verification error:", err);
            alert("Error verifying payment.");
          }
        },
        prefill: {
          name: "Guest User",
          email: "guest@example.com",
          contact: "9999999999",
        },
        theme: {
          color: "#2563eb",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => {
        alert("❌ Payment failed or cancelled.");
      });
      rzp.open();
    } catch (error: any) {
      console.error("Payment initiation failed:", error);
      alert(error.response?.data?.message || "Payment initiation failed");
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  if (loading && !roomData) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white p-6 rounded-lg shadow-lg">Loading...</div>
      </div>
    );
  }

  if (!roomData) return null;

  return (
    <div className="fixed inset-0 modal-overlay flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-lg">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {step === 1 ? "Book Your Stay" : "Payment Details"}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* ✅ Step 1: Booking Form */}
          {step === 1 ? (
            <>
              <div className="space-y-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {hotelName}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {roomData.type}
                    {roomData.roomNumber ? ` - ${roomData.roomNumber}` : ""}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Check-in</p>
                      <p className="font-semibold">
                        {format(new Date(checkIn), "MMM dd")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Check-out</p>
                      <p className="font-semibold">
                        {format(new Date(checkOut), "MMM dd")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span className="font-semibold">
                    {guests} Guest{guests > 1 ? "s" : ""}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="input-field resize-none h-20"
                    placeholder="Any special requirements..."
                  />
                </div>

                <div className="bg-primary-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span>
                      Room rate (₹{roomData.price} × {nights} nights)
                    </span>
                    <span>₹{totalPrice}</span>
                  </div>
                  <div className="flex justify-between items-center font-bold text-lg">
                    <span>Total</span>
                    <span className="text-primary-600">₹{totalPrice}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleBooking}
                disabled={loading}
                className="btn-primary w-full py-3"
              >
                {loading ? "Processing..." : "Continue to Payment"}
              </button>
            </>
          ) : (
            <>
              {/* ✅ Step 2: Payment */}
              {booking && booking.status === "pending" && timer !== null && (
                <div className="mb-4 text-center text-red-500 font-semibold">
                  Complete payment within {formatTimer(timer)}
                </div>
              )}

              <div className="bg-primary-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span>Total Amount</span>
                  <span className="text-xl font-bold text-primary-600">
                    ₹{totalPrice}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handlePayment}
                  disabled={loading}
                  className="btn-primary w-full py-3 flex items-center justify-center space-x-2"
                >
                  <CreditCard className="h-5 w-5" />
                  <span>{loading ? "Processing..." : "Pay with Razorpay"}</span>
                </button>

                <button
                  onClick={() => setStep(1)}
                  className="btn-secondary w-full py-3"
                >
                  Back to Booking
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
