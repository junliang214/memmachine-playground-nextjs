// LLM client for various providers - mirrors llm.py

import OpenAI from 'openai';

interface ChatMessage {
  role: string;
  content: string;
}

interface ChatResult {
  text: string;
  latency: number;
  tokens: number;
  tokensPerSecond: number;
}

// OpenAI client
let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.MODEL_API_KEY;
    if (!apiKey) {
      throw new Error('MODEL_API_KEY environment variable is not set');
    }
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

export async function chatOpenAI(
  messages: ChatMessage[],
  modelId: string
): Promise<ChatResult> {
  console.log('Using OpenAI:', modelId);
  const t0 = Date.now();

  const client = getOpenAIClient();

  const systemPrompt = '';

  const chatMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
  ];

  const requestKwargs: any = {
    model: modelId,
    messages: chatMessages,
    max_completion_tokens: 4000,
  };

  // Some newer OpenAI models only support the default temperature
  if (!['gpt-5', 'gpt-5-nano', 'gpt-5-mini'].includes(modelId)) {
    requestKwargs.temperature = 0.3;
  }

  const response = await client.chat.completions.create(requestKwargs);

  const dt = (Date.now() - t0) / 1000;
  const text = response.choices[0]?.message?.content?.trim() || '';
  const totalTokens = response.usage?.total_tokens || text.split(' ').length;

  return {
    text,
    latency: dt,
    tokens: totalTokens,
    tokensPerSecond: dt > 0 ? totalTokens / dt : totalTokens,
  };
}

export async function chatAnthropic(
  messages: ChatMessage[],
  modelId: string
): Promise<ChatResult> {
  console.log('Using Anthropic:', modelId);
  const t0 = Date.now();

  // Import AWS SDK
  const { BedrockRuntimeClient, InvokeModelCommand } = await import(
    '@aws-sdk/client-bedrock-runtime'
  );

  const awsAccessKey = process.env.AWS_ACCESS_KEY_ID?.trim();
  const awsSecretKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();
  const awsRegion = process.env.AWS_DEFAULT_REGION?.trim() || 'us-east-1';

  if (!awsAccessKey || !awsSecretKey) {
    throw new Error(
      'AWS credentials not found. Please set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY'
    );
  }

  const client = new BedrockRuntimeClient({
    region: awsRegion,
    credentials: {
      accessKeyId: awsAccessKey,
      secretAccessKey: awsSecretKey,
    },
  });

  const systemPrompt = '';

  const claudeMessages = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  // Check if this model has an inference profile ARN
  const inferenceProfileArn =
    process.env[`BEDROCK_${modelId.toUpperCase().replace(/[.-]/g, '_')}_ARN`];
  const finalModelId = inferenceProfileArn || modelId;

  const body = JSON.stringify({
    anthropic_version: 'bedrock-2023-05-31',
    system: systemPrompt,
    messages: claudeMessages,
    max_tokens: 4000,
    temperature: 0.3,
  });

  const command = new InvokeModelCommand({
    modelId: finalModelId,
    contentType: 'application/json',
    accept: 'application/json',
    body: Buffer.from(body),
  });

  try {
    const response = await client.send(command);
    const dt = (Date.now() - t0) / 1000;

    const responseBody = JSON.parse(
      new TextDecoder().decode(response.body)
    );

    const text = responseBody.content
      .filter((part: any) => part.type === 'text')
      .map((part: any) => part.text)
      .join('')
      .trim();

    const totalTokens = text.split(' ').length;

    return {
      text,
      latency: dt,
      tokens: totalTokens,
      tokensPerSecond: dt > 0 ? totalTokens / dt : totalTokens,
    };
  } catch (error: any) {
    const errorMsg = error.message || String(error);
    if (
      errorMsg.includes('ValidationException') &&
      errorMsg.includes('model identifier is invalid')
    ) {
      throw new Error(
        `Invalid Bedrock model ID: '${modelId}'. Error: ${errorMsg}`
      );
    } else if (
      errorMsg.includes('UnrecognizedClientException') ||
      errorMsg.toLowerCase().includes('invalid')
    ) {
      throw new Error(
        `AWS Bedrock authentication failed: ${errorMsg}`
      );
    }
    throw error;
  }
}

