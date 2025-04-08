'use server';

import { prisma } from '../../lib/prisma';
import { createClient } from '../../utils/supabase/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface Medicine {
  id: string;
  brandName: string;
  genericName: string | null;
  manufacturer: string;
  activeIngredients: string[];
  dosage: string;
  minPrice: number;
  maxPrice: number;
  imageUrl: string;
  isGeneric: boolean;
  bioequivalence: boolean | null;
  isVerified: boolean;
  form: string | null;
  packSize: string | null;
  usage: string | null;
  indications: string[];
  contraindications: string[];
  warnings: string[];
  storageInstructions: string | null;
  expiryDate: Date | null;
  mrp: number | null;
  imprintCode: string | null;
  imageQualityScore: number | null;
  composition: Record<string, unknown> | null;
  doctor: {
    user: {
      profile: {
        fullName: string;
      };
    };
  };
}

export async function createMedicine(formData: FormData) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('User not authenticated');
    }

    // Get the user's role and doctor profile
    const currentUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: { doctorProfile: true }
    });

    if (!currentUser) {
      throw new Error('User not found in database');
    }

    if (currentUser.role !== 'DOCTOR') {
      throw new Error('Only doctors can add medicines');
    }

    // If user is a doctor but doesn't have a profile, create one
    let doctor = currentUser.doctorProfile;
    if (!doctor) {
      doctor = await prisma.doctor.create({
        data: {
          userId: user.id,
          imrNumber: 'PENDING',
          registrationYear: new Date().getFullYear(),
          clinicAddress: 'PENDING',
          contactNumber: 'PENDING',
          isVerified: false
        }
      });
    }

    // Get file input
    const imageFile = formData.get('image') as File;
    if (!imageFile) {
      throw new Error('Please select a medicine image');
    }

    // Convert File to base64
    const arrayBuffer = await imageFile.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString('base64');

    // Analyze image with OpenAI Vision API
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Extract medicine information from this image. Return a JSON object with the following fields: medicine_name, brand_name, generic_name, manufacturer, composition (array of objects with ingredient and strength), form, pack_size, usage, indications (array), contraindications (array), warnings (array), storage_instructions, expiry_date, mrp, imprint_code, image_quality_score. If any field cannot be determined, set it to null. Return ONLY the JSON object, without any markdown formatting or additional text."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_tokens: 1000
    });

    // Extract JSON from the response
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No content received from OpenAI');
    }

    // Clean the response to ensure it's valid JSON
    const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
    const extractedData = JSON.parse(cleanContent);

    // Upload medicine image
    const timestamp = Date.now();
    const fileName = `${timestamp}_${imageFile.name}`;
    const imagePath = `medicines/${fileName}`;

    // First, try to create the bucket if it doesn't exist
    try {
      await supabase.storage.createBucket('medicines', {
        public: true,
        fileSizeLimit: 1024 * 1024 * 5, // 5MB
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp']
      });
    } catch {
      // Bucket might already exist, which is fine
      console.log('Bucket creation skipped (might already exist)');
    }

    // Upload the file
    const { error: uploadError } = await supabase.storage
      .from('medicines')
      .upload(imagePath, imageFile, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error details:', uploadError);
      throw new Error(`Failed to upload image: ${uploadError.message}`);
    }

    // Get the public URL
    const { data: { publicUrl: imageUrl } } = supabase.storage
      .from('medicines')
      .getPublicUrl(imagePath);

    if (!imageUrl) {
      throw new Error('Failed to get public URL for uploaded image');
    }

    // Create medicine record using Prisma
    const medicine = await prisma.medicine.create({
      data: {
        brandName: extractedData.brand_name || '',
        genericName: extractedData.generic_name || null,
        manufacturer: extractedData.manufacturer || '',
        activeIngredients: extractedData.composition?.map((c: { ingredient: string; strength: string }) => `${c.ingredient} ${c.strength}`) || [],
        dosage: extractedData.form || '',
        minPrice: parseFloat(extractedData.mrp?.replace('₹', '') || '0'),
        maxPrice: parseFloat(extractedData.mrp?.replace('₹', '') || '0'),
        imageUrl,
        isGeneric: formData.get('isGeneric') === 'true',
        bioequivalence: formData.get('bioequivalence') === 'true' ? true : formData.get('bioequivalence') === 'false' ? false : null,
        form: extractedData.form || null,
        packSize: extractedData.pack_size || null,
        usage: extractedData.usage || null,
        indications: extractedData.indications || [],
        contraindications: extractedData.contraindications || [],
        warnings: extractedData.warnings || [],
        storageInstructions: extractedData.storage_instructions || null,
        expiryDate: extractedData.expiry_date ? new Date(extractedData.expiry_date) : null,
        mrp: parseFloat(extractedData.mrp?.replace('₹', '') || '0'),
        imprintCode: extractedData.imprint_code || null,
        imageQualityScore: extractedData.image_quality_score || null,
        composition: extractedData.composition || null,
        doctor: {
          connect: {
            id: doctor.id
          }
        }
      }
    });

    return { success: true, medicine };
  } catch (error) {
    console.error('Error creating medicine:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to create medicine' };
  }
}

export async function getMedicines() {
  try {
    const medicines = await prisma.medicine.findMany({
      include: {
        doctor: {
          include: {
            user: {
              include: {
                profile: {
                  select: {
                    fullName: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { success: true, medicines };
  } catch (error) {
    console.error('Error fetching medicines:', error);
    return { success: false, error: 'Failed to fetch medicines' };
  }
}

export async function deleteMedicine(medicineId: string) {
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

    // Get the medicine to delete
    const medicine = await prisma.medicine.findUnique({
      where: { id: medicineId },
      select: { imageUrl: true }
    });

    if (!medicine) {
      return { success: false, error: 'Medicine not found' };
    }

    // Delete the image from storage if it exists
    if (medicine.imageUrl) {
      const { error: storageError } = await supabase.storage
        .from('medicines')
        .remove([medicine.imageUrl.split('/').pop() || '']);

      if (storageError) {
        console.error('Error deleting image from storage:', storageError);
      }
    }

    // Delete the medicine record using Prisma
    await prisma.medicine.delete({
      where: { id: medicineId }
    });

    return { success: true };
  } catch (error) {
    console.error('Error deleting medicine:', error);
    return { success: false, error: 'Failed to delete medicine' };
  }
}

export async function getMedicineById(medicineId: string) {
  try {
    const medicine = await prisma.medicine.findUnique({
      where: { id: medicineId },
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
    });

    if (!medicine) {
      return {
        success: false,
        error: 'Medicine not found',
        medicine: null
      };
    }

    return {
      success: true,
      medicine,
      error: null
    };
  } catch (error) {
    console.error('Error fetching medicine:', error);
    return {
      success: false,
      error: 'Failed to fetch medicine',
      medicine: null
    };
  }
} 