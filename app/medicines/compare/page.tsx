export default function CompareMedicinesPage() {
  // Dummy data for demonstration
  const comparison = {
    branded: {
      name: "Crocin Advance",
      manufacturer: "GlaxoSmithKline",
      activeIngredients: "Paracetamol 500mg",
      dosage: "1 tablet every 4-6 hours",
      price: 50.25,
      image: "/medicines/branded.jpg"
    },
    generic: {
      name: "Paracetamol",
      manufacturer: "Generic Pharma",
      activeIngredients: "Paracetamol 500mg",
      dosage: "1 tablet every 4-6 hours",
      price: 15.75,
      bioequivalence: true,
      image: "/medicines/generic.jpg"
    }
  };

  const savingsPercentage = Math.round(((comparison.branded.price - comparison.generic.price) / comparison.branded.price) * 100);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900">Medicine Comparison</h2>
          <p className="mt-2 text-gray-600">
            Compare branded medicine with its generic alternative
          </p>
        </div>

        {/* Savings Alert */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">
                Save {savingsPercentage}% by choosing the generic alternative
              </h3>
            </div>
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="grid grid-cols-2 divide-x divide-gray-200">
            {/* Branded Medicine */}
            <div className="p-6">
              <div className="text-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">Branded Medicine</h3>
              </div>
              <div className="space-y-6">
                <div className="aspect-w-1 aspect-h-1 bg-gray-200 rounded-lg overflow-hidden">
                  <div className="h-48 bg-gray-300 flex items-center justify-center">
                    <span className="text-gray-500">Medicine Image</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Name</h4>
                    <p className="mt-1 text-lg font-medium text-gray-900">{comparison.branded.name}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Manufacturer</h4>
                    <p className="mt-1 text-gray-900">{comparison.branded.manufacturer}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Active Ingredients</h4>
                    <p className="mt-1 text-gray-900">{comparison.branded.activeIngredients}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Dosage</h4>
                    <p className="mt-1 text-gray-900">{comparison.branded.dosage}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Price</h4>
                    <p className="mt-1 text-2xl font-bold text-gray-900">₹{comparison.branded.price}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Generic Medicine */}
            <div className="p-6 bg-green-50">
              <div className="text-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">Generic Alternative</h3>
                {comparison.generic.bioequivalence && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-2">
                    Bioequivalence Certified
                  </span>
                )}
              </div>
              <div className="space-y-6">
                <div className="aspect-w-1 aspect-h-1 bg-gray-200 rounded-lg overflow-hidden">
                  <div className="h-48 bg-gray-300 flex items-center justify-center">
                    <span className="text-gray-500">Medicine Image</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Name</h4>
                    <p className="mt-1 text-lg font-medium text-gray-900">{comparison.generic.name}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Manufacturer</h4>
                    <p className="mt-1 text-gray-900">{comparison.generic.manufacturer}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Active Ingredients</h4>
                    <p className="mt-1 text-gray-900">{comparison.generic.activeIngredients}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Dosage</h4>
                    <p className="mt-1 text-gray-900">{comparison.generic.dosage}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Price</h4>
                    <p className="mt-1 text-2xl font-bold text-green-600">₹{comparison.generic.price}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center space-x-4">
          <button className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">
            Order Generic Alternative
          </button>
          <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Learn More About Generic Medicines
          </button>
        </div>
      </div>
    </div>
  );
} 