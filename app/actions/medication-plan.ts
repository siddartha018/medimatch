'use server';

import { prisma } from '../../lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createMedicationPlan(
  userId: string,
  name: string,
  description: string | null,
  startDate: Date,
  endDate: Date,
  medications: {
    medicineId: string;
    frequency: string;
    dosage: string;
    instructions?: string;
    startDate: Date;
    endDate: Date;
  }[]
) {
  try {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    // Create the medication plan
    const plan = await prisma.medicationPlan.create({
      data: {
        userId,
        name,
        description,
        startDate,
        endDate,
        medications: {
          create: medications.map(med => ({
            medicineId: med.medicineId,
            frequency: med.frequency,
            dosage: med.dosage,
            instructions: med.instructions,
            startDate: med.startDate,
            endDate: med.endDate,
          })),
        },
      },
      include: {
        medications: {
          include: {
            medicine: true,
          },
        },
      },
    });

    revalidatePath('/medication-plan');
    return { success: true, plan };
  } catch (error) {
    console.error('Error creating medication plan:', error);
    return { success: false, error: 'Failed to create medication plan' };
  }
}

export async function getMedicationPlans(userId: string) {
  try {
    const plans = await prisma.medicationPlan.findMany({
      where: { userId },
      include: {
        medications: {
          include: {
            medicine: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, plans };
  } catch (error) {
    console.error('Error fetching medication plans:', error);
    return { success: false, error: 'Failed to fetch medication plans' };
  }
}

export async function updateMedicationPlan(
  planId: string,
  userId: string,
  data: {
    name?: string;
    description?: string;
    startDate?: Date;
    endDate?: Date;
  }
) {
  try {
    const plan = await prisma.medicationPlan.update({
      where: { id: planId, userId },
      data,
      include: {
        medications: {
          include: {
            medicine: true,
          },
        },
      },
    });

    revalidatePath('/medication-plan');
    return { success: true, plan };
  } catch (error) {
    console.error('Error updating medication plan:', error);
    return { success: false, error: 'Failed to update medication plan' };
  }
}

export async function deleteMedicationPlan(planId: string, userId: string) {
  try {
    await prisma.medicationPlan.delete({
      where: { id: planId, userId },
    });

    revalidatePath('/medication-plan');
    return { success: true };
  } catch (error) {
    console.error('Error deleting medication plan:', error);
    return { success: false, error: 'Failed to delete medication plan' };
  }
}

export async function addMedicineToPlan(
  planId: string,
  userId: string,
  medicineId: string,
  frequency: string,
  dosage: string,
  instructions: string | undefined,
  startDate: Date,
  endDate: Date
) {
  try {
    // Verify plan belongs to user
    const plan = await prisma.medicationPlan.findUnique({
      where: { id: planId, userId },
    });

    if (!plan) {
      return { success: false, error: 'Plan not found or unauthorized' };
    }

    // Verify medicine exists
    const medicine = await prisma.medicine.findUnique({
      where: { id: medicineId },
    });

    if (!medicine) {
      return { success: false, error: 'Medicine not found' };
    }

    // Add medicine to plan
    const planItem = await prisma.medicationPlanItem.create({
      data: {
        planId,
        medicineId,
        frequency,
        dosage,
        instructions,
        startDate,
        endDate,
      },
      include: {
        medicine: true,
      },
    });

    revalidatePath('/medication-plan');
    return { success: true, planItem };
  } catch (error) {
    console.error('Error adding medicine to plan:', error);
    return { success: false, error: 'Failed to add medicine to plan' };
  }
} 