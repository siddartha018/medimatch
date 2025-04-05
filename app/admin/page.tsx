'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUsers } from '@/app/actions/user';
import { getMedicines } from '@/app/actions/medicine';
import { deleteUser } from '@/app/actions/user';
import { deleteMedicine } from '@/app/actions/medicine';
import { checkAdminRole, updateUserRole } from '@/app/actions/user';
import { createClient } from '@/utils/supabase/client';

interface User {
  id: string;
  email: string;
  role: string;
  profile: {
    fullName: string;
  } | null;
}

interface Medicine {
  id: string;
  brandName: string;
  genericName: string | null;
  manufacturer: string;
  doctor: {
    user: {
      profile: {
        fullName: string;
      } | null;
    };
  };
  isVerified: boolean;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'users' | 'medicines'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [editingRole, setEditingRole] = useState<string | null>(null);
  const [newRole, setNewRole] = useState<string>('USER');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const router = useRouter();

  useEffect(() => {
    async function checkAdmin() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          router.push('/login');
          return;
        }

        const { success, isAdmin: adminStatus } = await checkAdminRole(user.id);
        if (success && adminStatus !== undefined) {
          setIsAdmin(adminStatus);
        } else {
          router.push('/');
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
        router.push('/');
      }
    }

    checkAdmin();
  }, [router]);

  useEffect(() => {
    async function fetchData() {
      if (!isAdmin) return;

      try {
        setLoading(true);
        setError(null);
        if (activeTab === 'users') {
          const result = await getUsers();
          if (!result.success) {
            throw new Error(result.error);
          }
          if (result.users) {
            setUsers(result.users);
          }
        } else {
          const result = await getMedicines();
          if (!result.success) {
            throw new Error(result.error);
          }
          if (result.medicines) {
            setMedicines(result.medicines.map((med: {
              id: string;
              brandName: string;
              genericName: string | null;
              manufacturer: string;
              doctor: {
                user: {
                  profile: {
                    fullName: string;
                  } | null;
                };
              };
              isVerified: boolean;
            }) => ({
              ...med,
              doctor: {
                ...med.doctor,
                user: {
                  ...med.doctor.user,
                  profile: med.doctor.user.profile ? {
                    fullName: med.doctor.user.profile.fullName
                  } : null
                }
              }
            })));
          }
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [activeTab, isAdmin]);

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      setError(null);
      setSuccessMessage(null);
      const result = await deleteUser(userId);
      if (!result.success) {
        throw new Error(result.error);
      }
      setUsers(users.filter(user => user.id !== userId));
      setSuccessMessage('User deleted successfully');
    } catch (err) {
      console.error('Error deleting user:', err);
      setError('Failed to delete user');
    }
  };

  const handleDeleteMedicine = async (medicineId: string) => {
    if (!confirm('Are you sure you want to delete this medicine?')) return;
    
    try {
      setError(null);
      setSuccessMessage(null);
      const result = await deleteMedicine(medicineId);
      if (!result.success) {
        throw new Error(result.error);
      }
      setMedicines(medicines.filter(medicine => medicine.id !== medicineId));
      setSuccessMessage('Medicine deleted successfully');
    } catch (err) {
      console.error('Error deleting medicine:', err);
      setError('Failed to delete medicine');
    }
  };

  const handleEditRole = (userId: string, currentRole: string) => {
    setEditingRole(userId);
    setNewRole(currentRole);
  };

  const handleUpdateRole = async (userId: string) => {
    try {
      setError(null);
      setSuccessMessage(null);
      const result = await updateUserRole(userId, newRole);
      if (!result.success) {
        throw new Error(result.error);
      }
      setUsers(users.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ));
      setEditingRole(null);
      setSuccessMessage('Role updated successfully');
    } catch (err) {
      console.error('Error updating role:', err);
      setError('Failed to update role');
    }
  };

  if (!isAdmin) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded">
            {successMessage}
          </div>
        )}
        
        <div className="flex space-x-4 mb-8">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-md ${
              activeTab === 'users'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab('medicines')}
            className={`px-4 py-2 rounded-md ${
              activeTab === 'medicines'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Medicines
          </button>
        </div>

        {activeTab === 'users' ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                      {user.profile?.fullName || 'No Name'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                      {editingRole === user.id ? (
                        <select
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value)}
                          className="border rounded px-2 py-1"
                        >
                          <option value="USER">User</option>
                          <option value="DOCTOR">Doctor</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                      ) : (
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          user.role === 'ADMIN' 
                            ? 'bg-purple-100 text-purple-800'
                            : user.role === 'DOCTOR'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap space-x-2">
                      {editingRole === user.id ? (
                        <>
                          <button
                            onClick={() => handleUpdateRole(user.id)}
                            className="text-green-600 hover:text-green-900 font-medium"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingRole(null)}
                            className="text-gray-600 hover:text-gray-900 font-medium"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEditRole(user.id, user.role)}
                            className="text-blue-600 hover:text-blue-900 font-medium"
                          >
                            Edit Role
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-900 font-medium"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Brand Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Generic Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Manufacturer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Added By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {medicines.map((medicine) => (
                  <tr key={medicine.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                      {medicine.brandName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                      {medicine.genericName || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                      {medicine.manufacturer}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                      {medicine.doctor.user.profile?.fullName || 'No Name'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {medicine.isVerified ? (
                        <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">
                          Verified
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-100 rounded-full">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleDeleteMedicine(medicine.id)}
                        className="text-red-600 hover:text-red-900 font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
} 