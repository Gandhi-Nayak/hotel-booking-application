import express from 'express';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Helper: Cancel expired pending bookings
const cancelExpiredBookings = async () => {
  const now = new Date();
  await Booking.updateMany(
    { status: 'pending', pendingExpiresAt: { $lt: now } },
    { status: 'cancelled', paymentStatus: 'failed' }
  );
};

// =======================
// Get all bookings (admin)
// =======================
router.get('/', protect, admin, async (req, res) => {
  try {
    await cancelExpiredBookings();

    const bookings = await Booking.find()
      .populate('user', 'name email phone')
      .populate('hotel', 'name city')
      .populate('room', 'roomNumber type')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// Get user bookings
// =======================
router.get('/my', protect, async (req, res) => {
  try {
    await cancelExpiredBookings();

    const bookings = await Booking.find({ user: req.user._id })
      .populate('hotel', 'name city images')
      .populate('room', 'roomNumber type images')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// Create booking (pending)
// =======================
router.post('/', protect, async (req, res) => {
  try {
    const { hotel, room, checkIn, checkOut, guests, specialRequests } = req.body;

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (checkInDate >= checkOutDate) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    await cancelExpiredBookings();

    // Check room availability (block both confirmed and pending)
    const conflictingBookings = await Booking.find({
      room,
      status: { $in: ['confirmed', 'pending'] },
      $or: [
        { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } }
      ]
    });

    if (conflictingBookings.length > 0) {
      return res.status(400).json({ message: 'Room is not available for selected dates' });
    }

    const roomData = await Room.findById(room);
    if (!roomData) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (guests > roomData.capacity) {
      return res.status(400).json({ message: 'Room capacity exceeded' });
    }

    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const totalPrice = roomData.price * nights;

    const booking = new Booking({
      user: req.user._id,
      hotel,
      room,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
      totalPrice,
      specialRequests,
      status: 'pending',
      paymentStatus: 'pending',
      pendingExpiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 mins from creation
    });

    await booking.save();
    await booking.populate('hotel', 'name city images');
    await booking.populate('room', 'roomNumber type images');

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// Update booking status (confirm payment or admin change)
// =======================
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Only booking owner or admin
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Check if pending booking expired
    if (booking.status === 'pending' && booking.pendingExpiresAt && new Date() > new Date(booking.pendingExpiresAt)) {
      booking.status = 'cancelled';
      booking.paymentStatus = 'failed';
      await booking.save();
      return res.status(400).json({ message: 'Pending booking has expired' });
    }

    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;

    // If confirming payment, ensure status updates
    if (status === 'confirmed') booking.paymentStatus = 'paid';
    if (status === 'cancelled') {
      if (booking.paymentStatus === 'paid') {
        booking.paymentStatus = 'refunded';
      } else if (booking.paymentStatus === 'pending') {
        booking.paymentStatus = 'failed';
      }
    }

    await booking.save();

    await booking.populate('hotel', 'name city images');
    await booking.populate('room', 'roomNumber type images');

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// Get single booking
// =======================
router.get('/:id', protect, async (req, res) => {
  try {
    await cancelExpiredBookings();

    const booking = await Booking.findById(req.params.id)
      .populate('hotel', 'name city address images amenities')
      .populate('room', 'roomNumber type images amenities description')
      .populate('user', 'name email phone');

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Only owner or admin
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
