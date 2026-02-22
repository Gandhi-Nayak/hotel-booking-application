import express from 'express';
import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Get all hotels with filters
router.get('/', async (req, res) => {
  try {
    const { city, checkIn, checkOut, guests, minPrice, maxPrice, amenities } = req.query;
    
    const query = {};
    
    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }
    
    if (maxPrice) {
      query['priceRange.min'] = { $lte: Number(maxPrice) }; // hotel has at least one room ≤ maxPrice
    }

    if (minPrice) {
      query['priceRange.max'] = { $gte: Number(minPrice) }; // hotel has at least one room ≥ minPrice
    }
    
    if (amenities) {
      const amenityList = amenities.split(',').map(a => a.trim());
      query.amenities = { $all: amenityList }; // $all instead of $in for stricter matching
    }

    let hotels = await Hotel.find(query).sort({ rating: -1 });

    // Filter by availability if dates are provided
    if (checkIn && checkOut && guests) {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);
      
      const availableHotels = [];
      
      for (const hotel of hotels) {
        const rooms = await Room.find({ hotel: hotel._id });
        
        let hasAvailableRoom = false;
        for (const room of rooms) {
          if (room.capacity >= Number(guests)) {
            const conflictingBookings = await Booking.find({
              room: room._id,
              status: { $in: ['confirmed', 'pending'] },
              $or: [
                {
                  checkIn: { $lt: checkOutDate },
                  checkOut: { $gt: checkInDate }
                }
              ]
            });
            
            if (conflictingBookings.length === 0) {
              hasAvailableRoom = true;
              break;
            }
          }
        }
        
        if (hasAvailableRoom) {
          availableHotels.push(hotel);
        }
      }
      
      hotels = availableHotels;
    }

    res.json(hotels);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single hotel
router.get('/:id', async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    const rooms = await Room.find({ hotel: hotel._id });
    res.json({ ...hotel.toObject(), rooms });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create hotel (admin only)
router.post('/', protect, admin, async (req, res) => {
  try {
    const hotel = new Hotel(req.body);
    await hotel.save();
    res.status(201).json(hotel);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update hotel (admin only)
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    res.json(hotel);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete hotel (admin only)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const hotel = await Hotel.findByIdAndDelete(req.params.id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    // Delete associated rooms
    await Room.deleteMany({ hotel: req.params.id });
    
    res.json({ message: 'Hotel deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
