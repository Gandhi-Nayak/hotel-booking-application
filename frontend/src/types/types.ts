// types.ts
export interface Room {
  _id: string;
  hotel: string;                     // ObjectId ref
  roomNumber: string;                // required in backend
  type: "single" | "double" | "suite" | "deluxe"; // backend enum
  description: string;               // required in backend
  price: number;
  capacity: number;
  amenities?: string[];
  images?: string[];
  isAvailable?: boolean;
  createdAt?: string;
}

export interface Hotel {
  _id: string;
  name: string;
  description: string;
  city: string;
  address: string;
  images: string[];
  amenities: string[];
  rating: number;
  totalRooms: number;                // backend requires this
  priceRange: {
    min: number;
    max: number;
  };
  location?: {
    lat?: number;
    lng?: number;
  };
  createdAt?: string;
  rooms?: Room[];
}

export interface Filters {
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  minPrice: string;
  maxPrice: string;
  amenities: string[];
  [key: string]: string | number | string[];
}

export interface Booking {
  _id: string;
  user: string | { _id: string; name?: string; email?: string; phone?: string };
  hotel: string | { _id: string; name?: string; city?: string; images?: string[] };
  room: string | { _id: string; roomNumber?: string; type?: string; images?: string[] };
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  specialRequests?: string;
  pendingExpiresAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

