import { NextResponse } from 'next/server';
import { createClient } from '../../../../utils/supabase/server';
import { prisma } from '../../../../lib/prisma';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const supabase = createClient();

    // Sign in with Supabase Auth
    const { data: { user }, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 401 });
    }

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get user profile from Prisma with related data
    const userProfile = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        profile: true,
        doctorProfile: true,
      },
    });

    if (!userProfile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: userProfile.id,
        email: userProfile.email,
        role: userProfile.role,
        isVerified: userProfile.isVerified,
        profile: userProfile.profile,
        doctorProfile: userProfile.doctorProfile,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'An error occurred during login' },
      { status: 500 }
    );
  }
} 