export async function chatGoogle(
  messages: ChatMessage[],
  modelId: string
): Promise<ChatResult> {
  console.log('Using Google (Gemini):', modelId);
  const t0 = Date.now();

  const { GoogleGenerativeAI } = await import('@google/generative-ai');

  const googleApiKey = process.env.GOOGLE_API_KEY?.trim();
  if (!googleApiKey) {
    throw new Error('GOOGLE_API_KEY environment variable is not set');
  }

  const genAI = new GoogleGenerativeAI(googleApiKey);
  const model = genAI.getGenerativeModel({ model: modelId });

  // Convert messages to Gemini format
  const chatHistory: any[] = [];
  for (const msg of messages) {
    const role = msg.role;
    const content = msg.content;

    // Skip system messages
    if (role === 'system') continue;

    // Gemini uses "model" instead of "assistant"
    const geminiRole = role === 'assistant' ? 'model' : 'user';
    chatHistory.push({
      role: geminiRole,
      parts: [{ text: content }],
    });
  }

  // Separate history from the last user message
  let history: any[] = [];
  let lastUserMessage = '';

  if (chatHistory.length > 0 && chatHistory[chatHistory.length - 1].role === 'user') {
    history = chatHistory.slice(0, -1);
    lastUserMessage = chatHistory[chatHistory.length - 1].parts[0].text;
  } else {
    history = [];
    lastUserMessage = chatHistory.length > 0 ? chatHistory[chatHistory.length - 1].parts[0].text : '';
  }

  try {
    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastUserMessage, {
      generationConfig: {
        maxOutputTokens: 4000,
        temperature: 0.3,
      },
    });

    const dt = (Date.now() - t0) / 1000;
    const response = await result.response;
    const text = response.text().trim();
    const totalTokens = text.split(' ').length;

    return {
      text,
      latency: dt,
      tokens: totalTokens,
      tokensPerSecond: dt > 0 ? totalTokens / dt : totalTokens,
    };
  } catch (error: any) {
    const errorMsg = error.message || String(error);
    if (
      errorMsg.includes('API key') ||
      errorMsg.toLowerCase().includes('invalid') ||
      errorMsg.includes('401') ||
      errorMsg.includes('403')
    ) {
      throw new Error(
        `Google API authentication failed: ${errorMsg}`
      );
    } else if (
      errorMsg.toLowerCase().includes('not found') ||
      errorMsg.includes('404')
    ) {
      throw new Error(
        `Invalid Gemini model ID: '${modelId}'. Error: ${errorMsg}`
      );
    }
    throw error;
  }
}

export async function chatDeepSeek(
  messages: ChatMessage[],
  modelId: string
): Promise<ChatResult> {
  console.log('Using DeepSeek:', modelId);
  const t0 = Date.now();

  const { BedrockRuntimeClient, InvokeModelCommand } = await import(
    '@aws-sdk/client-bedrock-runtime'
  );

  const awsAccessKey = process.env.AWS_ACCESS_KEY_ID?.trim();
  const awsSecretKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();
  const awsRegion = process.env.AWS_DEFAULT_REGION?.trim() || 'us-east-1';

  if (!awsAccessKey || !awsSecretKey) {
    throw new Error(
      'AWS credentials not found. Please set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY'
    );
  }

  const client = new BedrockRuntimeClient({
    region: awsRegion,
    credentials: {
      accessKeyId: awsAccessKey,
      secretAccessKey: awsSecretKey,
    },
  });

  const systemPrompt = '';

  const dsMessages = [
    {
      role: 'system',
      content: [{ type: 'text', text: systemPrompt }],
    },
    ...messages.map((msg) => ({
      role: msg.role,
      content: [{ type: 'text', text: msg.content }],
    })),
  ];

  const body = JSON.stringify({
    messages: dsMessages,
    max_completion_tokens: 500,
    temperature: 0.5,
    top_p: 0.9,
  });

  const command = new InvokeModelCommand({
    modelId,
    contentType: 'application/json',
    accept: 'application/json',
    body: Buffer.from(body),
  });

  try {
    const response = await client.send(command);
    const dt = (Date.now() - t0) / 1000;

    const responseBody = JSON.parse(
      new TextDecoder().decode(response.body)
    );

    const outputs = responseBody.output || [];
    const textChunks: string[] = [];
    for (const item of outputs) {
      for (const content of item.content || []) {
        const chunkText = content.text || content.output_text;
        if (chunkText) {
          textChunks.push(chunkText);
        }
      }
    }

    let text = textChunks.join('').trim();
    if (!text && responseBody.response) {
      text = responseBody.response.output_text || '';
    }

    const totalTokens = text.split(' ').length;

    return {
      text,
      latency: dt,
      tokens: totalTokens,
      tokensPerSecond: dt > 0 ? totalTokens / dt : totalTokens,
    };
  } catch (error: any) {
    const errorMsg = error.message || String(error);
    if (
      errorMsg.includes('ValidationException') &&
      errorMsg.includes('model identifier is invalid')
    ) {
      throw new Error(
        `Invalid Bedrock model ID: '${modelId}'. Error: ${errorMsg}`
      );
    } else if (
      errorMsg.includes('UnrecognizedClientException') ||
      errorMsg.toLowerCase().includes('invalid')
    ) {
      throw new Error(
        `AWS Bedrock authentication failed: ${errorMsg}`
      );
    }
    throw error;
  }
}

