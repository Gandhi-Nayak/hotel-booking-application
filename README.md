# Hotel Booking Application

A full-stack hotel booking application built with the MERN stack (MongoDB, Express, React, Node.js). Users can browse hotels, book rooms, and manage their reservations. Administrators can manage hotels and rooms through a dedicated admin interface.

## Features

### User Features
- **User Registration & Login** - Secure authentication with JWT tokens
- **Hotel Search** - Browse and search hotels by city/name
- **Hotel Details** - View hotel information, amenities, and available rooms
- **Room Booking** - Book rooms with date selection
- **User Dashboard** - View booking history and manage reservations

### Admin Features
- **Hotel Management** - Add, edit, and remove hotels
- **Room Management** - Add and manage rooms for each hotel
- **Admin Dashboard** - Overview of all bookings and hotels

### Technical Features
- **RESTful API** - Well-structured backend API
- **Protected Routes** - Authentication middleware for secured endpoints
- **Payment Integration** - Razorpay payment gateway integration
- **Input Validation** - Server-side validation using express-validator
- **Database Seeding** - Sample data population script

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Payment**: Razorpay
- **Validation**: express-validator

### Frontend
- **Framework**: React 19
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS 4
- **Routing**: React Router DOM 7
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Date Handling**: date-fns

## Project Structure

```
hotel-booking-main/
├── backend/
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   ├── models/
│   │   ├── Booking.js        # Booking model
│   │   ├── Hotel.js          # Hotel model
│   │   ├── Room.js           # Room model
│   │   └── User.js           # User model
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   ├── bookings.js       # Booking routes
│   │   ├── hotels.js         # Hotel routes
│   │   ├── payments.js       # Payment routes
│   │   └── rooms.js          # Room routes
│   ├── scripts/
│   │   └── seed.js           # Database seeding script
│   ├── package.json
│   └── server.js             # Server entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BookingModal.tsx
│   │   │   ├── HotelCard.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── RoomManager.tsx
│   │   │   └── SearchForm.tsx
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx
│   │   ├── pages/
│   │   │   ├── AdminHotelManagerPage.tsx
│   │   │   ├── BookingPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── HomePage.tsx
│   │   │   ├── HotelDetailPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   ├── types/
│   │   │   └── types.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance like MongoDB Atlas)
- npm or yarn

## Installation

### Backend Setup

1. Navigate to the backend directory:
   
```
bash
   cd backend
   
```

2. Install dependencies:
   
```
bash
   npm install
   
```

3. Create a `.env` file in the backend directory with the following variables:
   
```
env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/hotel-booking
   JWT_SECRET=your_jwt_secret_key
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   
```

4. Start the backend server:
   
```
bash
   # Development mode (with nodemon)
   npm run dev
   
   # Production mode
   npm start
   
```

### Frontend Setup

1. Navigate to the frontend directory:
   
```
bash
   cd frontend
   
```

2. Install dependencies:
   
```
bash
   npm install
   
```

3. Start the development server:
   
```
bash
   npm run dev
   
```

4. Open your browser and visit `http://localhost:5173`

## Database Seeding

To populate the database with sample data:
```
bash
cd backend
npm run seed
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get user profile (protected) |

### Hotels
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hotels` | Get all hotels |
| GET | `/api/hotels/:id` | Get hotel by ID |
| POST | `/api/hotels` | Create hotel (admin) |
| PUT | `/api/hotels/:id` | Update hotel (admin) |
| DELETE | `/api/hotels/:id` | Delete hotel (admin) |

### Rooms
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/rooms/hotel/:hotelId` | Get rooms by hotel |
| POST | `/api/rooms` | Create room (admin) |
| PUT | `/api/rooms/:id` | Update room (admin) |
| DELETE | `/api/rooms/:id` | Delete room (admin) |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bookings` | Get all bookings (admin) |
| GET | `/api/bookings/user` | Get user bookings |
| POST | `/api/bookings` | Create booking |
| PUT | `/api/bookings/:id` | Update booking |
| DELETE | `/api/bookings/:id` | Cancel booking |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment |

## User Roles

- **user**: Regular user who can browse hotels and make bookings
- **admin**: Administrator who can manage hotels, rooms, and view all bookings

## Environment Variables

### Backend (.env)
| Variable | Description |
|----------|-------------|
| PORT | Server port (default: 5000) |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | Secret key for JWT token generation |
| RAZORPAY_KEY_ID | Razorpay API key ID |
| RAZORPAY_KEY_SECRET | Razorpay API key secret |

## License

ISC License
