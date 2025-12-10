// API route for ingesting memories
import { NextRequest, NextResponse } from 'next/server';
import { ingestMemories } from '@/lib/gateway-client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, memoriesText } = body;

    if (!userId || !memoriesText) {
      return NextResponse.json(
        { error: 'userId and memoriesText are required' },
        { status: 400 }
      );
    }

    const success = await ingestMemories(userId, memoriesText);

    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { error: 'Failed to ingest memories' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Ingest memories error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to ingest memories' },
      { status: 500 }
    );
  }
}

