// API route for deleting user profile
import { NextRequest, NextResponse } from 'next/server';
import { deleteProfile } from '@/lib/gateway-client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    const success = await deleteProfile(userId);

    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { error: 'Failed to delete profile' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Delete profile error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete profile' },
      { status: 500 }
    );
  }
}

