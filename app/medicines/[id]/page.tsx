import { getMedicineById } from '@/app/actions/medicine';
import Image from 'next/image';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function MedicineDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;
  const { success, medicine, error } = await getMedicineById(id);

  if (!success || !medicine) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
            {error || 'Medicine not found'}
          </div>
          <Link
            href="/medicines"
            className="mt-4 inline-block text-blue-600 hover:text-blue-800"
          >
            ← Back to Medicines
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Link
          href="/medicines"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-8"
        >
          ← Back to Medicines
        </Link>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
            <div className="relative h-96">
              <Image
                src={medicine.imageUrl}
                alt={medicine.brandName}
                fill
                className="object-contain"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-gray-900">{medicine.brandName}</h1>
                <div className="flex space-x-2">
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
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    medicine.isVerified
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {medicine.isVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>
              </div>

              {medicine.genericName && (
                <p className="text-lg text-gray-600 mb-4">
                  Generic Name: {medicine.genericName}
                </p>
              )}

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Manufacturer</h3>
                  <p className="text-gray-900">{medicine.manufacturer}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Form</h3>
                  <p className="text-gray-900">{medicine.form || 'Not specified'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Pack Size</h3>
                  <p className="text-gray-900">{medicine.packSize || 'Not specified'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Price Range</h3>
                  <p className="text-gray-900">₹{medicine.minPrice} - ₹{medicine.maxPrice}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Active Ingredients</h3>
                  <ul className="list-disc list-inside text-gray-600">
                    {medicine.activeIngredients.map((ingredient: string, index: number) => (
                      <li key={index}>{ingredient}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Indications</h3>
                  <ul className="list-disc list-inside text-gray-600">
                    {medicine.indications.map((indication: string, index: number) => (
                      <li key={index}>{indication}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Contraindications</h3>
                  <ul className="list-disc list-inside text-gray-600">
                    {medicine.contraindications.map((contraindication: string, index: number) => (
                      <li key={index}>{contraindication}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Warnings</h3>
                  <ul className="list-disc list-inside text-gray-600">
                    {medicine.warnings.map((warning: string, index: number) => (
                      <li key={index}>{warning}</li>
                    ))}
                  </ul>
                </div>

                {medicine.storageInstructions && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Storage Instructions</h3>
                    <p className="text-gray-600">{medicine.storageInstructions}</p>
                  </div>
                )}

                {medicine.usage && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Usage</h3>
                    <p className="text-gray-600">{medicine.usage}</p>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-medium text-gray-500">Added by</h3>
                  <p className="text-gray-900">
                    {medicine.doctor?.user?.profile?.fullName || 'Unknown'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 