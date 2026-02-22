import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Trash2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Pencil,
  X,
  Save,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { Hotel } from "../types/types";
import RoomManager from "../components/RoomManager";

const AdminHotelManagerPage: React.FC = () => {
  const { user } = useAuth();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [expandedHotel, setExpandedHotel] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingHotel, setAddingHotel] = useState(false);

  // 🟢 New states for editing
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [updating, setUpdating] = useState(false);

  const [hotelForm, setHotelForm] = useState({
    name: "",
    description: "",
    city: "",
    address: "",
    images: "",
    amenities: "",
    totalRooms: 1,
    priceMin: 0,
    priceMax: 0,
    rating: 4,
  });

  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/hotels`);
      setHotels(res.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load hotels");
    } finally {
      setLoading(false);
    }
  };

  // ADD HOTEL (unchanged)
  const handleAddHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingHotel(true);
    try {
      const payload = {
        name: hotelForm.name,
        description: hotelForm.description,
        city: hotelForm.city,
        address: hotelForm.address,
        images: hotelForm.images.split(",").map((url) => url.trim()),
        amenities: hotelForm.amenities.split(",").map((a) => a.trim()),
        totalRooms: Number(hotelForm.totalRooms),
        priceRange: {
          min: Number(hotelForm.priceMin),
          max: Number(hotelForm.priceMax),
        },
        rating: Number(hotelForm.rating),
      };

      await axios.post(`${import.meta.env.VITE_API_URL}/hotels`, payload);
      resetForm();
      loadHotels();
    } catch (error) {
      console.error(error);
      alert("Failed to add hotel");
    } finally {
      setAddingHotel(false);
    }
  };

  const resetForm = () => {
    setHotelForm({
      name: "",
      description: "",
      city: "",
      address: "",
      images: "",
      amenities: "",
      totalRooms: 1,
      priceMin: 0,
      priceMax: 0,
      rating: 4,
    });
  };

  // 🟠 UPDATE HOTEL
  const handleUpdateHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHotel) return;
    setUpdating(true);

    try {
      const payload = {
        ...hotelForm,
        images: hotelForm.images.split(",").map((url) => url.trim()),
        amenities: hotelForm.amenities.split(",").map((a) => a.trim()),
        totalRooms: Number(hotelForm.totalRooms),
        priceRange: {
          min: Number(hotelForm.priceMin),
          max: Number(hotelForm.priceMax),
        },
        rating: Number(hotelForm.rating),
      };

      await axios.put(
        `${import.meta.env.VITE_API_URL}/hotels/${editingHotel._id}`,
        payload
      );

      setEditingHotel(null);
      resetForm();
      loadHotels();
    } catch (error) {
      console.error(error);
      alert("Failed to update hotel");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteHotel = async (id: string) => {
    if (!confirm("Delete this hotel (and all its rooms)?")) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/hotels/${id}`);
      loadHotels();
    } catch {
      alert("Failed to delete hotel");
    }
  };

  // 🟢 Populate form for editing
  const startEdit = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setHotelForm({
      name: hotel.name,
      description: hotel.description,
      city: hotel.city,
      address: hotel.address,
      images: hotel.images.join(", "),
      amenities: hotel.amenities.join(", "),
      totalRooms: hotel.totalRooms,
      priceMin: hotel.priceRange.min,
      priceMax: hotel.priceRange.max,
      rating: hotel.rating,
    });
  };

  // 🟢 Cancel editing
  const cancelEdit = () => {
    setEditingHotel(null);
    resetForm();
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="flex justify-center items-center h-screen text-gray-700">
        You do not have permission to access this page.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-8 text-gray-900">
          Hotel & Room Management
        </h1>

        {/* 🟢 Add or Edit Hotel Form */}
        <form
          onSubmit={editingHotel ? handleUpdateHotel : handleAddHotel}
          className="bg-gray-100 p-6 rounded-xl mb-10"
        >
          <h2 className="text-xl font-semibold mb-4">
            {editingHotel ? `Edit Hotel: ${editingHotel.name}` : "Add New Hotel"}
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <input
                placeholder="Hotel Name"
                value={hotelForm.name}
                onChange={(e) =>
                setHotelForm({ ...hotelForm, name: e.target.value })
                }
                className="input-field"
                required
            />
            <input
                placeholder="City"
                value={hotelForm.city}
                onChange={(e) =>
                setHotelForm({ ...hotelForm, city: e.target.value })
                }
                className="input-field"
                required
            />
            <input
                placeholder="Address"
                value={hotelForm.address}
                onChange={(e) =>
                setHotelForm({ ...hotelForm, address: e.target.value })
                }
                className="input-field col-span-2"
                required
            />
            <input
                placeholder="Image URLs (comma separated)"
                value={hotelForm.images}
                onChange={(e) =>
                setHotelForm({ ...hotelForm, images: e.target.value })
                }
                className="input-field col-span-2"
                required
            />
            <input
                placeholder="Amenities (comma separated)"
                value={hotelForm.amenities}
                onChange={(e) =>
                setHotelForm({ ...hotelForm, amenities: e.target.value })
                }
                className="input-field col-span-2"
            />
            <input
                placeholder="Total Rooms"
                type="number"
                value={hotelForm.totalRooms}
                onChange={(e) =>
                setHotelForm({
                    ...hotelForm,
                    totalRooms: Number(e.target.value),
                })
                }
                className="input-field"
                required
            />
            <div className="flex gap-2">
                <input
                placeholder="Min Price"
                type="number"
                value={hotelForm.priceMin}
                onChange={(e) =>
                    setHotelForm({
                    ...hotelForm,
                    priceMin: Number(e.target.value),
                    })
                }
                className="input-field w-1/2"
                />
                <input
                placeholder="Max Price"
                type="number"
                value={hotelForm.priceMax}
                onChange={(e) =>
                    setHotelForm({
                    ...hotelForm,
                    priceMax: Number(e.target.value),
                    })
                }
                className="input-field w-1/2"
                />
            </div>
            <textarea
                placeholder="Description"
                value={hotelForm.description}
                onChange={(e) =>
                setHotelForm({ ...hotelForm, description: e.target.value })
                }
                className="input-field col-span-2 h-24"
                required
            />
          </div>


          <div className="flex gap-3 mt-4">
            <button
              type="submit"
              disabled={addingHotel || updating}
              className={`${
                editingHotel
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-green-600 hover:bg-green-700"
              } text-white font-semibold px-6 py-2 rounded-lg`}
            >
              {editingHotel ? ( 
                <>
                  <Save className="h-4 w-4" />
                  {updating ? "Updating..." : "Update Hotel"}
                </>
                ) : addingHotel
                ? "Adding..."
                : "Add Hotel"}
            </button>

            {editingHotel && (
              <button
                type="button"
                onClick={cancelEdit}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold px-6 py-2 rounded-lg flex items-center gap-1"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
            )}
          </div>
        </form>

        {/* Hotel List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 text-primary-600 animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {hotels.map((hotel) => (
              <div
                key={hotel._id}
                className="border rounded-xl shadow-sm p-6 bg-white"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold">{hotel.name}</h3>
                    <p className="text-gray-600 text-sm">
                      {hotel.city} • {hotel.address}
                    </p>
                    <p className="text-gray-700 text-sm">
                      Rooms: {hotel.totalRooms} | ₹{hotel.priceRange.min}–₹
                      {hotel.priceRange.max}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => startEdit(hotel)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg flex items-center gap-1"
                    >
                      <Pencil className="h-4 w-4" /> Edit
                    </button>

                    <button
                      onClick={() => handleDeleteHotel(hotel._id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg flex items-center gap-1"
                    >
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>

                    <button
                      onClick={() =>
                        setExpandedHotel(
                          expandedHotel === hotel._id ? null : hotel._id
                        )
                      }
                      className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1 rounded-lg flex items-center gap-1"
                    >
                      {expandedHotel === hotel._id ? (
                        <>
                          <ChevronUp className="h-4 w-4" /> Hide Rooms
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" /> Manage Rooms
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {expandedHotel === hotel._id && (
                  <div className="mt-4 border-t pt-4 space-y-4">
                    <RoomManager hotelId={hotel._id} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminHotelManagerPage;
