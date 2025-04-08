import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '../../../utils/supabase/server';
import { prisma } from '../../../lib/prisma';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') || '/medicines';

  if (code) {
    const supabase = createClient();
    const { data: { session }, error: authError } = await supabase.auth.exchangeCodeForSession(code);

    if (authError) {
      console.error('Auth error:', authError);
      return NextResponse.redirect(`${requestUrl.origin}/auth/login?error=Authentication failed`);
    }

    if (!session?.user) {
      return NextResponse.redirect(`${requestUrl.origin}/auth/login?error=User not found`);
    }

    try {
      // Check if user exists in our database
      let dbUser = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
          profile: true,
          doctorProfile: true,
        },
      });

      // If user doesn't exist, create a new one with profile
      if (!dbUser) {
        dbUser = await prisma.user.create({
          data: {
            id: session.user.id,
            email: session.user.email!,
            role: 'USER',
            isVerified: false,
            profile: {
              create: {
                fullName: session.user.user_metadata.full_name || session.user.email!.split('@')[0],
              },
            },
          },
          include: {
            profile: true,
            doctorProfile: true,
          },
        });
      }

      // Redirect based on user role
      if (dbUser.role === 'DOCTOR') {
        return NextResponse.redirect(`${requestUrl.origin}/dashboard/doctor`);
      } else if (dbUser.role === 'ADMIN') {
        return NextResponse.redirect(`${requestUrl.origin}/dashboard/admin`);
      } else {
        return NextResponse.redirect(`${requestUrl.origin}${next}`);
      }
    } catch (error) {
      console.error('Database error:', error);
      return NextResponse.redirect(`${requestUrl.origin}/auth/login?error=Failed to create user profile`);
    }
  }

  // If no code, redirect to login
  return NextResponse.redirect(`${requestUrl.origin}/auth/login?error=No code provided`);
}
