import React, { useEffect, useState } from "react";
import axios from "axios";
import { PlusCircle, Trash2, Loader2, Save, X, Pencil } from "lucide-react";
import { Room } from "../types/types";

interface RoomManagerProps {
  hotelId: string;
}

const RoomManager: React.FC<RoomManagerProps> = ({ hotelId }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  const [roomForm, setRoomForm] = useState({
    roomNumber: "",
    type: "single" as Room["type"],
    capacity: 1,
    price: 0,
    amenities: "",
    description: "",
  });

  // 🔹 Load only this hotel's rooms
  const loadRooms = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/rooms?hotel=${hotelId}`
      );
      setRooms(res.data);
    } catch (err) {
      console.error("Failed to load rooms:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hotelId) loadRooms();
  }, [hotelId]);

  // 🔹 Reset form
  const resetForm = () => {
    setRoomForm({
      roomNumber: "",
      type: "single",
      capacity: 1,
      price: 0,
      amenities: "",
      description: "",
    });
    setEditingRoom(null);
  };

  // 🔹 Add room for this hotel
  const handleAddRoom = async () => {
    if (!roomForm.roomNumber.trim()) return alert("Room number required");
    setAdding(true);
    try {
      const payload = {
        hotel: hotelId,
        roomNumber: roomForm.roomNumber,
        type: roomForm.type,
        capacity: Number(roomForm.capacity),
        price: Number(roomForm.price),
        amenities: roomForm.amenities
          ? roomForm.amenities.split(",").map((a) => a.trim())
          : [],
        description: roomForm.description,
      };
      await axios.post(`${import.meta.env.VITE_API_URL}/rooms`, payload);
      resetForm();
      await loadRooms();
    } catch (err) {
      console.error("Failed to add room:", err);
      alert("Failed to add room");
    } finally {
      setAdding(false);
    }
  };

  // 🔹 Update room
  const handleUpdateRoom = async () => {
    if (!editingRoom) return;
    setUpdating(true);
    try {
      const payload = {
        roomNumber: roomForm.roomNumber,
        type: roomForm.type,
        capacity: Number(roomForm.capacity),
        price: Number(roomForm.price),
        amenities: roomForm.amenities
          ? roomForm.amenities.split(",").map((a) => a.trim())
          : [],
        description: roomForm.description,
      };
      await axios.put(
        `${import.meta.env.VITE_API_URL}/rooms/${editingRoom._id}`,
        payload
      );
      resetForm();
      await loadRooms();
    } catch (err) {
      console.error("Failed to update room:", err);
      alert("Failed to update room");
    } finally {
      setUpdating(false);
    }
  };

  // 🔹 Delete room
  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm("Delete this room?")) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/rooms/${roomId}`);
      await loadRooms();
    } catch (err) {
      console.error("Failed to delete room:", err);
      alert("Failed to delete room");
    }
  };

  // 🔹 Load data into form for editing
  const startEdit = (room: Room) => {
    setEditingRoom(room);
    setRoomForm({
      roomNumber: room.roomNumber,
      type: room.type,
      capacity: room.capacity,
      price: room.price,
      amenities: room.amenities?.join(", ") || "",
      description: room.description || "",
    });
  };

  if (loading) return <p className="text-gray-500">Loading rooms...</p>;

  return (
    <div>
      {/* Add / Update Room */}
      <div className="bg-gray-50 p-4 rounded-lg mb-4">
        <h4 className="font-semibold text-gray-800 mb-3">
          {editingRoom ? "Edit Room" : "Add Room"}
        </h4>

        <div className="grid grid-cols-2 gap-3">
          <input
            placeholder="Room Number"
            value={roomForm.roomNumber}
            onChange={(e) =>
              setRoomForm({ ...roomForm, roomNumber: e.target.value })
            }
            className="input-field"
          />
          <select
            value={roomForm.type}
            onChange={(e) =>
              setRoomForm({ ...roomForm, type: e.target.value as Room["type"] })
            }
            className="input-field"
          >
            <option value="single">Single</option>
            <option value="double">Double</option>
            <option value="suite">Suite</option>
            <option value="deluxe">Deluxe</option>
          </select>
          <input
            type="number"
            placeholder="Capacity"
            value={roomForm.capacity}
            onChange={(e) =>
              setRoomForm({ ...roomForm, capacity: Number(e.target.value) })
            }
            className="input-field"
          />
          <input
            type="number"
            placeholder="Price"
            value={roomForm.price}
            onChange={(e) =>
              setRoomForm({ ...roomForm, price: Number(e.target.value) })
            }
            className="input-field"
          />
          <input
            placeholder="Amenities (comma separated)"
            value={roomForm.amenities}
            onChange={(e) =>
              setRoomForm({ ...roomForm, amenities: e.target.value })
            }
            className="input-field col-span-2"
          />
          <textarea
            placeholder="Description"
            value={roomForm.description}
            onChange={(e) =>
              setRoomForm({ ...roomForm, description: e.target.value })
            }
            className="input-field col-span-2"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-3">
          <button
            onClick={editingRoom ? handleUpdateRoom : handleAddRoom}
            disabled={adding || updating}
            className={`${
              editingRoom
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-green-600 hover:bg-green-700"
            } text-white px-5 py-2 rounded-lg flex items-center justify-center gap-2`}
          >
            {editingRoom ? (
              updating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Updating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> Update Room
                </>
              )
            ) : adding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Adding...
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4" /> Add Room
              </>
            )}
          </button>

          {editingRoom && (
            <button
              onClick={resetForm}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-5 py-2 rounded-lg flex items-center gap-2"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
          )}
        </div>
      </div>

      {/* Room List */}
      {rooms.length === 0 ? (
        <p className="text-gray-500 italic">No rooms yet.</p>
      ) : (
        <div className="space-y-2">
          {rooms.map((room) => (
            <div
              key={room._id}
              className="flex justify-between items-center border rounded-lg px-4 py-3 bg-white"
            >
              <div>
                <p className="font-medium text-gray-800">
                  {room.type} • #{room.roomNumber}
                </p>
                <p className="text-sm text-gray-600">
                  ₹{room.price} • {room.capacity} guests
                </p>
                <p className="text-xs text-gray-500">
                  {room.amenities?.join(", ")}
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => startEdit(room)}
                  className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <Pencil className="h-4 w-4" /> Edit
                </button>
                <button
                  onClick={() => handleDeleteRoom(room._id)}
                  className="text-red-600 hover:text-red-800 flex items-center gap-1"
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RoomManager;
