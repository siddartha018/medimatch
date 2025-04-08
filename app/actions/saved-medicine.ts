'use server';

import { prisma } from '../../lib/prisma';

interface SavedMedicine {
  medicine: {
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
    doctor: {
      user: {
        profile: {
          id: string;
          createdAt: Date;
          updatedAt: Date;
          userId: string;
          fullName: string;
          phone: string | null;
          address: string | null;
        } | null;
      };
    };
  };
}

export async function saveMedicine(medicineId: string, userId: string) {
  try {
    // Check if medicine exists
    const medicine = await prisma.medicine.findUnique({
      where: { id: medicineId }
    });

    if (!medicine) {
      return {
        success: false,
        error: 'Medicine not found'
      };
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return {
        success: false,
        error: 'User not found'
      };
    }

    // Check if already saved
    const existingSaved = await prisma.savedMedicine.findUnique({
      where: {
        userId_medicineId: {
          userId,
          medicineId
        }
      }
    });

    if (existingSaved) {
      return {
        success: false,
        error: 'Medicine already saved'
      };
    }

    // Save the medicine
    await prisma.savedMedicine.create({
      data: {
        userId,
        medicineId
      }
    });

    return {
      success: true,
      error: null
    };
  } catch (error) {
    console.error('Error saving medicine:', error);
    return {
      success: false,
      error: 'Failed to save medicine'
    };
  }
}

export async function unsaveMedicine(medicineId: string, userId: string) {
  try {
    // Check if medicine exists
    const medicine = await prisma.medicine.findUnique({
      where: { id: medicineId }
    });

    if (!medicine) {
      return {
        success: false,
        error: 'Medicine not found'
      };
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return {
        success: false,
        error: 'User not found'
      };
    }

    // Check if saved
    const existingSaved = await prisma.savedMedicine.findUnique({
      where: {
        userId_medicineId: {
          userId,
          medicineId
        }
      }
    });

    if (!existingSaved) {
      return {
        success: false,
        error: 'Medicine not saved'
      };
    }

    // Unsave the medicine
    await prisma.savedMedicine.delete({
      where: {
        userId_medicineId: {
          userId,
          medicineId
        }
      }
    });

    return {
      success: true,
      error: null
    };
  } catch (error) {
    console.error('Error unsaving medicine:', error);
    return {
      success: false,
      error: 'Failed to unsave medicine'
    };
  }
}

export async function getSavedMedicines(userId: string) {
  try {
    const savedMedicines = await prisma.savedMedicine.findMany({
      where: { userId },
      include: {
        medicine: {
          include: {
            doctor: {
              include: {
                user: {
                  include: {
                    profile: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return {
      success: true,
      medicines: savedMedicines.map((saved: { medicine: SavedMedicine['medicine'] }) => ({
        ...saved.medicine,
        doctor: {
          ...saved.medicine.doctor,
          user: {
            ...saved.medicine.doctor.user,
            profile: saved.medicine.doctor.user.profile ? {
              fullName: saved.medicine.doctor.user.profile.fullName
            } : null
          }
        }
      })),
      error: null
    };
  } catch (error) {
    console.error('Error fetching saved medicines:', error);
    return {
      success: false,
      error: 'Failed to fetch saved medicines',
      medicines: []
    };
  }
}

export async function isMedicineSaved(medicineId: string, userId: string) {
  try {
    const saved = await prisma.savedMedicine.findUnique({
      where: {
        userId_medicineId: {
          userId,
          medicineId
        }
      }
    });

    return !!saved;
  } catch (error) {
    console.error('Error checking saved status:', error);
    return false;
  }
}

export async function getSavedStatusForMedicines(medicineIds: string[], userId: string) {
  try {
    const savedMedicines = await prisma.savedMedicine.findMany({
      where: {
        userId,
        medicineId: {
          in: medicineIds
        }
      },
      select: {
        medicineId: true
      }
    });

    const statusMap: Record<string, boolean> = {};
    medicineIds.forEach(id => {
      statusMap[id] = savedMedicines.some((savedMedicine: { medicineId: string }) => savedMedicine.medicineId === id);
    });

    return statusMap;
  } catch (error) {
    console.error('Error checking saved status:', error);
    return {};
  }
} 