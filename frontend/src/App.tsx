// import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import HotelDetailPage from './pages/HotelDetailPage';
import BookingPage from './pages/BookingPage';
import DashboardPage from './pages/DashboardPage';
import AdminHotelManagerPage from './pages/AdminHotelManagerPage';
// import AddHotelPage from './pages/AddHotelPage';
// import RemoveHotelPage from './pages/RemoveHotelPage';
// import AddRoomPage from './pages/AddRoomPage';
// import RemoveRoomPage from './pages/RemoveRoomPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/hotels/:id" element={<HotelDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/booking/:id" element={
              <ProtectedRoute>
                <BookingPage />
              </ProtectedRoute>
             } /> 
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } />
            <Route path="/manage-hotel" element={
              <ProtectedRoute>
                <AdminHotelManagerPage />
              </ProtectedRoute>
            } />
            {/* <Route path="/add-hotel" element={
              <ProtectedRoute>
                <AddHotelPage />
              </ProtectedRoute>
            } />
            <Route path="/remove-hotel" element={
              <ProtectedRoute>
                <RemoveHotelPage />
              </ProtectedRoute>
            } />
            <Route path="/add-room" element={
              <ProtectedRoute>
                <AddRoomPage />
              </ProtectedRoute>
            } />
            <Route path="/remove-room" element={
              <ProtectedRoute>
                <RemoveRoomPage />
              </ProtectedRoute>
            } /> */}
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;