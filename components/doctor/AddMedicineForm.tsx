'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createMedicine } from '../../app/actions/medicine';
import Image from 'next/image';

export default function AddMedicineForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData(e.currentTarget);
      const result = await createMedicine(formData);

      if (!result.success) {
        throw new Error(result.error);
      }

      // Reset form
      formRef.current?.reset();
      setPreviewUrl(null);
      router.push('/medicines');
    } catch (err) {
      console.error('Error adding medicine:', err);
      setError(err instanceof Error ? err.message : 'Failed to add medicine');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image Upload Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Medicine Image</h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Upload Medicine Image</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              required
              onChange={handleImageChange}
              className="mt-1 block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100"
            />
          </div>

          {previewUrl && (
            <div className="mt-4">
              <div className="relative h-48 w-full">
                <Image
                  src={previewUrl}
                  alt="Medicine preview"
                  fill
                  className="object-contain rounded-lg"
                />
              </div>
              <p className="mt-2 text-sm text-gray-500">
                The image will be analyzed to extract medicine information automatically.
              </p>
            </div>
          )}
        </div>

        {/* Additional Information Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Additional Information</h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Is Generic</label>
            <select
              name="isGeneric"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Bioequivalence</label>
            <select
              name="bioequivalence"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">Select</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Add Medicine'}
        </button>
      </div>
    </form>
  );
} 