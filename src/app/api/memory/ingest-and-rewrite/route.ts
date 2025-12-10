// API route for ingesting and rewriting messages with memory
import { NextRequest, NextResponse } from 'next/server';
import { ingestAndRewrite } from '@/lib/gateway-client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, query } = body;

    if (!userId || !query) {
      return NextResponse.json(
        { error: 'userId and query are required' },
        { status: 400 }
      );
    }

    const rewrittenMessage = await ingestAndRewrite(userId, query);

    return NextResponse.json({ rewrittenMessage });
  } catch (error: any) {
    console.error('Ingest and rewrite error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to ingest and rewrite message' },
      { status: 500 }
    );
  }
}

