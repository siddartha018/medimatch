'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { getSavedMedicines } from '@/app/actions/saved-medicine';
import { createMedicationPlan, getMedicationPlans, deleteMedicationPlan } from '@/app/actions/medication-plan';
import { format } from 'date-fns';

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

interface MedicationPlan {
  id: string;
  name: string;
  description: string | null;
  startDate: Date;
  endDate: Date;
  medications: {
    id: string;
    frequency: string;
    dosage: string;
    instructions: string | null;
    startDate: Date;
    endDate: Date;
    medicine: Medicine;
  }[];
}

export default function MedicationPlanPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [savedMedicines, setSavedMedicines] = useState<Medicine[]>([]);
  const [plans, setPlans] = useState<MedicationPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const supabase = createClient();

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    medications: [] as {
      medicineId: string;
      frequency: string;
      dosage: string;
      instructions: string;
      startDate: string;
      endDate: string;
    }[],
  });

  const [selectedMedicines, setSelectedMedicines] = useState<{
    medicineId: string;
    frequency: string;
    dosage: string;
    instructions: string;
    startDate: string;
    endDate: string;
  }[]>([]);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);
    };

    getUser();
  }, [supabase.auth]);

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return;

      try {
        // Fetch saved medicines
        const { success: savedSuccess, medicines, error: savedError } = await getSavedMedicines(userId);
        if (savedSuccess) {
          setSavedMedicines(medicines);
        } else {
          setError(savedError || 'Failed to fetch saved medicines');
        }

        // Fetch medication plans
        const { success: plansSuccess, plans, error: plansError } = await getMedicationPlans(userId);
        if (plansSuccess && plans) {
          setPlans(plans);
        } else {
          setError(plansError || 'Failed to fetch medication plans');
        }
      } catch {
        setError('An error occurred while fetching data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const handleAddMedicine = (medicineId: string) => {
    const medicine = savedMedicines.find(m => m.id === medicineId);
    if (!medicine) return;

    setSelectedMedicines(prev => [
      ...prev,
      {
        medicineId,
        frequency: 'Once daily',
        dosage: '1 tablet',
        instructions: '',
        startDate: formData.startDate || new Date().toISOString().split('T')[0],
        endDate: formData.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
    ]);
  };

  const handleRemoveMedicine = (medicineId: string) => {
    setSelectedMedicines(prev => prev.filter(m => m.medicineId !== medicineId));
  };

  const handleUpdateMedicine = (medicineId: string, field: string, value: string) => {
    setSelectedMedicines(prev =>
      prev.map(m =>
        m.medicineId === medicineId
          ? { ...m, [field]: value }
          : m
      )
    );
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    try {
      const { success, error } = await createMedicationPlan(
        userId,
        formData.name,
        formData.description || null,
        new Date(formData.startDate),
        new Date(formData.endDate),
        selectedMedicines.map(med => ({
          medicineId: med.medicineId,
          frequency: med.frequency,
          dosage: med.dosage,
          instructions: med.instructions || undefined,
          startDate: new Date(med.startDate),
          endDate: new Date(med.endDate),
        }))
      );

      if (success) {
        setNotification({ type: 'success', message: 'Medication plan created successfully' });
        setShowCreateForm(false);
        setSelectedMedicines([]);
        // Refresh plans
        const { success: plansSuccess, plans } = await getMedicationPlans(userId);
        if (plansSuccess && plans) {
          setPlans(plans);
        }
      } else {
        setNotification({ type: 'error', message: error || 'Failed to create medication plan' });
      }
    } catch {
      setNotification({ type: 'error', message: 'An error occurred while creating the plan' });
    }
  };

  const handleDeletePlan = async (planId: string) => {
    if (!userId) return;

    try {
      const { success, error } = await deleteMedicationPlan(planId, userId);
      if (success) {
        setNotification({ type: 'success', message: 'Medication plan deleted successfully' });
        // Refresh plans
        const { success: plansSuccess, plans } = await getMedicationPlans(userId);
        if (plansSuccess && plans) {
          setPlans(plans);
        }
      } else {
        setNotification({ type: 'error', message: error || 'Failed to delete medication plan' });
      }
    } catch {
      setNotification({ type: 'error', message: 'An error occurred while deleting the plan' });
    }
  };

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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Medication Plans</h1>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Create New Plan
          </button>
        </div>

        {/* Create Plan Form */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl text-black font-bold mb-4">Create Medication Plan</h2>
              <form onSubmit={handleCreatePlan}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Plan Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Start Date</label>
                      <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">End Date</label>
                      <input
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  {/* Saved Medicines Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Add Medicines</label>
                    <div className="grid grid-cols-1 gap-2">
                      {savedMedicines.map((medicine) => (
                        <div
                          key={medicine.id}
                          className="flex items-center justify-between p-2 bg-gray-50 rounded"
                        >
                          <div className="flex items-center space-x-3">
                            <input
                              type="checkbox"
                              checked={selectedMedicines.some(m => m.medicineId === medicine.id)}
                              onChange={() => {
                                if (selectedMedicines.some(m => m.medicineId === medicine.id)) {
                                  handleRemoveMedicine(medicine.id);
                                } else {
                                  handleAddMedicine(medicine.id);
                                }
                              }}
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <span className="text-sm font-medium text-gray-900">
                              {medicine.brandName}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Selected Medicines Details */}
                  {selectedMedicines.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Selected Medicines
                      </label>
                      <div className="space-y-4">
                        {selectedMedicines.map((med) => {
                          const medicine = savedMedicines.find(m => m.id === med.medicineId);
                          return (
                            <div key={med.medicineId} className="p-4 bg-gray-50 rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-medium text-black">{medicine?.brandName}</h4>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMedicine(med.medicineId)}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  Remove
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-xs text-black">Frequency</label>
                                  <select
                                    value={med.frequency}
                                    onChange={(e) => handleUpdateMedicine(med.medicineId, 'frequency', e.target.value)}
                                    className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                                  >
                                    <option value="Once daily">Once daily</option>
                                    <option value="Twice daily">Twice daily</option>
                                    <option value="Three times daily">Three times daily</option>
                                    <option value="Every 6 hours">Every 6 hours</option>
                                    <option value="Every 8 hours">Every 8 hours</option>
                                    <option value="Every 12 hours">Every 12 hours</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-xs text-black">Dosage</label>
                                  <input
                                    type="text"
                                    value={med.dosage}
                                    onChange={(e) => handleUpdateMedicine(med.medicineId, 'dosage', e.target.value)}
                                    className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                                  />
                                </div>
                                <div className="col-span-2">
                                  <label className="block text-xs text-black">Instructions</label>
                                  <input
                                    type="text"
                                    value={med.instructions}
                                    onChange={(e) => handleUpdateMedicine(med.medicineId, 'instructions', e.target.value)}
                                    className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                                    placeholder="e.g., Take with food"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs text-black">Start Date</label>
                                  <input
                                    type="date"
                                    value={med.startDate}
                                    onChange={(e) => handleUpdateMedicine(med.medicineId, 'startDate', e.target.value)}
                                    className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs text-black">End Date</label>
                                  <input
                                    type="date"
                                    value={med.endDate}
                                    onChange={(e) => handleUpdateMedicine(med.medicineId, 'endDate', e.target.value)}
                                    className="mt-1 block w-full rounded-md text-black border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end space-x-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false);
                        setSelectedMedicines([]);
                      }}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                      disabled={selectedMedicines.length === 0}
                    >
                      Create Plan
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Medication Plans List */}
        <div className="grid grid-cols-1 gap-6">
          {plans.map((plan) => (
            <div key={plan.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
                  {plan.description && (
                    <p className="mt-1 text-sm text-gray-500">{plan.description}</p>
                  )}
                  <p className="mt-2 text-sm text-gray-500">
                    {format(new Date(plan.startDate), 'MMM d, yyyy')} -{' '}
                    {format(new Date(plan.endDate), 'MMM d, yyyy')}
                  </p>
                </div>
                <button
                  onClick={() => handleDeletePlan(plan.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </div>
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700">Medications</h4>
                <div className="mt-2 space-y-2">
                  {plan.medications.map((medication) => (
                    <div key={medication.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {medication.medicine.brandName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {medication.frequency} • {medication.dosage}
                        </p>
                        {medication.instructions && (
                          <p className="text-xs text-gray-500">{medication.instructions}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}