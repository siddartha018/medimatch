import { NextResponse } from 'next/server';
import { createClient } from '../../../../utils/supabase/server';
import { prisma } from '../../../../lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName, role, ...doctorData } = body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    // Create Supabase auth user
    const supabase = createClient();
    const {  error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      return NextResponse.json(
        { error: authError.message },
        { status: 400 }
      );
    }

    // Hash password for our database
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in our database
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role,
        profile: {
          create: {
            fullName,
          },
        },
      },
    });

    // If registering as a doctor, create doctor profile
    if (role === 'DOCTOR' && doctorData) {
      const { imrNumber, registrationYear, clinicAddress, contactNumber, documents } = doctorData;

      const doctor = await prisma.doctor.create({
        data: {
          userId: user.id,
          imrNumber,
          registrationYear,
          clinicAddress,
          contactNumber,
        },
      });

      // Upload and store document references
      if (documents) {
        for (const doc of documents) {
          const path = `documents/${user.id}/${doc.type}_${Date.now()}`;
          const { data: uploadData } = await supabase.storage
            .from('documents')
            .upload(path, doc.file);

          if (uploadData) {
            await prisma.document.create({
              data: {
                doctorId: doctor.id,
                type: doc.type,
                url: path,
              },
            });
          }
        }
      }
    }

    return NextResponse.json(
      { message: 'User registered successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 