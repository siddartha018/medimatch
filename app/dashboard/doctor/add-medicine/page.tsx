import { prisma } from '../../../../lib/prisma';
import { createClient } from '../../../../utils/supabase/server';
import { redirect } from 'next/navigation';
import AddMedicineForm from '../../../../components/doctor/AddMedicineForm';

export default async function AddMedicinePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true, isVerified: true }
  });

  if (currentUser?.role !== 'DOCTOR' ) {
    redirect('/medicines');
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Add New Medicine</h1>
          <AddMedicineForm />
        </div>
      </div>
    </div>
  );
} 