'use client';

import { useState, useEffect } from 'react';
import { getMedicines } from '@/app/actions/medicine';
import { saveMedicine, unsaveMedicine, getSavedStatusForMedicines } from '@/app/actions/saved-medicine';
import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

// Type for JSON values that can be stored in composition
// type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

interface FetchedMedicine {
  id: string;
  brandName: string;
  genericName: string | null;
  manufacturer: string;
  activeIngredients: string[];
  dosage: string;
  minPrice: number;
  maxPrice: number;
  imageUrl: string;
  isGeneric: boolean;
  bioequivalence: boolean | null;
  isVerified: boolean;
  form: string | null;
  packSize: string | null;
  usage: string | null;
  indications: string[];
  contraindications: string[];
  warnings: string[];
  storageInstructions: string | null;
  expiryDate: Date | null;
  mrp: number | null;
  imprintCode: string | null;
  imageQualityScore: number | null;
  composition?: unknown;
  doctor: {
    user: {
      profile: {
        fullName: string;
      } | null;
    };
  };
  createdAt: Date;
}

interface Medicine extends Omit<FetchedMedicine, 'createdAt' | 'expiryDate'> {
  createdAt: string;
  expiryDate: string | null;
}

interface Notification {
  type: 'success' | 'error';
  message: string;
}

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    search: '',
    type: 'all',
    verified: 'all',
    sort: 'date',
  });
  const [savedStatus, setSavedStatus] = useState<Record<string, boolean>>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);
    };

    getUser();
  }, [supabase.auth]);

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const { success, medicines: fetchedMedicines, error } = await getMedicines();
        if (success && fetchedMedicines) {
          // Convert Date objects to strings and handle composition
          const formattedMedicines = (fetchedMedicines as unknown as FetchedMedicine[]).map(m => ({
            ...m,
            createdAt: m.createdAt.toString(),
            expiryDate: m.expiryDate ? m.expiryDate.toString() : null,
            composition: m.composition || null
          })) as Medicine[];
          
          setMedicines(formattedMedicines);
          // Get saved status for all medicines if user is logged in
          if (userId) {
            const statusMap = await getSavedStatusForMedicines(
              formattedMedicines.map(m => m.id),
              userId
            );
            setSavedStatus(statusMap);
          }
        } else {
          setError(error || 'Failed to fetch medicines');
        }
      } catch {
        setError('An error occurred while fetching medicines');
      } finally {
        setLoading(false);
      }
    };

    fetchMedicines();
  }, [userId]);

  const handleSaveMedicine = async (medicineId: string) => {
    if (!userId) {
      router.push('/login');
      return;
    }

    try {
      const isSaved = savedStatus[medicineId];
      let result;

      if (isSaved) {
        result = await unsaveMedicine(medicineId, userId);
      } else {
        result = await saveMedicine(medicineId, userId);
      }

      if (result.success) {
        setSavedStatus(prev => ({
          ...prev,
          [medicineId]: !isSaved
        }));
        setNotification({
          type: 'success',
          message: isSaved ? 'Medicine unsaved successfully' : 'Medicine saved successfully'
        });
      } else {
        console.error('Save/unsave failed:', result.error);
        setNotification({
          type: 'error',
          message: result.error || 'Failed to update save status'
        });
      }
    } catch (error) {
      console.error('Error toggling save status:', error);
      setNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'An error occurred while updating save status'
      });
    }
  };

  // Auto-hide notification after 3 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const filteredMedicines = medicines
    .filter(medicine => {
      const matchesSearch = filters.search === '' ||
        medicine.brandName.toLowerCase().includes(filters.search.toLowerCase()) ||
        (medicine.genericName && medicine.genericName.toLowerCase().includes(filters.search.toLowerCase())) ||
        medicine.manufacturer.toLowerCase().includes(filters.search.toLowerCase());

      const matchesType = filters.type === 'all' ||
        (filters.type === 'generic' && medicine.isGeneric) ||
        (filters.type === 'branded' && !medicine.isGeneric);

      const matchesVerified = filters.verified === 'all' ||
        (filters.verified === 'verified' && medicine.isVerified) ||
        (filters.verified === 'pending' && !medicine.isVerified);

      return matchesSearch && matchesType && matchesVerified;
    })
    .sort((a, b) => {
      if (filters.sort === 'price') {
        return a.minPrice - b.minPrice;
      }
      return 0; // Default sort by date (already sorted by server)
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg shadow-md">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50">
          <div
            className={`${
              notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
            } text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2`}
          >
            <span>{notification.message}</span>
            <button
              onClick={() => setNotification(null)}
              className="text-white hover:text-gray-200"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="w-full md:w-64 space-y-4">
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-xl font-bold mb-6 text-black">Filters</h2>
              
              <div className="space-y-6">
                <div>
                  <label htmlFor="search" className="block text-sm font-semibold text-black mb-2">
                    Search Medicines
                  </label>
                  <input
                    type="text"
                    id="search"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="mt-1 block text-black w-full rounded-lg border-black shadow-sm focus:border-black focus:ring-black bg-white"
                    placeholder="Search medicines..."
                  />
                </div>

                <div>
                  <label htmlFor="type" className="block text-sm font-semibold text-black mb-2">
                    Medicine Type
                  </label>
                  <select
                    id="type"
                    value={filters.type}
                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    className="mt-1 block text-black w-full rounded-lg border-black shadow-sm focus:border-black focus:ring-black bg-white"
                  >
                    <option value="all">All Types</option>
                    <option value="generic">Generic</option>
                    <option value="branded">Branded</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="verified" className="block text-sm font-semibold text-black mb-2">
                    Verification Status
                  </label>
                  <select
                    id="verified"
                    value={filters.verified}
                    onChange={(e) => setFilters({ ...filters, verified: e.target.value })}
                    className="mt-1 block text-black w-full rounded-lg border-black shadow-sm focus:border-black focus:ring-black bg-white"
                  >
                    <option value="all">All Statuses</option>
                    <option value="verified">Verified</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sort" className="block text-sm font-semibold text-black mb-2">
                    Sort By
                  </label>
                  <select
                    id="sort"
                    value={filters.sort}
                    onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                    className="mt-1 block text-black w-full rounded-lg border-black shadow-sm focus:border-black focus:ring-black bg-white"
                  >
                    <option value="date">Date Added</option>
                    <option value="price">Price (Low to High)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Medicines Grid */}
          <div className="flex-1">
            {filteredMedicines.length === 0 ? (
              <div className="bg-white p-8 rounded-xl shadow-lg text-center border border-gray-100">
                <p className="text-black">No medicines found matching your criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMedicines.map((medicine) => (
                  <div
                    key={medicine.id}
                    className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100 transform hover:-translate-y-1"
                  >
                    <div className="relative h-48 bg-gray-50">
                      <Image
                        src={medicine.imageUrl}
                        alt={medicine.brandName}
                        fill
                        className="object-contain p-4"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xl font-bold text-black">
                          {medicine.brandName}
                        </h3>
                        <div className="flex space-x-2">
                          {medicine.isGeneric && (
                            <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full">
                              Generic
                            </span>
                          )}
                          {medicine.bioequivalence && (
                            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
                              Bioequivalent
                            </span>
                          )}
                        </div>
                      </div>
                      {medicine.genericName && (
                        <p className="text-sm text-black mb-2">
                          {medicine.genericName}
                        </p>
                      )}
                      <p className="text-sm text-black mb-2">
                        {medicine.manufacturer}
                      </p>
                      <p className="text-sm font-medium text-gray-900 mb-4">
                        ₹{medicine.minPrice} - ₹{medicine.maxPrice}
                      </p>
                      <Link
                        href={`/medicines/${medicine.id}`}
                        className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300"
                      >
                        View Details
                      </Link>
                    </div>
                    <div className="p-4 border-t">
                      <button
                        onClick={() => handleSaveMedicine(medicine.id)}
                        className={`w-full py-2 px-4 rounded-md text-sm font-medium ${
                          savedStatus[medicine.id]
                            ? 'bg-red-100 text-red-800 hover:bg-red-200'
                            : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                        }`}
                      >
                        {savedStatus[medicine.id] ? 'Unsave' : 'Save'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 