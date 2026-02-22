import React, { useState, useEffect } from "react";
import axios from "axios";
import SearchForm from "../components/SearchForm";
import HotelCard from "../components/HotelCard";
import { Hotel, Filters } from "../types/types";

const HomePage: React.FC = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<Filters | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = async (searchFilters?: Filters) => {
    setLoading(true);
    setError(null);

    try {
      if (!import.meta.env.VITE_API_URL) {
        throw new Error("API URL not set");
      }

      const params = new URLSearchParams();
      if (searchFilters) {
        Object.keys(searchFilters).forEach((key) => {
          const value = searchFilters[key];
          if (value !== null && value !== "") {
            params.append(key, String(value));
          }
        });
      }

      const queryString = params.toString();
      const url = `${import.meta.env.VITE_API_URL}/hotels${
        queryString ? `?${queryString}` : ""
      }`;

      const response = await axios.get<Hotel[]>(url);

      setHotels(response.data);
      setFilters(searchFilters || null);
    } catch (err) {
      console.warn("Could not fetch hotels. Backend might be down.", err);
      setHotels([]);
      setFilters(searchFilters || null);
      // setError(
      //   "⚠️ Could not load hotels. Backend might be down. Showing empty state."
      // );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (searchFilters: Filters) => {
    loadHotels(searchFilters);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Find Your Perfect Stay
            </h1>
            <p className="text-xl md:text-2xl text-primary-100">
              Discover amazing hotels around the world
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <SearchForm onSearch={handleSearch} loading={loading} />
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {filters
              ? `Search Results (${hotels.length})`
              : `Featured Hotels (${hotels.length})`}
          </h2>

          {filters && (
            <button
              onClick={() => {
                setFilters(null);
                loadHotels();
              }}
              className="btn-primary"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Error state */}
        {error && (
          <div className="text-center py-12">
            <p className="text-red-600 font-medium">{error}</p>
            <button
              onClick={() => loadHotels(filters || undefined)}
              className="btn-primary mt-4"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="card animate-pulse">
                <div className="h-48 bg-gray-300 rounded-t-xl"></div>
                <div className="p-6 space-y-3">
                  <div className="h-4 bg-gray-300 rounded"></div>
                  <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                  <div className="h-3 bg-gray-300 rounded"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  <div className="h-10 bg-gray-300 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Success or empty state */}
        {!loading && !error && hotels.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((hotel) => (
              <HotelCard key={hotel._id} hotel={hotel} />
            ))}
          </div>
        )}

        {!loading && !error && hotels.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              {filters
                ? "No hotels found matching your criteria"
                : "No hotels available"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
