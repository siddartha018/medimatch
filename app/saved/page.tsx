'use client';

import { useEffect, useState } from 'react';
import { getSavedMedicines } from '../actions/saved-medicine';
import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '../../utils/supabase/client';
import { useRouter } from 'next/navigation';

interface Medicine {
  id: string;
  brandName: string;
  genericName: string | null;
  manufacturer: string;
  minPrice: number;
  maxPrice: number;
  imageUrl: string;
  isGeneric: boolean;
  bioequivalence: boolean | null;
  isVerified: boolean;
}

export default function SavedMedicinesPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const fetchSavedMedicines = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          router.push('/login');
          return;
        }

        const { success, medicines, error } = await getSavedMedicines(user.id);

        if (success) {
          setMedicines(medicines);
        } else {
          setError(error || 'Failed to load saved medicines');
        }
      } catch {
        setError('An error occurred while fetching saved medicines');
      } finally {
        setLoading(false);
      }
    };

    fetchSavedMedicines();
  }, [router, supabase.auth]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Saved Medicines</h1>
          <Link
            href="/medicines"
            className="text-blue-600 hover:text-blue-800"
          >
            ← Back to All Medicines
          </Link>
        </div>

        {medicines.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">You haven&apos;t saved any medicines yet.</p>
            <Link
              href="/medicines"
              className="mt-4 inline-block text-blue-600 hover:text-blue-800"
            >
              Browse Medicines
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {medicines.map((medicine) => (
              <Link
                key={medicine.id}
                href={`/medicines/${medicine.id}`}
                className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow duration-200"
              >
                <div className="relative h-48">
                  <Image
                    src={medicine.imageUrl}
                    alt={medicine.brandName}
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {medicine.brandName}
                    </h3>
                    <div className="flex space-x-1">
                      {medicine.isGeneric && (
                        <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">
                          Generic
                        </span>
                      )}
                      {medicine.bioequivalence && (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded">
                          Bioequivalent
                        </span>
                      )}
                    </div>
                  </div>
                  {medicine.genericName && (
                    <p className="text-sm text-gray-600 mb-2">
                      {medicine.genericName}
                    </p>
                  )}
                  <p className="text-sm text-gray-600 mb-2">
                    {medicine.manufacturer}
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    ₹{medicine.minPrice} - ₹{medicine.maxPrice}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 