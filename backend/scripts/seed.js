// scripts/seedData.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Hotel.deleteMany({}),
      Room.deleteMany({}),
      Booking.deleteMany({})
    ]);
    console.log('🧹 Cleared old data');

    // Create demo users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@test.com',
      password: '123456',
      role: 'admin',
      phone: '+1234567890',
    });

    const user = await User.create({
      name: 'John Doe',
      email: 'user@test.com',
      password: '123456',
      role: 'user',
      phone: '+0987654321',
    });

    console.log('👤 Users created');

    // Demo hotels
    const hotelTemplates = [
      {
        name: 'Grand Plaza Hotel',
        description: 'Luxury hotel in the heart of the city with premium amenities and exceptional service.',
        city: 'New York',
        address: '123 Broadway, New York, NY 10001',
        images: [
          'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
          'https://images.pexels.com/photos/2034335/pexels-photo-2034335.jpeg',
        ],
        amenities: ['Free WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Room Service'],
        rating: 4.8,
        totalRooms: 50,
        priceRange: { min: 2000, max: 6000 },
      },
      {
        name: 'Ocean View Resort',
        description: 'Beautiful beachfront resort with stunning ocean views and world-class facilities.',
        city: 'Miami',
        address: '456 Ocean Drive, Miami, FL 33139',
        images: [
          'https://images.pexels.com/photos/1001965/pexels-photo-1001965.jpeg',
          'https://images.pexels.com/photos/2549018/pexels-photo-2549018.jpeg',
        ],
        amenities: ['Beach Access', 'Pool', 'Restaurant', 'Bar', 'Free WiFi', 'Parking'],
        rating: 4.6,
        totalRooms: 75,
        priceRange: { min: 1500, max: 5500 },
      },
      {
        name: 'Mountain Lodge',
        description: 'Cozy mountain lodge perfect for a peaceful getaway surrounded by nature.',
        city: 'Denver',
        address: '789 Mountain Rd, Denver, CO 80202',
        images: [
          'https://images.pexels.com/photos/271639/pexels-photo-271639.jpeg',
          'https://images.pexels.com/photos/2134775/pexels-photo-2134775.jpeg',
        ],
        amenities: ['Fireplace', 'Hiking Trails', 'Restaurant', 'Free WiFi', 'Parking'],
        rating: 4.4,
        totalRooms: 30,
        priceRange: { min: 1200, max: 5200 },
      },
      {
        name: 'City Center Inn',
        description: 'Affordable and comfortable stay in the middle of downtown.',
        city: 'Chicago',
        address: '321 State St, Chicago, IL 60601',
        images: [
          'https://images.pexels.com/photos/338504/pexels-photo-338504.jpeg',
          'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
        ],
        amenities: ['Free WiFi', 'Breakfast Included', '24/7 Reception'],
        rating: 4.2,
        totalRooms: 40,
        priceRange: { min: 900, max: 4900},
      },
      {
        name: 'Lakeview Retreat',
        description: 'Peaceful retreat by the lake, ideal for relaxation.',
        city: 'Seattle',
        address: '987 Lake Rd, Seattle, WA 98101',
        images: [
          'https://images.pexels.com/photos/271639/pexels-photo-271639.jpeg',
          'https://images.pexels.com/photos/1001965/pexels-photo-1001965.jpeg',
        ],
        amenities: ['Lake Access', 'Free Parking', 'Pet Friendly', 'WiFi'],
        rating: 4.7,
        totalRooms: 25,
        priceRange: { min: 1300, max: 5300 },
      }
    ];

    const hotels = await Hotel.create(hotelTemplates);
    console.log(`🏨 Hotels created: ${hotels.length}`);

    // Create rooms
    const rooms = [];
    const roomTypes = ['single', 'double', 'suite', 'deluxe'];
    const roomPrices = { single: 1000, double: 2000, suite: 3000, deluxe: 4000 };
    const roomCapacities = { single: 1, double: 2, suite: 4, deluxe: 3 };

    for (const hotel of hotels) {
      for (let i = 0; i < 15; i++) { // 15 rooms per hotel
        const type = roomTypes[Math.floor(Math.random() * roomTypes.length)];
        rooms.push({
          hotel: hotel._id,
          roomNumber: `${hotel.name.substring(0, 2).toUpperCase()}-${i + 101}`,
          type,
          capacity: roomCapacities[type],
          price: hotel.priceRange.min + roomPrices[type],
          amenities: ['Air Conditioning', 'TV', 'Mini Bar', 'Safe', 'Balcony'],
          images: [
            'https://images.pexels.com/photos/271618/pexels-photo-271618.jpeg',
            'https://images.pexels.com/photos/2029667/pexels-photo-2029667.jpeg',
          ],
          description: `Comfortable ${type} room at ${hotel.name}.`,
          isAvailable: true,
        });
      }
    }

    const createdRooms = await Room.create(rooms);
    console.log(`Rooms created: ${createdRooms.length}`);

    // Sample bookings
    const sampleBookings = [
      {
        user: user._id,
        hotel: hotels[0]._id,
        room: createdRooms[0]._id,
        checkIn: new Date('2024-11-01'),
        checkOut: new Date('2024-11-05'),
        guests: 2,
        totalPrice: 8000,
        status: 'confirmed',
        paymentStatus: 'paid',
      },
      {
        user: user._id,
        hotel: hotels[2]._id,
        room: createdRooms[25]._id,
        checkIn: new Date('2024-12-15'),
        checkOut: new Date('2024-12-20'),
        guests: 3,
        totalPrice: 12000,
        status: 'pending',
        paymentStatus: 'pending',
      },
      {
        user: admin._id,
        hotel: hotels[3]._id,
        room: createdRooms[40]._id,
        checkIn: new Date('2025-01-05'),
        checkOut: new Date('2025-01-10'),
        guests: 1,
        totalPrice: 6000,
        status: 'cancelled',
        paymentStatus: 'refunded',
      },
    ];

    await Booking.create(sampleBookings);
    console.log(`Bookings created: ${sampleBookings.length}`);

    console.log('\n=== 🌱 Seed Data Summary ===');
    console.log('Demo Accounts:');
    console.log('Admin: admin@test.com / 123456');
    console.log('User:  user@test.com / 123456');
    console.log(`Hotels: ${hotels.length}`);
    console.log(`Rooms: ${createdRooms.length}`);
    console.log(`Bookings: ${sampleBookings.length}`);
    console.log('============================\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
