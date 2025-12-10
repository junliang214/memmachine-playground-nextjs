// API route for validating HuggingFace tokens
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { isValid: false, username: '', error: 'Token cannot be empty' },
        { status: 400 }
      );
    }

    // Remove any whitespace or newlines
    const cleanToken = token.replace(/\s+/g, '');

    // Validate token with HuggingFace API
    const endpoint = 'https://huggingface.co/api/whoami';
    const headers = {
      Authorization: `Bearer ${cleanToken}`,
      'User-Agent': 'MemMachine-Playground/1.0',
    };

    const resp = await fetch(endpoint, {
      method: 'GET',
      headers,
    });

    if (resp.status === 200) {
      const userData = await resp.json();
      const username = userData.name || userData.username || userData.user || '';

      if (username) {
        return NextResponse.json({
          isValid: true,
          username,
          error: '',
        });
      } else {
        return NextResponse.json({
          isValid: false,
          username: '',
          error: 'Token validated but username not found',
        });
      }
    } else if (resp.status === 401) {
      let errorDetail = '';
      try {
        const errorData = await resp.json();
        errorDetail = errorData.error || '';
      } catch {
        // Ignore JSON parse errors
      }

      return NextResponse.json({
        isValid: false,
        username: '',
        error: `Invalid token (401). The token may be expired, revoked, or incorrect. ${errorDetail} Please create a new Read token at https://huggingface.co/settings/tokens`,
      });
    } else if (resp.status === 403) {
      return NextResponse.json({
        isValid: false,
        username: '',
        error: 'Token access denied (403). Please ensure your token has Read permissions.',
      });
    } else {
      let errorText = '';
      try {
        const errorData = await resp.json();
        errorText = errorData.error || (await resp.text()).substring(0, 100);
      } catch {
        errorText = `Status ${resp.status}`;
      }

      return NextResponse.json({
        isValid: false,
        username: '',
        error: `Authentication failed (Status ${resp.status}): ${errorText}`,
      });
    }
  } catch (error: any) {
    console.error('HF token validation error:', error);
    return NextResponse.json(
      {
        isValid: false,
        username: '',
        error: error.message || 'Validation error. Please try again.',
      },
      { status: 500 }
    );
  }
}

