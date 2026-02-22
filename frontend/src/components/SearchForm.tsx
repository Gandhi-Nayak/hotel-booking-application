import React, { useState } from 'react';
import { Search, MapPin, Calendar, Users } from 'lucide-react';
import { format } from 'date-fns';
import { Filters } from '../types/types';

interface SearchFormProps {
  onSearch: (filters: Filters) => void;
  loading?: boolean;
}

const SearchForm: React.FC<SearchFormProps> = ({ onSearch, loading = false }) => {
  const [filters, setFilters] = useState<Filters>({
    city: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
    minPrice: '',
    maxPrice: '',
    amenities: [],
  });

  const today = format(new Date(), 'yyyy-MM-dd');
  const tomorrow = format(new Date(Date.now() + 24 * 60 * 60 * 1000), 'yyyy-MM-dd');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ ...filters, minPrice: filters.minPrice || '', maxPrice: filters.maxPrice || '' });
  };

  const handleDateChange = (field: 'checkIn' | 'checkOut', value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-6">
      {/* Inputs grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* City */}
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Where to?"
            value={filters.city}
            onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
            className="input-field pl-10"
          />
        </div>

        {/* Check-in */}
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="date"
            value={filters.checkIn}
            min={today}
            onChange={(e) => handleDateChange('checkIn', e.target.value)}
            className="input-field pl-10"
          />
        </div>

        {/* Check-out */}
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="date"
            value={filters.checkOut}
            min={filters.checkIn || tomorrow}
            onChange={(e) => handleDateChange('checkOut', e.target.value)}
            className="input-field pl-10"
          />
        </div>

        {/* Guests */}
        <div className="relative">
          <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <select
            value={filters.guests}
            onChange={(e) => setFilters(prev => ({ ...prev, guests: Number(e.target.value) }))}
            className="input-field pl-10"
          >
            {[1, 2, 3, 4, 5, 6].map(num => (
              <option key={num} value={num}>
                {num} Guest{num > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Price filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block mb-1">Min Price</label>
          <input
            type="number"
            placeholder="Min price per night"
            value={filters.minPrice || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
            className="input-field"
          />
        </div>

        <div>
          <label className="block mb-1">Max Price</label>
          <input
            type="number"
            placeholder="Max price per night"
            value={filters.maxPrice || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
            className="input-field"
          />
        </div>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full flex items-center justify-center space-x-2 py-3"
      >
        <Search className="h-5 w-5" stroke="currentColor" />
        <span>{loading ? 'Searching...' : 'Search Hotels'}</span>
      </button>
    </form>
  );
};

export default SearchForm;
