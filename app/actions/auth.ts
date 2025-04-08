'use server';

import { prisma } from '../../lib/prisma';
import { createClient } from '../../utils/supabase/server';

export async function getUserRole() {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { role: true }
    });

    return dbUser?.role || null;
  } catch (error) {
    console.error('Error getting user role:', error);
    return null;
  }
} 