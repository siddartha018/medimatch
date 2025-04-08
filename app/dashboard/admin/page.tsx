import { prisma } from '../../../lib/prisma';
import { createClient } from '../../../utils/supabase/server';
import { redirect } from 'next/navigation';
import UserManagement from '../../../components/admin/UserManagement';

export default async function AdminDashboard() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true }
  });

  if (currentUser?.role !== 'ADMIN') {
    redirect('/medicines');
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      role: true,
      isVerified: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
          <UserManagement users={users} />
        </div>
      </div>
    </div>
  );
} 