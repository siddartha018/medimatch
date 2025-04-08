'use server';

import { prisma } from '../../lib/prisma';
import { createClient } from '../../utils/supabase/server';

interface UserProfile {
  fullName: string;
}

interface UserWithProfile {
  id: string;
  email: string;
  role: string;
  profile: UserProfile | null;
}

export async function getUserData(userId: string) {
  try {
    const supabase = createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser || authUser.id !== userId) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        isVerified: true,
      },
    });

    return user;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

export async function getUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        profile: {
          select: {
            fullName: true,
          },
        },
      },
    });

    // Process users to ensure profile.fullName is always a string
    const processedUsers = users.map((user: UserWithProfile) => ({
      ...user,
      profile: {
        fullName: user.profile?.fullName || 'No Name'
      }
    }));

    return { success: true, users: processedUsers };
  } catch (error) {
    console.error('Error fetching users:', error);
    return { success: false, error: 'Failed to fetch users' };
  }
}

export async function deleteUser(userId: string) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Check if user is admin using Prisma
    const adminUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { role: true }
    });

    if (!adminUser || adminUser.role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' };
    }

    // First, check if the user exists
    const userToDelete = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        doctorProfile: true,
        profile: true
      }
    });

    if (!userToDelete) {
      return { success: false, error: 'User not found' };
    }

    // Delete doctor profile if it exists
    if (userToDelete.doctorProfile) {
      await prisma.doctor.delete({
        where: { id: userToDelete.doctorProfile.id }
      });
    }

    // Delete user profile if it exists
    if (userToDelete.profile) {
      await prisma.profile.delete({
        where: { id: userToDelete.profile.id }
      });
    }

    // Finally, delete the user
    await prisma.user.delete({
      where: { id: userId }
    });

    return { success: true };
  } catch (error) {
    console.error('Error deleting user:', error);
    return { success: false, error: 'Failed to delete user' };
  }
}

export async function checkAdminRole(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true }
    });

    return { success: true, isAdmin: user?.role === 'ADMIN' };
  } catch (error) {
    console.error('Error checking admin role:', error);
    return { success: false, error: 'Failed to check admin role' };
  }
}

export async function updateUserRole(userId: string, newRole: string) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Check if the current user is admin using Prisma
    const adminUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { role: true }
    });

    if (!adminUser || adminUser.role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' };
    }

    // Check if the user to update exists
    const userToUpdate = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!userToUpdate) {
      return { success: false, error: 'User not found' };
    }

    // Validate the new role
    const validRoles = ['USER', 'DOCTOR', 'ADMIN'];
    if (!validRoles.includes(newRole)) {
      return { success: false, error: 'Invalid role. Must be one of: USER, DOCTOR, ADMIN' };
    }

    // Update the user's role using Prisma
    await prisma.user.update({
      where: { id: userId },
      data: { 
        role: newRole as 'USER' | 'DOCTOR' | 'ADMIN'
      }
    });

    return { success: true };
  } catch (error) {
    console.error('Error updating user role:', error);
    return { success: false, error: 'Failed to update user role' };
  }
} 