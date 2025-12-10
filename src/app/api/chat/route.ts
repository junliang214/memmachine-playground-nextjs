// API route for chat completions
import { NextRequest, NextResponse } from 'next/server';
import { MODEL_TO_PROVIDER } from '@/config/models';
import {
  chatOpenAI,
  chatAnthropic,
  chatGoogle,
  chatDeepSeek,
} from '@/lib/llm-client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, model, persona } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    if (!model) {
      return NextResponse.json(
        { error: 'Model is required' },
        { status: 400 }
      );
    }

    const provider = MODEL_TO_PROVIDER[model];
    if (!provider) {
      return NextResponse.json(
        { error: `Unknown model: ${model}` },
        { status: 400 }
      );
    }

    let result;

    switch (provider) {
      case 'openai':
        result = await chatOpenAI(messages, model);
        break;
      case 'anthropic':
        result = await chatAnthropic(messages, model);
        break;
      case 'google':
        result = await chatGoogle(messages, model);
        break;
      case 'deepseek':
        result = await chatDeepSeek(messages, model);
        break;
      default:
        return NextResponse.json(
          { error: `Unsupported provider: ${provider}` },
          { status: 400 }
        );
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

